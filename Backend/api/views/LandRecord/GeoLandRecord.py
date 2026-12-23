"""Read-only API for the GIS-verified ownership polygon import.

IDs in this table are NOT IDs from public.khasra or public.ruda_khasra.
"""
import json
import logging

from django.db import DatabaseError
from django.db.models.functions import Lower, Trim
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication

from api.models import GeoLandRecord, Mauza
from api.serializers import GeoLandRecordDetailSerializer
from api.utils import ApiResponse
from api.views.LandRecord.ListLandRecord import CanViewLandRecords

logger = logging.getLogger(__name__)


class GeoLandRecordViewSet(viewsets.ViewSet):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated, CanViewLandRecords]
    http_method_names = ["get", "head", "options"]
    MAX_PAGE_SIZE = 250
    MAUZA_FIELDS = ("district", "tehsil", "mauza")

    @classmethod
    def get_mauza(cls, mauza_id):
        mauza = Mauza.objects.filter(mauza_id=mauza_id).values(
            "mauza_id", "dist_id", "tehsil_id", *cls.MAUZA_FIELDS
        ).first()
        if mauza and all(str(mauza.get(field) or "").strip() for field in cls.MAUZA_FIELDS):
            return mauza
        return None

    @classmethod
    def records_for_mauza(cls, mauza):
        # The imported ownership table has names, but no administrative ID columns.
        normalized_names = {
            field: str(mauza[field]).strip().lower()
            for field in cls.MAUZA_FIELDS
        }
        return GeoLandRecord.objects.annotate(
            _normalized_district=Lower(Trim("district")),
            _normalized_tehsil=Lower(Trim("tehsil")),
            _normalized_mauza=Lower(Trim("mouza")),
        ).filter(
            _normalized_district=normalized_names["district"],
            _normalized_tehsil=normalized_names["tehsil"],
            _normalized_mauza=normalized_names["mauza"],
        )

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
            mauza = self.get_mauza(mauza_id)
            if mauza is None:
                return self.respond("Selected Mauza could not be matched to the ownership import.", {},
                                    status.HTTP_404_NOT_FOUND)
            start = (page - 1) * page_size
            # Explicitly select public map attributes; never expose ownership text on map features.
            qs = self.records_for_mauza(mauza).only(
                "id", "geometry", "district", "tehsil", "mouza", "khasra_no"
            ).order_by("id")
            rows = list(qs[start:start + page_size + 1])
            more = len(rows) > page_size
            features = []
            for row in rows[:page_size]:
                features.append({
                    "type": "Feature", "id": row.id,
                    "geometry": json.loads(row.geometry.geojson) if row.geometry else None,
                    "properties": {
                        "land_record_id": row.id, "mauza_id": mauza_id,
                        "dist_id": mauza["dist_id"], "tehsil_id": mauza["tehsil_id"],
                        "mauza": mauza["mauza"],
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
            mauza = self.get_mauza(mauza_id)
            if mauza is None:
                return self.respond("Selected Mauza could not be matched to the ownership import.", {},
                                    status.HTTP_404_NOT_FOUND)
            record = self.records_for_mauza(mauza).filter(id=record_id).only(
                "id", "district", "tehsil", "mouza", "square", "khasra",
                "sub_khasra", "remarks", "khasra_no", "khasra_id",
                "khewat_id", "owner_data",
            ).first()
            if record is None:
                return self.respond("Ownership polygon not found in selected Mauza.", {},
                                    status.HTTP_404_NOT_FOUND)
            data = dict(GeoLandRecordDetailSerializer(record).data)
            data.update({
                "mauza_id": mauza_id,
                "dist_id": mauza["dist_id"],
                "tehsil_id": mauza["tehsil_id"],
            })
            data["ownership_status"] = "available" if (record.owner_data or "").strip() else "unavailable"
            return self.respond("Ownership details retrieved.", data)
        except DatabaseError:
            logger.exception("Ownership detail lookup failed")
            return self.respond("Ownership detail lookup failed.", {}, status.HTTP_500_INTERNAL_SERVER_ERROR)
