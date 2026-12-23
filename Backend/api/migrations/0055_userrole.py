from django.db import migrations, models


def create_default_roles(apps, schema_editor):
    UserRole = apps.get_model("api", "UserRole")
    database = schema_editor.connection.alias
    UserRole.objects.using(database).bulk_create(
        [
            UserRole(key="admin", name="Admin", is_system=True),
            UserRole(key="super_admin", name="Super Admin", is_system=True),
        ]
    )


class Migration(migrations.Migration):

    dependencies = [
        ("api", "0054_userpagepermission"),
    ]

    operations = [
        migrations.CreateModel(
            name="UserRole",
            fields=[
                (
                    "key",
                    models.SlugField(
                        max_length=20,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                ("name", models.CharField(max_length=100, unique=True)),
                ("is_system", models.BooleanField(default=False)),
            ],
        ),
        migrations.AlterField(
            model_name="myuser",
            name="role",
            field=models.CharField(default="admin", max_length=20),
        ),
        migrations.RunPython(create_default_roles, migrations.RunPython.noop),
    ]
