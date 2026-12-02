import os
import re
import shutil
import tempfile
import zipfile
import logging
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo
from django.http import FileResponse, Http404
from rest_framework.decorators import action
from rest_framework import parsers, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

logger = logging.getLogger(__name__)

from api.models import KmzPrintLog
from api.serializers import KmzPrintLogSerializer


class KmzPrintLogViewSet(viewsets.ModelViewSet):
    queryset = KmzPrintLog.objects.all()
    serializer_class = KmzPrintLogSerializer
    permission_classes = [AllowAny]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def perform_create(self, serializer):
        serializer.save()

    # Stream stored files rather than converting entire KMZ/PDF files to
    # Blob/ArrayBuffer in the browser. This also avoids opening a KMZ as a tab.
    def _stored_file_response(self, obj, field, content_type, as_attachment):
        stored = getattr(obj, field, None)
        if not stored or not stored.name:
            raise Http404("The saved file is unavailable.")
        try:
            stream = stored.storage.open(stored.name, "rb")
        except (OSError, ValueError, FileNotFoundError) as exc:
            raise Http404("The saved file could not be found.") from exc

        filename = os.path.basename(stored.name)
        response = FileResponse(
            stream,
            as_attachment=as_attachment,
            filename=filename,
            content_type=content_type,
        )
        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        return response

    @action(detail=True, methods=["get"], url_path="view-pdf")
    def view_pdf(self, request, pk=None):
        return self._stored_file_response(
            self.get_object(), "report_file", "application/pdf", False
        )

    @action(detail=True, methods=["get"], url_path="download-pdf")
    def download_pdf(self, request, pk=None):
        return self._stored_file_response(
            self.get_object(), "report_file", "application/pdf", True
        )

    @action(detail=True, methods=["get"], url_path="download-kmz")
    def download_kmz(self, request, pk=None):
        return self._stored_file_response(
            self.get_object(), "file", "application/vnd.google-earth.kmz", True
        )


    @action(detail=False, methods=["get"], url_path="export-zip")
    def export_zip(self, request):
        """Export original KMZ files for an inclusive Pakistan-local date range."""
        raw_from = request.query_params.get("date_from", "").strip()
        raw_to = request.query_params.get("date_to", "").strip()
        search = request.query_params.get("search", "").strip().lower()
        try:
            for value in (raw_from, raw_to):
                if value and not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
                    raise ValueError("Invalid date format")
            start = date.fromisoformat(raw_from) if raw_from else None
            end = date.fromisoformat(raw_to) if raw_to else None
            if start and end and start > end:
                raise ValueError("From date is later than To date")
            tz = ZoneInfo("Asia/Karachi")
            lower = datetime.combine(start, time.min, tzinfo=tz) if start else None
            upper = datetime.combine(end + timedelta(days=1), time.min, tzinfo=tz) if end else None
        except (ValueError, OverflowError):
            return Response({"detail": "Invalid date range. Use YYYY-MM-DD and From <= To."}, status=400)

        logs = self.filter_queryset(self.get_queryset()).order_by("-printed_at", "-pk")
        if lower is not None:
            logs = logs.filter(printed_at__gte=lower)
        if upper is not None:
            logs = logs.filter(printed_at__lt=upper)

        # Disk-backed archive avoids buffering the full download in browser or RAM.
        archive = tempfile.TemporaryFile(mode="w+b")
        failures = []
        count = 0
        matched = 0
        try:
            with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_STORED, allowZip64=True) as output:
                for obj in logs.iterator(chunk_size=500):
                    original = str(obj.file_name or "")
                    fallback = re.sub(r"\.kmz$", "", original or "Untitled Map", flags=re.I)
                    fallback = re.sub(r"[_-]+", " ", fallback).strip()
                    title = obj.print_title or fallback or "Untitled Map"
                    if search and search not in original.lower() and search not in title.lower():
                        continue
                    matched += 1
                    stem = re.sub(r"\.kmz$", "", original, flags=re.I)
                    stem = re.sub(r'[\\/:*?"<>|\x00-\x1f]', "_", stem).strip(" .")[:100] or "map"
                    entry = f"{stem}_log-{obj.pk}.kmz"
                    try:
                        if not obj.file or not obj.file.name:
                            raise FileNotFoundError("No stored file")
                        # Stage each file before adding it, so failed storage reads
                        # cannot leave truncated KMZ entries in the final archive.
                        with tempfile.TemporaryFile(mode="w+b") as staged:
                            with obj.file.storage.open(obj.file.name, "rb") as source:
                                shutil.copyfileobj(source, staged, length=1024 * 1024)
                            staged.seek(0)
                            if not zipfile.is_zipfile(staged):
                                raise ValueError("Stored file is not a ZIP/KMZ")
                            staged.seek(0)
                            with output.open(entry, "w", force_zip64=True) as target:
                                shutil.copyfileobj(staged, target, length=1024 * 1024)
                        count += 1
                    except (OSError, ValueError) as exc:
                        # If archive writing itself failed, abort rather than send a corrupt ZIP.
                        if entry in output.namelist():
                            raise
                        logger.warning("KMZ export: record %s unavailable: %s", obj.pk, exc)
                        failures.append(f"Log #{obj.pk}: {original} — stored KMZ unavailable or invalid")
                if failures and count:
                    output.writestr("FAILED_DOWNLOADS.txt", "\n".join(failures))
            if not count:
                archive.close()
                return Response({"detail": "No matching KMZ files are available.", "matched": matched,
                                 "failed": failures}, status=404)
            archive.seek(0)
            suffix = "_PARTIAL" if failures else ""
            filename = f"RUDA_KMZ_{raw_from or 'all'}_to_{raw_to or 'all'}{suffix}.zip"
            response = FileResponse(archive, as_attachment=True, filename=filename,
                                    content_type="application/zip")
            response["Cache-Control"] = "private, no-store"
            response["X-Content-Type-Options"] = "nosniff"
            return response
        except Exception:
            archive.close()
            logger.exception("KMZ bulk archive creation failed")
            return Response({"detail": "Could not create the KMZ ZIP archive. Check server logs and temporary disk space."}, status=500)
