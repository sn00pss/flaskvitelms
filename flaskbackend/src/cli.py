# flaskbackend/src/cli.py
import click
from flask.cli import with_appcontext
from src.services.report_email_service import send_summary_email
import logging

logger = logging.getLogger(__name__)


def register_cli(app):
    @app.cli.command("send-summary-email")
    @click.option("--days", default=7, help="Period in days (default: 7)")
    @click.option("--recipients", default=None, help="Comma-separated list of email addresses")
    def send_summary_email_cmd(days, recipients):
        """Send a summary report email to admins."""
        recips = None
        if recipients:
            recips = [r.strip() for r in recipients.split(",") if r.strip()]
        ok, err = send_summary_email(recipients=recips, period_days=days)
        if ok:
            click.echo(f"✅ Summary report sent successfully ({len(recips or [])} recipients)")
        else:
            click.echo(f"❌ Failed: {err}")