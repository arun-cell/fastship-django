# Step 7: Async Tasks with Celery (`shipments/tasks.py`)

## Background Tasks:

1. **send_sms_async** - Send SMS notifications
2. **send_email_async** - Send email notifications  
3. **notify_shipment_status** - Notify recipients of status changes

Key Points:
- Use `@shared_task` decorator
- Tasks run asynchronously via Celery
- Email/SMS sent without blocking API response
- Handles failures gracefully

## Setup Required:
- Redis server running
- Celery worker process: `celery -A fastship worker -l info`
- Celery beat (optional): `celery -A fastship beat -l info`
