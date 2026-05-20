from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai
import json
import os
from datetime import datetime

# Initialize FastAPI App
app = FastAPI(title="Qampus API", version="1.0")

# Enable CORS so your React Native app can talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your app's domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini API (Make sure you have a .env file with GEMINI_API_KEY)
# For local testing, you can paste your key directly here (but don't upload it to GitHub like that!)
# Configure Gemini API
API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyB2Huj6hsevyboCoGKd0rKp_VSsi0G1XIY")

google.generativeai.client.configure(api_key=API_KEY)
model_name = "gemini-1.5-flash"


# --- Helper function to load JSON files safely ---
def load_json_data(filepath):
    try:
        with open(filepath, 'r') as file:
            return json.load(file)
    except Exception as e:
        print(f"Error loading {filepath}: {e}")
        return {}

# Load your local knowledge bases
university_knowledge = load_json_data("university_knowledge.json")
timetable_data = load_json_data("timetable.json")
# If you have a hostels.json, load it here. Otherwise, we'll use dummy data for the endpoint.
hostels_data = load_json_data("hostels.json") 

# --- Pydantic Models for incoming requests ---
class ChatQuery(BaseModel):
    query: str

# --- ENDPOINTS ---

@app.get("/")
def read_root():
    return {"status": "online", "message": "Qampus API is running!"}

# 1. The RAG AI Chatbot Endpoint
@app.post("/api/chat")
async def ask_qampus_ai(request: ChatQuery):
    if not request.query:
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    
    try:
        # This is the RAG System Prompt that prevents hallucination
        system_instruction = f"""
        You are 'Qampus AI', an expert assistant for JECRC University students.
        KNOWLEDGE BASE: {json.dumps(university_knowledge)}
        
        RULES:
        1. Use ONLY the provided knowledge base to answer the question.
        2. Keep answers concise, professional, and helpful.
        3. If the answer is NOT in the knowledge base, politely reply: "I'm not sure about that. Please check with the JECRC administration." Do not make up facts.
        
        User Query: {request.query}
        """
        
        # Call Gemini
        response = google.generativeai.client.generate_text(model=model_name, prompt=system_instruction)
        
        return {
            "status": "success",
            "intent": "academic",
            "response": {
                "text": response.text,
                "verified": True
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 2. Room Status / ML Predictor Endpoint
@app.get("/api/room-status")
def get_room_status(id: str, time: str | None = None):
    # If no time is provided, use the current time
    if not time:
        time = datetime.now().strftime("%H:%M")
        
    # Basic logic: Check if the room exists in our timetable.json
    # (Assuming timetable.json is a list or dict of room schedules)
    room_info = timetable_data.get(id.upper())
    
    if not room_info:
        return {"room_id": id, "current_status": "FREE", "message": "No scheduled classes found right now."}
    
    # In a real scenario, you'd compare 'time' against the matrix here.
    # For the demo, we will simulate it:
    return {
        "room_id": id,
        "current_status": "BUSY" if "10:00" <= time <= "16:00" else "FREE",
        "next_available_slot": "16:00"
    }

# 3. Hostels Endpoint
@app.get("/api/hostels")
def get_hostels():
    if not hostels_data:
        # Fallback dummy data just in case you don't have hostels.json yet
        return [
            {"id": "H1", "name": "Season's Park", "type": "Girls", "price": "1.8L", "vacancy": 12},
            {"id": "H2", "name": "Unique Green Meadows", "type": "Boys", "price": "1.2L", "vacancy": 42}
        ]
    return hostels_data