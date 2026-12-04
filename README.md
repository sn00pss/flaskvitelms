# SIX3ZERO Loan Management System (LMS)

A modern, full-stack Loan Management System designed to efficiently handle loans, payments, user accounts, and administrative workflows. 

## 🚀 Tech Stack

This project is divided into two main directories: a Python Flask backend and a React/Vite frontend.

### Frontend (`/vitefrontend`)
* **Framework:** React 18
* **Build Tool:** Vite 
* **Styling:** Tailwind CSS v4 (using `@theme` for design tokens)
* **Routing:** React Router v7
* **State/Data Fetching:** TanStack React Query v5
* **PWA:** Vite PWA Plugin (Workbox) for offline capabilities
* **Testing:** Vitest

### Backend (`/flaskbackend`)
* **Framework:** Flask
* **Database/ORM:** SQLAlchemy & Alembic (Migrations)
* **API Docs:** Swagger / OpenAPI
* **Security:** JWT Authentication, Flask-Limiter (Rate Limiting)
* **WSGI Server:** Gunicorn (for production)

---

## 🛠️ Local Development Setup

### Prerequisites
Make sure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v18 or higher)
* [Python](https://www.python.org/) (3.10 or higher)
* [Git](https://git-scm.com/)

### 1. Backend Setup (Flask)

```bash
# Navigate to the backend directory
cd flaskbackend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows (PowerShell):
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables (create a .env file based on .env.example if available)
# Initialize the database (if starting fresh)
flask db upgrade

# Start the development server
python -m src.server
```
*The backend will run at `http://127.0.0.1:5000`.*

### 2. Frontend Setup (Vite + React)

Open a **new terminal window** to keep the backend running.

```bash
# Navigate to the frontend directory
cd vitefrontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
*The frontend will run at `http://localhost:3000`.*

> **Note:** The Vite development server is configured to proxy `/api` requests to `http://localhost:5000`. You do not need to manually configure CORS during local development.

---

## 📂 Project Structure

```text
SIX3ZERO-LMS/
├── flaskbackend/          # Python Flask API
│   ├── src/               # Application source code (models, routes, services)
│   ├── migrations/        # Database migrations (Alembic)
│   ├── requirements.txt   # Python dependencies
│   └── wsgi.py            # WSGI entry point for production
├── vitefrontend/          # React Vite Frontend
│   ├── src/               # React components, pages, contexts, services
│   ├── public/            # Static assets (icons, manifest)
│   ├── tailwind.config.cjs# Tailwind configuration
│   └── vite.config.js     # Vite & PWA configuration
└── .gitignore             # Root Git ignore rules
```

---

## 🧪 Testing

* **Frontend:** Run `npm test` inside `vitefrontend` (powered by Vitest).
* **Backend:** Run `pytest` inside `flaskbackend` (ensure `pytest` is installed).

---

## 🛡️ Security & Environment Notes

* **Do not commit `.env` files.** They contain sensitive credentials (database URIs, secret keys).
* **Do not commit SSL/TLS Certificates.** The `vitefrontend/cert/` folder is ignored for this reason.
* **API Caching in Production:** Note that the frontend PWA currently uses `StaleWhileRevalidate` for API caching. For a financial application, you should change this to `NetworkFirst` in `vite.config.js` before deploying to production to ensure users always see live loan data.

---

## 📄 License

This project is proprietary. All rights reserved.