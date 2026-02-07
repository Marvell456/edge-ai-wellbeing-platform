import os
import requests
import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from supabase import create_client, Client
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from dotenv import load_dotenv

# -------------------------------------------------------------------
# CONFIGURATION
# -------------------------------------------------------------------
load_dotenv() # Load variables from .env file

SUPABASE_URL = os.getenv("SUPABASE_URL", "YOUR_SUPABASE_URL_HERE")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE")
OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")

app = FastAPI(title="Lift Others Up — Student Wellbeing Platform Backend")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, verify this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Supabase
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# -------------------------------------------------------------------
# MODELS
# -------------------------------------------------------------------
class AdvicePost(BaseModel):
    content: str

class AdviceComment(BaseModel):
    post_id: int
    content: str

class Compliment(BaseModel):
    content: str

class ModerationResult(BaseModel):
    is_safe: bool
    reason: Optional[str] = None

# -------------------------------------------------------------------
# OLLAMA HELPERS
# -------------------------------------------------------------------
def moderate_content(text: str) -> bool:
    """
    Sends text to Ollama to check if it represents a safe, supportive environment.
    Returns True if SAFE, False if UNSAFE.
    """
    prompt = f"""
    You are a strict content moderator for a supportive student website.
    Your job is to detect bullying, hate speech, explicit content, harsh language, or personal identifiable information.
    
    TEXT TO ANALYZE: "{text}"
    
    Respond ONLY with "SAFE" or "UNSAFE". Do not add any other text.
    """
    
    try:
        response = requests.post(OLLAMA_URL, json={
            "model": OLLAMA_MODEL,
            "prompt": prompt,
            "stream": False,
            "options": {
                "num_predict": 10,  # Speed up by limiting response length
                "temperature": 0.1  # Make it more deterministic
            }
        })
        response.raise_for_status()
        result = response.json().get("response", "").strip().upper()
        print(f"Moderation Result: {result}")
        
        if "UNSAFE" in result:
            return False
        if "SAFE" in result:
            return True
        
        # If ambiguous, fail safe
        return False
    except Exception as e:
        print(f"Ollama Error: {e}")
        return False

# -------------------------------------------------------------------
# ENDPOINTS
# -------------------------------------------------------------------
@app.get("/")
def health_check():
    return {"status": "running", "system": "Lift Others Up — Student Wellbeing Platform Backend"}

@app.post("/api/advice")
def submit_advice(post: AdvicePost):
    if not moderate_content(post.content):
        raise HTTPException(status_code=400, detail="Content flagged as unsafe.")
    
    # Insert properly via Supabase Service Role
    data = {"content": post.content, "approved": True} # Auto-approve if AI says Safe? Or set to False for human review? 
    # Prompt says: "Inserts approved content... Returns clear JSON". 
    # I will insert with approved=True if Ollama says SAFE, per prompt logic "Accepts content only if response is SAFE".
    
    try:
        res = supabase.table("advice_posts").insert(data).execute()
        return {"status": "success", "data": res.data}
    except Exception as e:
        print(f"Db Error: {e}")
        raise HTTPException(status_code=500, detail="Database error.")

@app.post("/api/comment")
def submit_comment(comment: AdviceComment):
    if not moderate_content(comment.content):
        raise HTTPException(status_code=400, detail="Content flagged as unsafe.")
    
    data = {"post_id": comment.post_id, "content": comment.content, "approved": True}
    
    try:
        res = supabase.table("advice_comments").insert(data).execute()
        return {"status": "success", "data": res.data}
    except Exception as e:
        print(f"Db Error: {e}")
        raise HTTPException(status_code=500, detail="Database error.")

@app.post("/api/compliment")
def submit_compliment(comp: Compliment):
    if not moderate_content(comp.content):
        raise HTTPException(status_code=400, detail="Content flagged as unsafe.")
    
    data = {"content": comp.content, "approved": True}
    
    try:
        res = supabase.table("compliments").insert(data).execute()
        return {"status": "success", "data": res.data}
    except Exception as e:
        print(f"Db Error: {e}")
        raise HTTPException(status_code=500, detail="Database error.")

if __name__ == "__main__":
    print("Starting Server...")
    print("Ensure Ollama is running: 'ollama serve'")
    print("Ensure Supabase Keys are set in code or env vars.")
    uvicorn.run(app, host="0.0.0.0", port=8000)
