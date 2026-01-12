# Generated manually to add review_token with unique values

from django.db import migrations, models
import uuid


def set_review_tokens(apps, schema_editor):
    Shipment = apps.get_model('shipments', 'Shipment')
    for shipment in Shipment.objects.all():
        shipment.review_token = uuid.uuid4()
        shipment.save()


class Migration(migrations.Migration):

    dependencies = [
        ('shipments', '0002_tag_shipment_delivery_otp_and_more'),
    ]

    operations = [
        # Add review_token and review_submitted_at fields temporarily non-unique
        migrations.AddField(
            model_name='shipment',
            name='review_token',
            field=models.UUIDField(default=uuid.uuid4, editable=False),
        ),
        migrations.AddField(
            model_name='shipment',
            name='review_submitted_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        # Populate unique tokens for existing rows
        migrations.RunPython(
            set_review_tokens, reverse_code=migrations.RunPython.noop),
        # Alter review_token to be unique
        migrations.AlterField(
            model_name='shipment',
            name='review_token',
            field=models.UUIDField(
                default=uuid.uuid4, editable=False, unique=True),
        ),
    ]
