# ERP System: Purchase Order Management

## Overview
This is a Purchase Order (PO) Management System built as an independent microservice. It manages Vendors, Products, and Purchase Orders with a clean, responsive frontend and a robust API backend.

## Features
- **Vendors & Products**: CRUD operations for managing suppliers and items.
- **Purchase Orders**: Dynamic form to create POs with multiple line items.
- **Tax Calculation**: Automatically applies a 5% tax to PO totals.
- **AI Description (Bonus)**: Simple simulated endpoint to generate a marketing description for a product. Logs requests to MongoDB if available.
- **Authentication**: Contains a mock Login button to simulate OAuth JWT flow on the frontend.

## Technologies Used
- **Backend**: Python 3, FastAPI, SQLAlchemy
- **Databases**: PostgreSQL (Relational Data), MongoDB (AI logs - Bonus)
- **Frontend**: HTML5, Vanilla JS, Bootstrap 5

## Setup Instructions

### Database (PostgreSQL)
1. Ensure PostgreSQL is running.
2. Execute the `database/init.sql` file to build the schema, or rely on FastAPI's auto-generation on first run.
3. Configure your environment variables if needed (default expects `postgres:postgres@localhost:5432/erp_db`).
4. To run using SQLite for fast demoing, set `USE_SQLITE=1` as an environment variable before running `main.py`.

### Backend
1. Navigate to the `backend/` directory.
2. Install dependencies:
   `pip install -r requirements.txt`
3. Run the complete server:
   `python main.py`
   The API will be available at `http://localhost:8000`. Swagger docs will be at `/docs`.

### Frontend
1. The frontend consists of static files in the `frontend/` directory.
2. Simply open `frontend/index.html` in your browser.
3. Click the "Login with Google" button to enter the dashboard.
