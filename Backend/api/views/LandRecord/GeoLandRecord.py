"""Read-only API for the GIS-verified ownership polygon import.

IDs in this table are NOT IDs from public.khasra or public.ruda_khasra.
"""
import json
import logging

from django.db import DatabaseError
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication

from api.models import GeoLandRecord
from api.serializers import GeoLandRecordDetailSerializer
from api.utils import ApiResponse
from api.views.LandRecord.ListLandRecord import CanViewLandRecords

logger = logging.getLogger(__name__)


class GeoLandRecordViewSet(viewsets.ViewSet):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated, CanViewLandRecords]
    http_method_names = ["get", "head", "options"]
    MAX_PAGE_SIZE = 250

    @staticmethod
    def respond(message, data, code=status.HTTP_200_OK):
        response = ApiResponse(status=code, message=message, data=data,
                               http_status=code).create_response()
        response["Cache-Control"] = "private, no-store"
        return response

    @staticmethod
    def positive_integer(value, maximum):
        try:
            if not isinstance(value, str) or not value.isascii() or not value.isdecimal():
                return None
            result = int(value)
            return result if 0 < result <= maximum else None
        except (ValueError, TypeError):
            return None

    def list(self, request):
        mauza_id = self.positive_integer(request.query_params.get("mauza_id", ""), 2147483647)
        page = self.positive_integer(request.query_params.get("page", "1"), 1000000)
        page_size = self.positive_integer(request.query_params.get("page_size", "100"), self.MAX_PAGE_SIZE)
        if not mauza_id or not page or not page_size:
            return self.respond("Valid mauza_id, page and page_size (1-250) are required.", {},
                                status.HTTP_400_BAD_REQUEST)
        try:
            start = (page - 1) * page_size
            # Explicitly select public map attributes; never expose ownership text on map features.
            qs = GeoLandRecord.objects.filter(mauza_id=mauza_id).only(
                "id", "geometry", "mauza_id", "dist_id", "tehsil_id", "khasra_no"
            ).order_by("id")
            rows = list(qs[start:start + page_size + 1])
            more = len(rows) > page_size
            features = []
            for row in rows[:page_size]:
                features.append({
                    "type": "Feature", "id": row.id,
                    "geometry": json.loads(row.geometry.geojson) if row.geometry else None,
                    "properties": {
                        "land_record_id": row.id, "mauza_id": row.mauza_id,
                        "dist_id": row.dist_id, "tehsil_id": row.tehsil_id,
                        "khasra_no": row.khasra_no,
                    },
                })
            return self.respond("Ownership polygons retrieved.", {
                "type": "FeatureCollection", "features": features, "page": page,
                "page_size": page_size, "has_next": more,
            })
        except DatabaseError:
            logger.exception("Ownership polygon lookup failed")
            return self.respond("Ownership polygon lookup failed.", {}, status.HTTP_500_INTERNAL_SERVER_ERROR)

    def retrieve(self, request, pk=None):
        mauza_id = self.positive_integer(request.query_params.get("mauza_id", ""), 2147483647)
        record_id = self.positive_integer(str(pk), 2147483647)
        if not mauza_id or not record_id:
            return self.respond("Positive mauza_id and land-record polygon ID are required.", {},
                                status.HTTP_400_BAD_REQUEST)
        # NICs and phone numbers are embedded in unstructured text. A partial
        # regex mask cannot be guaranteed safe, so keep full text to superusers.
        if not request.user.is_superuser:
            return self.respond("Full ownership text is restricted to superusers.", {},
                                status.HTTP_403_FORBIDDEN)
        try:
            record = GeoLandRecord.objects.filter(id=record_id, mauza_id=mauza_id).defer("geometry").first()
            if record is None:
                return self.respond("Ownership polygon not found in selected Mauza.", {},
                                    status.HTTP_404_NOT_FOUND)
            data = dict(GeoLandRecordDetailSerializer(record).data)
            data["ownership_status"] = "available" if (record.owner_data or "").strip() else "unavailable"
            return self.respond("Ownership details retrieved.", data)
        except DatabaseError:
            logger.exception("Ownership detail lookup failed")
            return self.respond("Ownership detail lookup failed.", {}, status.HTTP_500_INTERNAL_SERVER_ERROR)
