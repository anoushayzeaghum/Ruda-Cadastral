import logging

from django.db import DatabaseError
from django.db.models import TextField
from django.db.models.functions import Cast, Trim
from rest_framework import status, viewsets
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication

from api.models import Khasra, LandRecord
from api.serializers import LandRecordSerializer
from api.utils import ApiResponse

logger = logging.getLogger(__name__)


class CanViewLandRecords(BasePermission):
    """Restrict personal ownership details to verified administrative accounts."""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_active and (
            user.is_superuser or (
                user.is_verified and user.role in ("admin", "super_admin")
            )
        ))


class ListLandRecordView(viewsets.ViewSet):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated, CanViewLandRecords]
    serializer_class = LandRecordSerializer
    http_method_names = ["get", "head", "options"]

    @staticmethod
    def respond(message, data, code=status.HTTP_200_OK):
        response = ApiResponse(status=code, message=message, data=data,
                               http_status=code).create_response()
        response["Cache-Control"] = "private, no-store"
        return response

    def list(self, request, *args, **kwargs):
        try:
            mauza_id = int(request.query_params.get("mauza_id", ""))
            gid = int(request.query_params.get("khasra_gid", ""))
            if not (0 < mauza_id <= 9223372036854775807 and 0 < gid <= 2147483647):
                raise ValueError
        except (TypeError, ValueError):
            return self.respond("Positive mauza_id and khasra_gid are required.", {},
                                status.HTTP_400_BAD_REQUEST)

        try:
            # Resolve the reference from the database, never from client-supplied text.
            parcel = Khasra.objects.filter(gid=gid, mauza_id=mauza_id).values(
                "gid", "join_shp"
            ).first()
            if parcel is None:
                return self.respond("Khasra not found in selected Mauza.", {},
                                    status.HTTP_404_NOT_FOUND)

            ref = (parcel["join_shp"] or "").strip()
            data = {"mauza_id": mauza_id, "khasra_gid": gid, "join_shp": ref,
                    "match_status": "unmatched", "owner_count": 0, "owners": []}
            if not ref or ref == "0":
                data["match_status"] = "invalid_reference"
                return self.respond("Khasra reference requires verification.", data)

            records = LandRecord.objects.filter(mauza_id=mauza_id)
            if not records.exists():
                data["match_status"] = "no_land_records"
                return self.respond("No land records imported for this Mauza.", data)

            matches = records.annotate(parcel_ref=Trim("khasra_no")).filter(parcel_ref=ref)
            if not matches.exists():
                return self.respond("Ownership records not matched.", data)

            # Multiple source parcel IDs or multiple GIS polygons with the same
            # reference cannot safely be interpreted as one verified parcel.
            source_ids = list(matches.order_by().values_list("khasra_id", flat=True).distinct()[:2])
            duplicate_gis = Khasra.objects.filter(mauza_id=mauza_id).exclude(gid=gid).annotate(
                parcel_ref=Trim("join_shp")
            ).filter(parcel_ref=ref).exists()
            if duplicate_gis or len(source_ids) != 1 or source_ids[0] is None:
                data["match_status"] = "ambiguous"
                return self.respond("Ownership mapping requires verification.", data)

            # Preserve separate Khewat/area entries for the same ownership ID.
            # Read area as text to avoid rounding or changing the source units.
            rows = matches.annotate(area_text=Cast("person_area", TextField())).order_by("id").values(
                "ownership_id", "first_name", "last_name", "khewat_no", "area_text",
                "mobile_no", "nic"
            ).iterator(chunk_size=1000)
            names = {}
            owners = []
            seen = set()
            # Existing verified admins can view ownership; only actual Django
            # superusers receive unmasked identity/contact details.
            full_identity = bool(request.user.is_superuser)

            def protected(value):
                if value is None or not str(value).strip():
                    return None
                value = str(value).strip()
                if full_identity:
                    return value
                return "****" + value[-4:] if len(value) > 4 else "****"

            for row in rows:
                owner_id = (row["ownership_id"] or "").strip()
                first = (row["first_name"] or "").strip()
                last = (row["last_name"] or "").strip()
                if not owner_id or not (first or last):
                    data["match_status"] = "incomplete_ownership"
                    return self.respond("Ownership identifiers or names require verification.", data)
                if owner_id in names and names[owner_id] != (first, last):
                    data["match_status"] = "ambiguous"
                    return self.respond("Conflicting ownership names require verification.", data)
                names[owner_id] = (first, last)
                owner = {"mauza_id": mauza_id, "khasra_no": ref,
                         "ownership_id": owner_id, "first_name": first, "last_name": last,
                         "khewat_no": row["khewat_no"], "person_area": row["area_text"],
                         "mobile_no": protected(row["mobile_no"]), "nic": protected(row["nic"])}
                # Deduplicate identical displayed records only. Never add or sum areas.
                key = tuple(owner.values())
                if key not in seen:
                    seen.add(key)
                    owners.append(owner)

            def sequence(owner):
                suffix = owner["ownership_id"].rsplit("/", 1)[-1]
                return (int(suffix) if suffix.isascii() and suffix.isdecimal() and len(suffix) < 19 else 9223372036854775807,
                        owner["ownership_id"])

            data["owners"] = self.serializer_class(sorted(owners, key=sequence), many=True).data
            data["owner_count"] = len(names)
            data["record_count"] = len(owners)
            data["match_status"] = "exact_match"
            return self.respond("Exact reference match; ownership details retrieved.", data)
        except DatabaseError:
            logger.exception("Land record lookup failed")
            return self.respond("Land record lookup failed.", {}, status.HTTP_500_INTERNAL_SERVER_ERROR)
