# Backend (FastAPI)

## Prerequisites
- Python 3.10+
- MongoDB Atlas Connection String

## Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create a virtual environment:**
    ```bash
    python -m venv venv
    ```

3.  **Activate the virtual environment:**
    - Windows:
      ```powershell
      .\venv\Scripts\activate
      ```
    - Mac/Linux:
      ```bash
      source venv/bin/activate
      ```

4.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

5.  **Configuration:**
    - Copy `.env.example` to `.env`.
    - **CRITICAL**: Update `MONGO_URI` in `.env` with your MongoDB Atlas connection string.
      - Replace `USERNAME`, `PASSWORD`, and the cluster host with your actual credentials.
      - Ensure the URI includes the database name (e.g., `/church` before `?appName=...`).
    - **CRITICAL**: Update `JWT_SECRET` in `.env`.
      - Replace the placeholder with a long, random string (e.g., generated via `openssl rand -hex 32`).
      - This key is used to sign authentication tokens; keeping it default is a security risk.

## Running the Server

Run the following command from the `backend` directory:

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://127.0.0.1:8000`.
Docs are available at `http://127.0.0.1:8000/docs`.

## Optional Features

### S3 File Uploads (Currently Disabled)

The S3 file upload feature is disabled by default. To enable it:

1. Uncomment the `files` router import and include in `app/main.py`
2. Add the following to your `.env`:
   ```
   S3_BUCKET=your-bucket-name
   S3_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-access-key
   AWS_SECRET_ACCESS_KEY=your-secret-key
   ```
3. Ensure your AWS credentials have proper S3 permissions
