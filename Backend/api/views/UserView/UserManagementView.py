from rest_framework import serializers, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication

from ...models import MyUser, UserRole
from .UserPagePermissionView import IsSuperAdmin


class ManagedUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
    )
    role = serializers.CharField(max_length=20, default=MyUser.DEFAULT_ROLE)
    is_active = serializers.BooleanField(default=True)

    class Meta:
        model = MyUser
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "company_name",
            "role",
            "is_active",
            "password",
        )
        read_only_fields = ("id",)

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError(
                {"password": "A password is required when creating a user."}
            )
        return attrs

    def validate_role(self, value):
        if not UserRole.objects.filter(key=value).exists():
            raise serializers.ValidationError("Select a valid role.")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = MyUser(**validated_data)
        user.set_password(password)
        user.is_staff = True
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if password:
            instance.set_password(password)
        instance.is_staff = True
        instance.save()
        return instance


class UserManagementViewSet(viewsets.ModelViewSet):
    queryset = MyUser.objects.all().order_by("id")
    serializer_class = ManagedUserSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def perform_update(self, serializer):
        if (
            serializer.instance.id == self.request.user.id
            and serializer.validated_data.get("role", serializer.instance.role)
            != "super_admin"
        ):
            raise ValidationError("You cannot remove your own Super Admin role.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.id == self.request.user.id:
            raise ValidationError("You cannot delete your own account.")
        instance.delete()
