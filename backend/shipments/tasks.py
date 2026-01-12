from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from twilio.rest import Client


def _send_sms_sync(to: str, body: str) -> None:
    if not to:
        return
    sid = getattr(settings, 'TWILIO_ACCOUNT_SID', '')
    token = getattr(settings, 'TWILIO_AUTH_TOKEN', '')
    number = getattr(settings, 'TWILIO_PHONE_NUMBER', '')
    if not sid or not token or not number:
        return
    try:
        Client(sid, token).messages.create(from_=number, to=to, body=body)
    except Exception:
        return


@shared_task
def send_sms_async(to: str, body: str) -> None:
    _send_sms_sync(to, body)


@shared_task
def send_email_async(subject: str, body: str, recipients: list) -> None:
    if not recipients:
        return
    try:
        send_mail(
            subject=subject,
            message=body,
            from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None),
            recipient_list=recipients,
            fail_silently=True,
        )
    except Exception:
        pass


@shared_task
def notify_shipment_status(shipment_id: int, status: str) -> None:
    """
    Async task to notify recipient of shipment status change.
    Mirrors FastShip's ShipmentEventService._notify.
    """
    from .models import Shipment
    try:
        shipment = Shipment.objects.get(id=shipment_id)
    except Shipment.DoesNotExist:
        return

    frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000')
    tracking_number = shipment.tracking_number

    if status == 'confirmed':
        subject = 'Your Order is Placed'
        body = f'Your order is placed successfully. Tracking number: {tracking_number}.'
    elif status == 'picked_up':
        subject = 'Your Order is Picked Up'
        body = f'Your order {tracking_number} has been picked up and is on its way.'
    elif status == 'in_transit':
        # Original skips in_transit notifications
        return
    elif status == 'out_for_delivery':
        subject = 'Your Order is Arriving Soon'
        body = (
            f'Your order {tracking_number} is out for delivery. '
            f'Share OTP {shipment.delivery_otp} with your delivery executive.'
        )
    elif status == 'delivered':
        subject = 'Your Order is Delivered'
        review_url = f"{frontend_url}/review/{shipment.review_token}"
        body = (
            f'Your order {tracking_number} is delivered successfully. '
            f'Thank you for using FastShip! Please share your experience: {review_url}'
        )
    elif status == 'cancelled':
        subject = 'Your Order is Cancelled'
        body = f'Shipment {tracking_number} has been cancelled.'
    else:
        return

    recipients = []
    if shipment.recipient_email:
        recipients.append(shipment.recipient_email)
    if shipment.recipient_phone:
        send_sms_async.delay(shipment.recipient_phone, body)
    if recipients:
        send_email_async.delay(subject, body, recipients)
