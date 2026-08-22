from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import json
import os
from datetime import datetime

try:
    from .ai_service import generate_grounded_answer
except ImportError:
    from ai_service import generate_grounded_answer

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(CURRENT_DIR, ".env"))

app = FastAPI(title="Qampus API", version="1.1.0")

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
    
    # 1. PLACEMENT & PACKAGE
    if any(k in user_query for k in ["package", "placement", "recruiter", "amazon", "salary", "job"]):
        pkg = university_knowledge.get("placements_and_careers", {})
        reply_text = (
            "💼 JECRC UNIVERSITY PLACEMENT METRICS\n\n"
            f"• Highest Package: {pkg.get('highest_package', 'INR 44 LPA (Amazon)')}\n"
            f"• Average Package: {pkg.get('average_package', 'INR 7.5 LPA')}\n"
            f"• Placement Ratio: {pkg.get('placement_percentage', '90%+')}\n\n"
            "🚀 Top Global Recruiters:\n"
            "Amazon, TCS, Wipro, Accenture, Capgemini, Hewlett Packard, Infosys."
        )
        
    # 2. GIRLS HOSTEL SPECIFIC
    elif "girl" in user_query:
        girls = university_knowledge.get("hostels", {}).get("girls_hostel", {})
        in_camp = girls.get("in_campus_option", {})
        near_camp = girls.get("near_campus_option", {})
        reply_text = (
            "🏢 JECRC GIRLS RESIDENTIAL OPTIONS\n\n"
            f"• In-Campus Option: {in_camp.get('name', 'Serene Residences')}\n"
            f"  Security: {in_camp.get('security', 'Biometric access, 24/7 CCTV, Female Guards.')}\n"
            f"• Near-Campus Option: {near_camp.get('name', 'Dreamers Nest')}\n"
            "  Location: Located safely right along the campus boundary line.\n\n"
            "💰 Hostel Fee Structures:\n"
            f"• AC Luxury Rooms: {girls.get('fees_ac', 'INR 1,65,000/year')}\n"
            f"• Non-AC Rooms: {girls.get('fees_non_ac', 'INR 1,25,000/year')}\n\n"
            "💡 Note: Both fee configurations completely include your mess meal plans."
        )

    # 3. BOYS HOSTEL SPECIFIC
    elif any(k in user_query for k in ["boys hostel", "boys", "bh1", "bh2", "bh3"]):
        boys = university_knowledge.get("hostels", {}).get("boys_hostel", {})
        highlights = university_knowledge.get("hostels", {}).get("mess_menu_highlights", "")
        reply_text = (
            "🏢 JECRC BOYS RESIDENTIAL OPTIONS\n\n"
            f"• Hostel Complex: {boys.get('name', 'Unique Green Meadows')}\n"
            "• Allocated Wings: Blocks BH1, BH2, and BH3\n"
            f"• Total Capacity: {boys.get('capacity', '800+ Students')}\n"
            f"• Core Amenities: {boys.get('amenities', 'Gymnasium, Wi-Fi, Laundry Service')}\n\n"
            "💰 Hostel Fee Structures:\n"
            f"• AC Rooms: {boys.get('fees_ac', 'INR 1,60,000/year')}\n"
            f"• Non-AC Rooms: {boys.get('fees_non_ac', 'INR 1,20,000/year')}\n\n"
            f"🍽️ Mess Highlights:\n{highlights}"
        )

    # 4. GENERAL HOSTEL OVERVIEW
    elif any(k in user_query for k in ["hostel", "mess", "stay", "rent"]):
        boys = university_knowledge.get("hostels", {}).get("boys_hostel", {})
        reply_text = (
            "🏢 CAMPUS ACCOMMODATION SUMMARY\n\n"
            f"• Boys Housing: {boys.get('name', 'Unique Green Meadows')} (Blocks BH1, BH2, BH3)\n"
            "• Girls Housing: In-Campus Serene Residences & Dreamers Nest\n"
            "• Price Matrix: Fees range from INR 1.20L to 1.65L per year based on your choice of AC or Non-AC rooms. Daily mess dining is fully included."
        )
        
    # 5. ALL ADMISSIONS & TUITION FEES (For Parents)
    elif any(k in user_query for k in ["admission", "fee", "branch", "course", "degree", "offer", "duration", "semester", "tution"]):
        prog = university_knowledge.get("academic_programs_and_fees", {})
        
        btech = prog.get("Engineering_(B.Tech)", {})
        bca_mca = prog.get("Computer_Applications_(BCA_&_MCA)", {})
        mgmt = prog.get("Management_&_Commerce_(BBA,_B.Com,_MBA)", {})
        law = prog.get("Law_(BA_LLB,_BBA_LLB,_BSc_LLB)", {})
        
        reply_text = (
            "🎓 ADMISSIONS 2026 & TUITION FEE GUIDE\n\n"
            "Applications are open across all streams. Current structure:\n\n"
            f"• Engineering (B.Tech): Duration is {btech.get('duration', '4 Years')}. Annual tuition fee ranges from {btech.get('annual_tuition_fee', 'INR 2,45,000 to INR 2,75,000')}.\n\n"
            f"• Computer Applications: BCA takes {bca_mca.get('bca_duration', '3 Years')} ({bca_mca.get('bca_annual_fee', 'INR 1,50,000')}). MCA takes {bca_mca.get('mca_duration', '2 Years')} ({bca_mca.get('mca_annual_fee', 'INR 1,70,000')}).\n\n"
            f"• Management Track: BBA covers {mgmt.get('bba_annual_fee', 'INR 1,40,000')}. MBA programs take {mgmt.get('mba_duration', '2 Years')} ({mgmt.get('mba_annual_fee', 'INR 2,50,000')}).\n\n"
            f"• Legal Studies: Integrated Law (BA LLB / BBA LLB) takes {law.get('duration', '5 Years')} at {law.get('annual_fee', 'INR 2,00,000')} per year.\n\n"
            "• Design & Arts: B.Des tracks are open for 2026 registration batches."
        )
        
    # 6. SCHOLARSHIPS
    elif any(k in user_query for k in ["scholarship", "waiver", "discount", "financial"]):
        sch = university_knowledge.get("scholarships_and_financial_aid", {})
        reply_text = (
            "🏅 JECRC UNIVERSITY SCHOLARSHIP PLANS\n\n"
            f"• Elite Tier: {sch.get('tier_1')}\n"
            f"• Standard Tier: {sch.get('tier_2')}\n"
            f"• Renewal Mandate: {sch.get('maintenance')}"
        )

    # 7. CAMPUS FACILITIES
    elif any(k in user_query for k in ["facility", "facilities", "food", "cafeteria", "canteen", "domino", "burger", "gym", "library", "sports"]):
        fac = university_knowledge.get("campus_facilities", {})
        reply_text = (
            "🏫 CAMPUS FACILITIES & INFRASTRUCTURE\n\n"
            f"🍔 Food Court: {fac.get('food_and_dining', '18,000 sq. ft. Food Court featuring Domino India and Burger Singh.')}\n\n"
            f"🏋️ Fitness & Sports: {fac.get('sports_and_fitness', 'Gymnasium and FIFA standard football ground.')}\n\n"
            f"📚 Central Library: {fac.get('library', 'Open till 8:00 PM with reference volumes.')}\n\n"
            f"🏥 Medical Center: {fac.get('health_and_medical', '24/7 assistance.')}"
        )

    # 8. HOLIDAY CALENDAR
    elif any(k in user_query for k in ["holiday", "holidays", "calendar", "vacation", "break"]):
        holidays = university_knowledge.get("holiday_calendar_2026", [])
        
        if "may" in user_query:
            may_holidays = [f"📅 {h['date']} ({h['day']}) — {h['event']}" for h in holidays if ".05." in h['date']]
            reply_text = "📅 HOLIDAYS & EVENTS (MAY 2026)\n\n" + "\n".join(may_holidays)
        elif "august" in user_query or "aug" in user_query:
            aug_holidays = [f"📅 {h['date']} ({h['day']}) — {h['event']}" for h in holidays if ".08." in h['date']]
            reply_text = "📅 HOLIDAYS (AUGUST 2026)\n\n" + "\n".join(aug_holidays)
        else:
            all_hols = [f"• {h['date']}: {h['event']}" for h in holidays[:4]]
            reply_text = "📅 UPCOMING HOLIDAY SNEAK PEEK\n\n" + "\n".join(all_hols)

    # 9. COURSE SYLLABUS PANEL
    elif any(k in user_query for k in ["syllabus", "subject", "unit", "java", "compiler", "ai", "artificial", "cloud", "course"]):
        syl = university_knowledge.get("syllabus_semester_6", {})
        
        if "java" in user_query:
            j = syl.get("Advance_Java", {})
            reply_text = (
                f"☕ ADVANCE JAVA SYLLABUS ({j.get('code', 'BCO 037A')})\n\n"
                f"• Unit 1: {j.get('Unit_1', 'Java EE Platform & Servlet API Core Structures')}\n"
                f"• Unit 2: {j.get('Unit_2', 'Advanced JSP, Custom Tags, Expression Language Core')}\n"
                f"• Unit 3: {j.get('Unit_3', 'Enterprise JavaBeans (EJB 3.0), Session & Entity Beans')}\n"
                f"• Unit 4: {j.get('Unit_4', 'Java Persistence API (JPA) & Hibernate Object Mapping')}\n"
                f"• Unit 5: {j.get('Unit_5', 'Java Remote Method Invocation (RMI) System Architectures')}"
            )
        elif any(k in user_query for k in ["compiler", "construction", "cc"]):
            c = syl.get("Compiler_Construction", {})
            reply_text = (
                f"⚙️ COMPILER CONSTRUCTION SYLLABUS ({c.get('code', 'BCO 028A')})\n\n"
                f"• Unit 1: {c.get('Unit_1', 'Introduction to Compiling & Lexical Analysis (Lex)')}\n"
                f"• Unit 2: {c.get('Unit_2', 'Syntax Analysis, Context-Free Grammars, Top-Down Parsing')}\n"
                f"• Unit 3: {c.get('Unit_3', 'Bottom-Up Parsing, LR Parsers (YACC Tool Mechanics)')}\n"
                f"• Unit 4: {c.get('Unit_4', 'Syntax-Directed Translation & Intermediate Code Generation')}\n"
                f"• Unit 5: {c.get('Unit_5', 'Runtime Environments, Code Optimization & Generation Matrix')}"
            )
        elif any(k in user_query for k in ["ai", "artificial", "intelligence"]):
            a = syl.get("Artificial_Intelligence", {})
            reply_text = (
                f"🤖 ARTIFICIAL INTELLIGENCE SYLLABUS ({a.get('code', 'BCO 045A')})\n\n"
                f"• Unit 1: {a.get('Unit_1', 'Introduction to AI Problems, Spaces, and Production Systems')}\n"
                f"• Unit 2: {a.get('Unit_2', 'Heuristic Search Techniques (A*, AO*, Hill Climbing)')}\n"
                f"• Unit 3: {a.get('Unit_3', 'Knowledge Representation, Predicate Logic & Resolution Rules')}\n"
                f"• Unit 4: {a.get('Unit_4', 'Symbolic Reasoning Under Uncertainty & Statistical Frameworks')}\n"
                f"• Unit 5: {a.get('Unit_5', 'Game Playing, Natural Language Processing & Expert Modules')}"
            )
        else:
            reply_text = (
                "📚 6TH SEMESTER CSE SYLLABUS MODULES\n\n"
                "I currently hold the verified syllabus breakdown for the following courses:\n"
                "1. Advance Java (Ask: 'Java Syllabus')\n"
                "2. Compiler Construction (Ask: 'Compiler Syllabus')\n"
                "3. Artificial Intelligence (Ask: 'AI Syllabus')\n\n"
                "💡 If you need another subject, please provide the details and I will add it right away!"
            )

    # 10. LIVE TIMETABLE / FREE ROOM SCANNER TRACKER
    elif any(k in user_query for k in ["room", "free", "timetable", "class", "empty", "available"]):
        current_day = datetime.now().strftime("%A")
        real_time = datetime.now().strftime("%H:%M")
        
        all_campus_rooms = [
            'KAB 301', 'KAB 302', 'KAB 305', 'KAB 306', 'KAB 308', 'KAB 507', 
            'NIB 602', 'NIB 603', 'NIB 613', 'VIB 105', 'VIB 206', 'VIB 302', 
            'VIB 308', 'VIB 312', 'VIB 313', 'VIB 411', 'VIB 503', 'VIB 507', 
            'VIB 508', 'VIB 511', 'VIB 512'
        ]
        
        eval_time = "09:00" if (real_time < "08:00" or real_time > "12:50") else real_time
        time_label = f"Current Live Time ({real_time})" if eval_time == real_time else "After-Hours (Showing Available Rooms)"
        
        busy_rooms = set()
        for slot in timetable_data:
            if slot.get("day") == current_day:
                try:
                    start_time, end_time = slot.get("time").split("-")
                    if start_time.strip() <= eval_time <= end_time.strip():
                        busy_rooms.add(slot.get("room").upper().strip())
                except Exception:
                    continue
        
        free_rooms = [room for room in all_campus_rooms if room not in busy_rooms]
        
        if free_rooms:
            formatted_free_rooms = "\n".join([f"• {room}" for room in free_rooms[:12]])
            reply_text = (
                f"🏫 JECRC SPACE INTELLIGENCE SYSTEM\n"
                f"⏱️ Status: {time_label}\n\n"
                f"The following spaces are completely FREE and available right now for self-study:\n\n"
                f"{formatted_free_rooms}\n\n"
                f"💡 Note: You can tap the live sync widgets on the home layout grid for active updates."
            )
        else:
            reply_text = "🏫 JECRC SPACE INTELLIGENCE SYSTEM\n\nAll campus classrooms are currently packed with active academic schedules right now."

    # 11. ABSOLUTE CATCH-ALL FALLBACK (MUST ALWAYS BE AT THE VERY BOTTOM)
    else:
        reply_text = (
            "🤖 I couldn't find a matching answer for that request.\n\n"
            "Please ask specifically about JECRC admissions, hostel fees, course syllabi, or free classrooms to look up real database files instantly!"
        )

    ai_result = await generate_grounded_answer(
        query=clean_query,
        local_answer=reply_text,
        university_knowledge=university_knowledge,
    )

    return {
        "status": "success",
        "intent": "academic",
        "response": {
            "text": ai_result.text,
            "verified": ai_result.grounded,
            "provider": ai_result.provider,
        }
    }

@app.get("/api/room-status")
def get_room_status(id: str, time: str | None = None):
    target_room = id.upper().strip()
    current_day = datetime.now().strftime("%A") 
    
    if time:
        time_str = time.strip()
    else:
        real_time = datetime.now().strftime("%H:%M")
        if real_time < "08:00" or real_time > "12:50":
            time_str = "09:00"  
        else:
            time_str = real_time

    if not timetable_data:
        return {"room_id": target_room, "current_status": "FREE", "message": "No database entries."}

    occupied_slot = None
    for slot in timetable_data:
        if slot.get("room") == target_room and slot.get("day") == current_day:
            try:
                start_time, end_time = slot.get("time").split("-")
                if start_time.strip() <= time_str <= end_time.strip():
                    occupied_slot = slot
                    break
            except Exception:
                continue

    if occupied_slot:
        return {
            "room_id": target_room,
            "current_status": "BUSY",
            "subject": occupied_slot.get("subject"),
            "slot": occupied_slot.get("slot"),
            "time_window": occupied_slot.get("time"),
            "message": f"This room is occupied by {occupied_slot.get('subject')}."
        }
    
    return {
        "room_id": target_room,
        "current_status": "FREE",
        "message": "This room is currently open for self-study blocks."
    }
