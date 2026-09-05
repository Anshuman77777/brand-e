import logging
import os

from twilio.rest import Client


logger = logging.getLogger(__name__)


def send_sms(
    to_phone: str,
    message: str,
):
    """
    Send a normal SMS using Twilio.

    SMS ONLY.
    No WhatsApp.
    """

    # ---------------------------------------------------------
    # Read environment variables
    # ---------------------------------------------------------

    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    from_phone = os.getenv("TWILIO_PHONE_NUMBER")

    # ---------------------------------------------------------
    # Validate Twilio configuration
    # ---------------------------------------------------------

    if not account_sid:
        raise ValueError(
            "TWILIO_ACCOUNT_SID is not configured"
        )

    if not auth_token:
        raise ValueError(
            "TWILIO_AUTH_TOKEN is not configured"
        )

    if not from_phone:
        raise ValueError(
            "TWILIO_PHONE_NUMBER is not configured"
        )

    # ---------------------------------------------------------
    # Clean input
    # ---------------------------------------------------------

    to_phone = str(to_phone).strip()
    message = str(message).strip()
    from_phone = str(from_phone).strip()

    # ---------------------------------------------------------
    # Validate recipient
    # ---------------------------------------------------------

    if not to_phone:
        raise ValueError(
            "Recipient phone number cannot be empty"
        )

    # ---------------------------------------------------------
    # Validate message
    # ---------------------------------------------------------

    if not message:
        raise ValueError(
            "SMS message cannot be empty"
        )

    if len(message) > 320:
        raise ValueError(
            "SMS message cannot exceed 320 characters"
        )

    # ---------------------------------------------------------
    # Log what is being sent
    # ---------------------------------------------------------

    logger.info(
        "Sending SMS: from=%s to=%s message=%r",
        from_phone,
        to_phone,
        message,
    )

    # ---------------------------------------------------------
    # Create Twilio client
    # ---------------------------------------------------------

    client = Client(
        account_sid,
        auth_token,
    )

    # ---------------------------------------------------------
    # Send SMS
    # ---------------------------------------------------------

    result = client.messages.create(
        body=message,
        from_=from_phone,
        to=to_phone,
    )

    # ---------------------------------------------------------
    # Log Twilio result
    # ---------------------------------------------------------

    logger.info(
        "Twilio SMS sent successfully: sid=%s status=%s",
        result.sid,
        result.status,
    )

    return {
        "sid": result.sid,
        "status": result.status,
        "to": result.to,
        "from": result.from_,
        "message": "SMS sent successfully.",
    }