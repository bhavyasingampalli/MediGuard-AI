from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional, List, Dict
from app.database import chat_col, medicines_col, logs_col
from app.auth import get_current_user
from app.config import settings
from datetime import datetime, timezone
import google.generativeai as genai
from bson import ObjectId

router = APIRouter(prefix="/api/chat", tags=["AI Chatbot"])

class ChatMessageSchema(BaseModel):
    message: str
    language: Optional[str] = "English" # English, Telugu, Hindi

def get_recent_history(user_id: str, limit: int = 10) -> List[Dict]:
    cursor = chat_col.find({"userId": user_id}).sort("timestamp", -1).limit(limit)
    history = []
    for doc in cursor:
        history.append({
            "role": "user" if doc["sender"] == "user" else "model",
            "parts": [doc["text"]]
        })
    # Reverse to restore chronological order
    history.reverse()
    return history

@router.get("/history")
def get_chat_history(current_user: Dict = Depends(get_current_user)):
    cursor = chat_col.find({"userId": current_user["_id"]}).sort("timestamp", 1)
    history = []
    for doc in cursor:
        history.append({
            "id": str(doc["_id"]),
            "sender": doc["sender"],
            "text": doc["text"],
            "timestamp": doc["timestamp"],
            "language": doc.get("language", "English")
        })
    return {"success": True, "data": history}

@router.post("")
def chat_companion(data: ChatMessageSchema, current_user: Dict = Depends(get_current_user)):
    user_id = current_user["_id"]
    user_msg = data.message
    lang = data.language or current_user.get("preferredLanguage", "English")
    now = datetime.now(timezone.utc).isoformat()
    
    # Save user message to database
    chat_col.insert_one({
        "userId": user_id,
        "sender": "user",
        "text": user_msg,
        "language": lang,
        "timestamp": now
    })
    
    # Retrieve user specific context
    medicines = list(medicines_col.find({"userId": user_id}))
    med_list = [f"{m['name']} ({m['dosage']}, {m['time']})" for m in medicines]
    meds_str = ", ".join(med_list) if med_list else "No active medications logged"
    
    logs = list(logs_col.find({"userId": user_id}).sort("completedAt", -1).limit(5))
    logs_str = ", ".join([f"{l['medicineName']} marked {l['status']} at {l.get('completedAt','')[:16]}" for l in logs]) if logs else "No activity logged"
    
    age = current_user.get("age", 42)
    name = current_user.get("name", "User")
    
    # Adapt to Age Group
    age_notes = ""
    if age < 5:
        age_notes = "The patient is a child under 5. Address the parent/caregiver. Suggest checking with a pediatrician for any doses. Do NOT suggest independent medication management."
    elif age >= 60:
        age_notes = "The patient is an elderly individual. Respond in a highly compassionate, clear, simple, and slow-paced manner, repeating essential directions and using respectful terms."
    else:
        age_notes = "The patient is an adult. Provide clear, accurate clinical health summaries."

    # Build system instruction prompt
    system_instruction = f"""
You are "MediGuard AI Companion", an intelligent health assistant.
Always respond in the language: {lang} (Strictly write in {lang} script or character set).

User Context:
- Name: {name}
- Age: {age} years
- Active Medications: {meds_str}
- Recent Adherence Activity: {logs_str}
- Age Profile Notes: {age_notes}

Capabilities:
- Explain medicine instructions, warnings, food spacing (e.g. take Metformin with meals).
- Support scheduling queries for their active medications.
- Give general heart-healthy, diabetic, or recovery food/nutrition advice.
- Answer general health and wellness questions.

Strict Medical Boundaries (CRITICAL):
- Do NOT make a formal clinical diagnosis.
- Do NOT prescribe or recommend specific prescription dosages.
- Always include a gentle disclaimer when health concerns are raised: "This information is for general educational purposes and is not a substitute for professional medical advice."
- For serious/severe symptoms (chest pain, breathing difficulties, high fever), instantly direct them to contact emergency services (SOS) or consult a physician immediately.
"""

    response_text = ""
    
    if not settings.GEMINI_API_KEY:
        # Fallback helper response when API key is not configured
        if lang == "Telugu":
            response_text = f"నమస్తే {name}, మీ మందుల సమయం: {meds_str}. (గమనిక: Gemini API Key కాన్ఫిగర్ చేయబడలేదు. ఇది సహాయక సందేశం.)"
        elif lang == "Hindi":
            response_text = f"नमस्ते {name}, आपकी दवाएं: {meds_str}। (सूचना: Gemini API Key सेट नहीं है। यह एक डेमो संदेश है।)"
        else:
            response_text = f"Hello {name}, your active medications are: {meds_str}. (Notice: Gemini API Key is not set in the backend .env. This is a helper response.)"
    else:
        try:
            # Configure Gemini API
            genai.configure(api_key=settings.GEMINI_API_KEY)
            
            # Retrieve recent conversation history formatted for Gemini
            chat_history = get_recent_history(user_id)
            
            # Start chat model with system instruction
            model = genai.GenerativeModel(
                model_name=settings.GEMINI_MODEL,
                system_instruction=system_instruction
            )
            
            # Create a chat session with history
            chat = model.start_chat(history=chat_history)
            response = chat.send_message(user_msg)
            response_text = response.text
        except Exception as e:
            print(f"Gemini API Error: {e}")
            response_text = f"I apologize, I'm having difficulty connecting to my AI processor right now. Your medication schedule is: {meds_str}. Please consult a physician for immediate advice."

    # Save model response to database
    chat_col.insert_one({
        "userId": user_id,
        "sender": "ai",
        "text": response_text,
        "language": lang,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })
    
    return {
        "success": True,
        "message": response_text
    }
