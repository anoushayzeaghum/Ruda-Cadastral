from types import SimpleNamespace

from django.test import SimpleTestCase
from rest_framework import serializers
from rest_framework.permissions import IsAuthenticated

from api.views.UserView.UserPagePermissionView import (
    IsSuperAdmin,
    UserPagePermissionInputSerializer,
)
from api.views.UserView.UserManagementView import (
    ManagedUserSerializer,
    UserManagementViewSet,
)
from api.views.UserView.UserRoleView import UserRoleSerializer, UserRoleViewSet


class UserPagePermissionInputTests(SimpleTestCase):
    def test_accepts_boolean_permissions_for_a_page(self):
        serializer = UserPagePermissionInputSerializer(
            data={
                "user_id": 12,
                "page_permissions": {
                    "dashboard": {
                        "read": True,
                        "create": False,
                        "update": False,
                        "delete": False,
                    }
                },
            }
        )

        self.assertTrue(serializer.is_valid(), serializer.errors)

    def test_rejects_incomplete_or_non_boolean_permissions(self):
        for page_permissions in (
            {"dashboard": {"read": True}},
            {
                "dashboard": {
                    "read": 1,
                    "create": False,
                    "update": False,
                    "delete": False,
                }
            },
        ):
            with self.subTest(page_permissions=page_permissions):
                serializer = UserPagePermissionInputSerializer(
                    data={"user_id": 12, "page_permissions": page_permissions}
                )
                self.assertFalse(serializer.is_valid())


class IsSuperAdminPermissionTests(SimpleTestCase):
    def test_allows_only_the_super_admin_role(self):
        permission = IsSuperAdmin()

        self.assertTrue(
            permission.has_permission(
                SimpleNamespace(user=SimpleNamespace(is_authenticated=True, role="super_admin")),
                None,
            )
        )
        self.assertFalse(
            permission.has_permission(
                SimpleNamespace(user=SimpleNamespace(is_authenticated=True, role="admin")),
                None,
            )
        )


class UserManagementTests(SimpleTestCase):
    def test_create_requires_a_password(self):
        serializer = ManagedUserSerializer()
        with self.assertRaises(serializers.ValidationError):
            serializer.validate({"email": "new.user@example.com"})

    def test_user_management_api_requires_an_authenticated_super_admin(self):
        self.assertIn(IsAuthenticated, UserManagementViewSet.permission_classes)
        self.assertIn(IsSuperAdmin, UserManagementViewSet.permission_classes)

    def test_role_management_api_requires_an_authenticated_super_admin(self):
        self.assertIn(IsAuthenticated, UserRoleViewSet.permission_classes)
        self.assertIn(IsSuperAdmin, UserRoleViewSet.permission_classes)

    def test_super_admin_role_name_is_protected(self):
        serializer = UserRoleSerializer(
            instance=SimpleNamespace(key="super_admin", name="Super Admin")
        )
        with self.assertRaises(serializers.ValidationError):
            serializer.validate_name("Platform Owner")
