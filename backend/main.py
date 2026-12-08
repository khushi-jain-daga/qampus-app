from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import json
import os
from datetime import datetime, date
try:
    from .academic_decision import decide
    from .room_engine import room_status, parse_time
except ImportError:
    from academic_decision import decide
    from room_engine import room_status, parse_time

try:
    from .ai_service import generate_grounded_answer
except ImportError:
    from ai_service import generate_grounded_answer

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(CURRENT_DIR, ".env"))

app = FastAPI(title="Qampus API", version="2.7.0")
try:
    from .document_routes import router as document_router
except ImportError:
    from document_routes import router as document_router
app.include_router(document_router)
try:
    from .media_routes import router as media_router
except ImportError:
    from media_routes import router as media_router
app.include_router(media_router)
try:
    from .knowledge_routes import router as knowledge_router
except ImportError:
    from knowledge_routes import router as knowledge_router
app.include_router(knowledge_router)
try:
    from .life_routes import router as life_router
except ImportError:
    from life_routes import router as life_router
app.include_router(life_router)
try:
    from .growth_routes import router as growth_router
except ImportError:
    from growth_routes import router as growth_router
app.include_router(growth_router)
try:
    from .unified_routes import router as unified_router
    from .selective_retrieval import answer as evidence_answer
except ImportError:
    from unified_routes import router as unified_router
    from selective_retrieval import answer as evidence_answer
app.include_router(unified_router)
try:
    from .connect_routes import router as connect_router
except ImportError:
    from connect_routes import router as connect_router
app.include_router(connect_router)
try:
    from .admin_routes import router as admin_router
except ImportError:
    from admin_routes import router as admin_router
app.include_router(admin_router)
try:
    from .learning_routes import router as learning_router
except ImportError:
    from learning_routes import router as learning_router
app.include_router(learning_router)
try:
    from .observability import router as observability_router, observe
except ImportError:
    from observability import router as observability_router, observe
app.include_router(observability_router)
app.middleware("http")(observe)

configured_origins = [
    origin.strip()
    for origin in os.getenv("QAMPUS_ALLOWED_ORIGINS", "*").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=configured_origins or ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

def load_json_data(filename):
    filepath = os.path.join(CURRENT_DIR, filename)
    try:
        with open(filepath, 'r', encoding='utf-8') as file:
            data = json.load(file)
            print(f"SUCCESS: Loaded {filename} safely.")
            return data
    except Exception as e:
        print(f"CRITICAL ERROR loading {filename}: {e}")
        return {}

university_knowledge = load_json_data("university_knowledge.json")
timetable_data = load_json_data("timetable.json")

class ChatQuery(BaseModel):
    query: str = Field(min_length=1, max_length=1200)

class AcademicQuery(ChatQuery):
    branch: str | None = Field(default=None, max_length=20)
    semester: int | None = Field(default=None, ge=1, le=12)
    as_of: date | None = None

@app.post("/api/academic-demo")
def academic_demo(request: AcademicQuery):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    return {"status": "success", "response": decide(request.query, request.branch, request.semester, request.as_of)}

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Qampus API is running!",
        "version": app.version,
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "knowledge_loaded": bool(university_knowledge),
        "timetable_loaded": bool(timetable_data),
        "generative_ai_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
    }

@app.post("/api/chat")
async def ask_qampus_ai(request: ChatQuery):
    clean_query = request.query.strip()
    if not clean_query:
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    user_query = clean_query.lower()
    
    # Timetable results must never claim measured physical availability.
    if any(k in user_query for k in ["classroom", "free room", "room status", "empty room"]):
        names = sorted({str(s.get("room", "")).strip().upper() for s in timetable_data if isinstance(s, dict) and s.get("room")}) if isinstance(timetable_data, list) else []
        results = [room_status(timetable_data, name) for name in names]
        candidates = [r["room_id"] for r in results if r["current_status"] == "UNSCHEDULED"]
        text = "SPACE INTELLIGENCE — static timetable only. Physical occupancy is unknown. " + ("No class listed now in: " + ", ".join(candidates[:12]) if candidates else "No rooms with known unscheduled status.")
        return {"status":"success","response":{"text":text,"verified":False,"provider":"timetable"}}

    return {"status":"success","response":evidence_answer(clean_query)}

@app.get("/api/room-status")
def get_room_status(id: str, time: str | None = None, day: str | None = None):
    try:
        at = parse_time(time) if time else None
    except ValueError:
        raise HTTPException(status_code=422, detail="Use HH:MM for time")
    if day and day not in ("Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"):
        raise HTTPException(status_code=422, detail="Invalid day")
    return room_status(timetable_data, id, day, at)
