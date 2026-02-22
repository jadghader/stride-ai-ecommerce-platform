# pylint: disable=all
import resend

from config.settings import SMTP_API_KEY


def send_email(to: str, subject: str, body: str):
    if not SMTP_API_KEY:
        print("SMTP_USER or SMTP_API_KEY not set in environment variables")
        return
    resend.api_key = SMTP_API_KEY

    params: resend.Emails.SendParams = {
        "from": "Stride <support@stride-ecom.online>",
        "to": [to],
        "subject": subject,
        "html": body,
    }

    try:
        email = resend.Emails.send(params)
        print(email)
        print("Email sent successfully.")
        return
    except Exception as e:
        print(f"Failed to send email: {str(e)}")
        return
