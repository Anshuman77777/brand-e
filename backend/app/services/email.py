import os
import requests


def send_email(
    to_email: str,
    subject: str,
    html_content: str,
):
    provider = os.getenv("EMAIL_PROVIDER", "resend")

    if provider == "resend":
        return send_with_resend(
            to_email=to_email,
            subject=subject,
            html_content=html_content,
        )

    raise ValueError(f"Unsupported email provider: {provider}")


def send_with_resend(
    to_email: str,
    subject: str,
    html_content: str,
):
    api_key = os.getenv("RESEND_API_KEY")
    from_email = os.getenv("EMAIL_FROM")

    if not api_key:
        raise ValueError("RESEND_API_KEY is not configured")

    if not from_email:
        raise ValueError("EMAIL_FROM is not configured")

    response = requests.post(
        "https://api.resend.com/emails",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        json={
            "from": from_email,
            "to": [to_email],
            "subject": subject,
            "html": html_content,
        },
        timeout=30,
    )

    response.raise_for_status()

    return response.json()