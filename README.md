# Church Community FARM-stack App

This repo is a scaffold for a production-ready app using:
- **FastAPI** backend (with S3 file uploads)
- **React + MUI** frontend (Vite)
- **MongoDB Atlas** (cloud database)

## Getting Started

This project is designed to be run locally. Please follow the setup instructions for both the backend and frontend.

### 1. Backend Setup
Navigate to the `backend` directory and follow the instructions in [backend/README.md](./backend/README.md) to set up the Python environment and start the API server.

### 2. Frontend Setup
Navigate to the `frontend` directory and follow the instructions in [frontend/README.md](./frontend/README.md) to install dependencies and start the React development server.

## Production Notes
- Provide AWS credentials and S3 bucket name in `backend/.env` for file upload features.
- Configure OAuth2/OIDC or secure JWT rotation for enhanced security.
- Add proper RBAC, tests, logging & monitoring before deploying to production.
