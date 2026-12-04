import os
import logging
from dotenv import load_dotenv

# 1. Load environment variables from the .env file.
#    This should be the first step to ensure all configurations are available.
project_root = os.path.abspath(os.path.dirname(__file__))
dotenv_path = os.path.join(project_root, '.env')
if os.path.exists(dotenv_path):
    load_dotenv(dotenv_path)
else:
    print(f"Warning: .env file not found at {dotenv_path}")

# 2. Import the application factory from your `src` package.
from src.app import create_app

# 3. Create the application instance.
try:
    app = create_app()
except Exception as e:
    logging.error(f"Failed to create Flask app: {e}", exc_info=True)
    raise

# This `if __name__ == "__main__":` block is for running the app with
# `python wsgi.py` for local debugging only.
# For production, Gunicorn will directly import the `app` object.
# For development, it's better to use the `server.py` script.
if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", 5000))
    logging.basicConfig(level=logging.INFO)
    logging.info(f"Starting Flask app on {host}:{port}")
    app.run(host=host, port=port)