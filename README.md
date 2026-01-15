# Lift Others Up - Setup & Run Guide

**Lift Others Up** is an anonymous, supportive platform for students. It uses a Python-controlled AI backend (Ollama) to moderate content safely before it is saved to a Supabase database.

## System Requirements
- [Python 3.9+](https://www.python.org/downloads/)
- [Ollama](https://ollama.com/) (running locally)
- [Supabase Account](https://supabase.com/)

---

## 1. Initial Setup

### Database (Supabase)
1.  **Create a Project** at [supabase.com](https://supabase.com).
2.  **Run SQL Schema**:
    - Go to the **SQL Editor** in your dashboard.
    - Copy the contents of `backend/schema.sql` and run it.
3.  **Get Credentials**:
    - Go to **Project Settings > API**.
    - Copy `Project URL`, `anon / public` key, and `service_role` key.

### Configuration
1.  **Backend**: Open `backend/.env`.
    - Set `SUPABASE_URL` to your Project URL.
    - Set `SUPABASE_SERVICE_ROLE_KEY` to your **Service Role Key** (starts with `ey...`).
2.  **Frontend**: Open `frontend/.env`.
    - Set `VITE_SUPABASE_URL` to your Project URL.
    - Set `VITE_SUPABASE_ANON_KEY` to your **Anon Key** (starts with `ey...`).
    - Set `VITE_BACKEND_URL` to your backend URL (usually `http://localhost:8000`).

### AI Model (Ollama)
Open a terminal and run:
```powershell
# Pull the required model
ollama pull llama3.2

# Start the Ollama server (Keep this window open or run as service)
ollama serve
```

---

## 2. Running the System

You need three logical components running simultaneously.

### Step A: Start Ollama
Ensure Ollama is running. You can verify this by checking if `http://localhost:11434` is accessible.

### Step B: Backend API
Handles moderation and database storage.

```powershell
# Install required libraries
pip install fastapi uvicorn supabase requests python-dotenv pydantic

# Start the backend server
python backend/main.py
```
*Wait for:* `INFO: Uvicorn running on http://0.0.0.0:8000`

### Step C: Frontend Website
Runs the visual interface with Vite.

```powershell
cd frontend
npm install
npm run dev
```
Then open the localhost URL shown in the terminal (usually **http://localhost:5173**).

---

## 3. Core Features
- **Daily Boost**: Generates random supportive quotes with smooth animations.
- **Mood Journal**: Private text area that saves locally to your browser.
- **Anonymous Advice**: Moderated by AI. Only "SAFE" content is approved and stored.
- **Compliment Board**: A scrolling feed of kindness from students.

## Troubleshooting
- **Ollama Connection**: If the backend says "Connection Refused", make sure `ollama serve` is running.
- **Supabase Errors**: Ensure you used the `service_role` key in `backend/.env`—the `anon` key is only for the frontend.
- **CORS Issues**: The backend is configured to allow all origins by default for local development.

