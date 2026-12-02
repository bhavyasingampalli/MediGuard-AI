from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional, List, Dict
from app.database import emergency_col, notifications_col
from app.auth import get_current_user
from datetime import datetime, timezone
import random
from bson import ObjectId

router = APIRouter(prefix="/api/emergency", tags=["Emergency"])

class SOSTriggerSchema(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class EmergencyContactSchema(BaseModel):
    name: str
    phone: str
    relationship: str

def serialize_emergency_contact(doc) -> dict:
    return {
        "id": str(doc["_id"]),
        "name": doc["name"],
        "phone": doc["phone"],
        "relationship": doc["relationship"]
    }

# Mock hospital list matching client schema
MOCK_HOSPITALS = [
    { "id": 1, "name": "St. Mary General Hospital", "distance": "1.2 miles", "address": "450 Health Ave, Downtown", "phone": "+1 (555) 019-8800", "status": "Normal Intake", "waitTime": "15 mins" },
    { "id": 2, "name": "County Medical Emergency Center", "distance": "2.8 miles", "address": "12 Medical Plaza Dr", "phone": "+1 (555) 019-4422", "status": "High Traffic", "waitTime": "45 mins" },
    { "id": 3, "name": "MediGuard Urgent Care Clinic", "distance": "3.5 miles", "address": "89 Main St, Northside", "phone": "+1 (555) 019-3301", "status": "Normal Intake", "waitTime": "5 mins" },
    { "id": 4, "name": "Mercy Heart & Vascular Hospital", "distance": "5.1 miles", "address": "100 Heart Dr, West Hills", "phone": "+1 (555) 019-9955", "status": "Ambulance Diverting", "waitTime": "60 mins" },
]

@router.post("/sos")
def trigger_sos(data: SOSTriggerSchema, current_user: Dict = Depends(get_current_user)):
    now = datetime.now(timezone.utc).isoformat()
    coords_str = f"({data.latitude}, {data.longitude})" if data.latitude else "Unknown Location"
    
    # Store SOS active notification
    sos_notif = {
        "userId": current_user["_id"],
        "title": "CRITICAL: SOS Distress Signal Active",
        "message": f"Medical Distress Protocol initiated for {current_user['name']} at coordinates {coords_str}.",
        "type": "danger",
        "timestamp": now
    }
    notifications_col.insert_one(sos_notif)
    
    # Return simulated dispatch arrival time
    return {
        "success": True,
        "dispatchId": f"SOS-{random.randint(100000, 999999)}",
        "status": "Emergency Responders Dispatched",
        "estimatedArrival": "8-12 minutes",
        "coordinates": coords_str,
        "timestamp": now
    }

@router.get("/contacts")
def get_emergency_contacts(current_user: Dict = Depends(get_current_user)):
    cursor = emergency_col.find({"userId": current_user["_id"]})
    contacts = [serialize_emergency_contact(doc) for doc in cursor]
    
    # Fallback to the account emergency contact if list is empty
    if not contacts:
        contacts.append({
            "id": "primary",
            "name": current_user.get("emergencyContactName", "Primary Contact"),
            "phone": current_user.get("emergencyContactPhone", "Not Configured"),
            "relationship": "Primary Caregiver"
        })
        
    return {"success": True, "data": contacts}

@router.post("/contacts")
def add_emergency_contact(data: EmergencyContactSchema, current_user: Dict = Depends(get_current_user)):
    contact_doc = data.model_dump()
    contact_doc["userId"] = current_user["_id"]
    
    result = emergency_col.insert_one(contact_doc)
    contact_doc["id"] = str(result.inserted_id)
    return {"success": True, "data": serialize_emergency_contact(contact_doc)}

@router.get("/hospitals")
def get_hospitals():
    return {"success": True, "data": MOCK_HOSPITALS}
