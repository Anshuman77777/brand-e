import os
import smtplib

from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from dotenv import load_dotenv


# Load environment variables
load_dotenv("backend.env")


def send_email(
    to_email: str,
    subject: str,
    html_content: str,
):
    """
    Send an HTML email using SMTP.
    """

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(
        os.getenv("SMTP_PORT", "587")
    )
    smtp_username = os.getenv(
        "SMTP_USERNAME"
    )
    smtp_password = os.getenv(
        "SMTP_PASSWORD"
    )

    from_email = os.getenv(
        "EMAIL_FROM"
    )

    from_name = os.getenv(
        "EMAIL_FROM_NAME",
        "Brand-E",
    )

    # --------------------------------------------------------
    # Validate configuration
    # --------------------------------------------------------

    if not smtp_host:
        raise RuntimeError(
            "SMTP_HOST is not configured in backend.env"
        )

    if not smtp_username:
        raise RuntimeError(
            "SMTP_USERNAME is not configured in backend.env"
        )

    if not smtp_password:
        raise RuntimeError(
            "SMTP_PASSWORD is not configured in backend.env"
        )

    if not from_email:
        raise RuntimeError(
            "EMAIL_FROM is not configured in backend.env"
        )

    # --------------------------------------------------------
    # Create email
    # --------------------------------------------------------

    message = MIMEMultipart(
        "alternative"
    )

    message["From"] = (
        f"{from_name} <{from_email}>"
    )

    message["To"] = to_email
    message["Subject"] = subject

    # Plain-text fallback
    plain_text = (
        html_content
        .replace("<br>", "\n")
        .replace("<br/>", "\n")
        .replace("<br />", "\n")
    )

    message.attach(
        MIMEText(
            plain_text,
            "plain",
            "utf-8",
        )
    )

    # HTML version
    message.attach(
        MIMEText(
            html_content,
            "html",
            "utf-8",
        )
    )

    # --------------------------------------------------------
    # Connect to SMTP server
    # --------------------------------------------------------

    with smtplib.SMTP(
        smtp_host,
        smtp_port,
        timeout=30,
    ) as server:

        server.ehlo()

        server.starttls()

        server.ehlo()

        server.login(
            smtp_username,
            smtp_password,
        )

        server.sendmail(
            from_email,
            [to_email],
            message.as_string(),
        )

    return {
        "success": True,
        "to": to_email,
        "subject": subject,
    }