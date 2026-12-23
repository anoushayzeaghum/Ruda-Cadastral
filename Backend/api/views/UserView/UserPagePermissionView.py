from rest_framework import serializers, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication

from ...models import MyUser, UserPagePermission


PERMISSION_ACTIONS = ("read", "create", "update", "delete")


class IsSuperAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "super_admin"
        )


class UserPagePermissionInputSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()
    page_permissions = serializers.JSONField()

    def validate_page_permissions(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Expected a mapping of page permissions.")

        for page_key, actions in value.items():
            if not isinstance(page_key, str) or not page_key:
                raise serializers.ValidationError("Page keys must be non-empty strings.")
            if not isinstance(actions, dict):
                raise serializers.ValidationError(
                    f"Permissions for {page_key} must be an object."
                )
            if set(actions) != set(PERMISSION_ACTIONS):
                raise serializers.ValidationError(
                    f"Permissions for {page_key} must include read, create, update, and delete."
                )
            if any(not isinstance(actions[action], bool) for action in PERMISSION_ACTIONS):
                raise serializers.ValidationError(
                    f"Permissions for {page_key} must contain boolean values."
                )

        return value


class UserPagePermissionViewSet(viewsets.ViewSet):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def list(self, request):
        user_id = request.query_params.get("user_id")
        if not user_id:
            raise serializers.ValidationError({"user_id": "This field is required."})

        target_user = serializers.IntegerField().to_internal_value(user_id)
        if request.user.role != "super_admin" and request.user.id != target_user:
            raise PermissionDenied("You may only view your own page permissions.")

        user = MyUser.objects.filter(id=target_user).first()
        if user is None:
            return Response(
                {"message": "User not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        permission = UserPagePermission.objects.filter(user=user).first()
        return Response(
            {
                "data": {
                    "user_id": user.id,
                    "page_permissions": (
                        permission.page_permissions if permission else {}
                    ),
                }
            }
        )

    def create(self, request):
        if request.user.role != "super_admin":
            raise PermissionDenied("Only Super Admin can manage page permissions.")

        serializer = UserPagePermissionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = MyUser.objects.filter(id=serializer.validated_data["user_id"]).first()
        if user is None:
            return Response(
                {"message": "User not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        if user.role == "super_admin":
            raise serializers.ValidationError(
                {"user_id": "Super Admin permissions cannot be changed here."}
            )

        permission, _ = UserPagePermission.objects.update_or_create(
            user=user,
            defaults={
                "page_permissions": serializer.validated_data["page_permissions"]
            },
        )

        return Response(
            {
                "data": {
                    "user_id": user.id,
                    "page_permissions": permission.page_permissions,
                },
                "message": "Page permissions saved.",
            },
            status=status.HTTP_200_OK,
        )
