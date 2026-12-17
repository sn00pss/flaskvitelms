import os
import multiprocessing

# --- Server Socket ---
bind = f"0.0.0.0:{int(os.getenv('PORT', '8000'))}"

# --- Worker Configuration ---
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "sync"
threads = 2

# --- Timeout Settings (in seconds) ---
graceful_timeout = 30
timeout = 30
keepalive = 2

# --- Logging ---
basedir = os.path.abspath(os.path.dirname(__file__))
log_dir = os.path.join(basedir, 'instance', 'logs')
try:
    os.makedirs(log_dir, exist_ok=True)
except Exception as e:
    print(f"Failed to create log directory {log_dir}: {e}")

accesslog = os.path.join(log_dir, "gunicorn_access.log")
errorlog = os.path.join(log_dir, "gunicorn_error.log")
loglevel = os.getenv("LOG_LEVEL", "info").lower()
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s"'

# --- Process Naming ---
proc_name = "six3zero-lms-api"

# --- Worker Management ---
max_requests = 1000
max_requests_jitter = 50


def on_starting(server):
    """Called just before the master process is initialized."""
    server.log.info("=" * 60)
    server.log.info("Starting SIX3ZERO LMS API")
    server.log.info(f"Bind: {bind}")
    server.log.info(f"Workers: {workers}")
    server.log.info(f"Worker class: {worker_class}")
    server.log.info("=" * 60)


def when_ready(server):
    """Called just after the server is started."""
    server.log.info(f"Server is ready. Listening on {bind}")
    server.log.info(f"Starting {workers} workers with {threads} threads each.")