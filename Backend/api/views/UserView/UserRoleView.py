from django.utils.text import slugify
from rest_framework import serializers, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication

from ...models import MyUser, UserRole
from .UserPagePermissionView import IsSuperAdmin


class UserRoleSerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=100, trim_whitespace=True)
    user_count = serializers.SerializerMethodField()

    class Meta:
        model = UserRole
        fields = ("key", "name", "is_system", "user_count")
        read_only_fields = ("key", "is_system", "user_count")

    def get_user_count(self, role):
        return MyUser.objects.filter(role=role.key).count()

    def validate_name(self, value):
        if not value:
            raise serializers.ValidationError("Role name is required.")
        if (
            self.instance
            and self.instance.key == MyUser.SUPER_ADMIN_ROLE
            and value != self.instance.name
        ):
            raise serializers.ValidationError(
                "The Super Admin role name cannot be changed."
            )

        duplicates = UserRole.objects.filter(name__iexact=value)
        if self.instance:
            duplicates = duplicates.exclude(key=self.instance.key)
        if duplicates.exists():
            raise serializers.ValidationError("A role with this name already exists.")
        return value

    def create(self, validated_data):
        key = slugify(validated_data["name"]).replace("-", "_")
        if not key:
            raise serializers.ValidationError(
                {"name": "Use at least one letter or number in the role name."}
            )
        if len(key) > 20:
            raise serializers.ValidationError(
                {"name": "Role name is too long to use as a role identifier."}
            )
        if UserRole.objects.filter(key=key).exists():
            raise serializers.ValidationError(
                {"name": "A role with a similar name already exists."}
            )
        return UserRole.objects.create(key=key, name=validated_data["name"])


class UserRoleViewSet(viewsets.ModelViewSet):
    queryset = UserRole.objects.all().order_by("name")
    serializer_class = UserRoleSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated, IsSuperAdmin]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def perform_destroy(self, instance):
        if instance.key in {MyUser.DEFAULT_ROLE, MyUser.SUPER_ADMIN_ROLE}:
            raise ValidationError("Built-in roles cannot be deleted.")
        if MyUser.objects.filter(role=instance.key).exists():
            raise ValidationError(
                "Reassign users from this role before deleting it."
            )
        instance.delete()
