from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Literal
from datetime import datetime, date, timedelta, timezone
from app.database import reminders_col, medicines_col, logs_col, notifications_col
from app.auth import get_current_user
from bson import ObjectId

router = APIRouter(prefix="/api/reminders", tags=["Reminders"])

class StatusUpdateSchema(BaseModel):
    status: Literal["PENDING", "RINGING", "SNOOZED", "TAKEN", "SKIPPED", "MISSED"]
    date: Optional[str] = None
    notes: Optional[str] = Field(default="", max_length=1000)

class ConfirmDoseSchema(StatusUpdateSchema):
    medicineId: str
    date: str
    time: str

def get_today_str() -> str:
    return date.today().isoformat()

def parse_time_to_minutes(time_str: str) -> int:
    try:
        # e.g., "08:00 AM" or "20:00"
        time_str = time_str.strip()
        is_pm = "PM" in time_str.upper()
        is_am = "AM" in time_str.upper()
        
        cleaned = time_str.upper().replace("AM", "").replace("PM", "").strip()
        parts = cleaned.split(":")
        hours = int(parts[0])
        minutes = int(parts[1]) if len(parts) > 1 else 0
        
        if is_pm and hours < 12:
            hours += 12
        if is_am and hours == 12:
            hours = 0
            
        return hours * 60 + minutes
    except Exception:
        return 0

def check_and_generate_reminders(user_id: str, target_date: Optional[str] = None) -> List[Dict]:
    """Check if reminders exist for today. If not, generate them based on active medicines."""
    today_str = target_date or get_today_str()
    try:
        date.fromisoformat(today_str)
    except ValueError:
        raise HTTPException(status_code=422, detail="date must use YYYY-MM-DD format")
        
    # Get active medicines
    medicines = list(medicines_col.find({"userId": user_id, "reminderEnabled": True}))
    new_reminders = []
    
    for med in medicines:
        if med.get("startDate") and med["startDate"] > today_str:
            continue
        if med.get("endDate") and med["endDate"] < today_str:
            continue
        med_id = str(med["_id"])
        
        # Split multiple times if comma-separated
        times = [t.strip() for t in med["time"].split(",") if t.strip()]
        for t in times:
            # Create a reminder document
            reminder_doc = {
                "userId": user_id,
                "medicineId": med_id,
                "medicineName": med["name"],
                "dosage": med["dosage"],
                "medicineType": med.get("medicineType", "Tablet"),
                "instructions": med.get("instructions", ""),
                "time": t,
                "date": today_str,
                "status": "PENDING", # PENDING, SNOOZED, TAKEN, SKIPPED, MISSED
                "firstTriggeredAt": None,
                "lastTriggeredAt": None,
                "nextReminderAt": None,
                "acknowledgedAt": None,
                "completedAt": None,
                "snoozeCount": 0,
                "maxReminderWindowMinutes": 120,
            }
            reminders_col.update_one(
                {"userId": user_id, "medicineId": med_id, "date": today_str, "time": t},
                {"$setOnInsert": reminder_doc},
                upsert=True,
            )
            
    # Return serializable
    return list(reminders_col.find({"userId": user_id, "date": today_str}))

def serialize_reminder(doc) -> dict:
    return {
        "id": str(doc["_id"]),
        "medicineId": doc["medicineId"],
        "medicineName": doc["medicineName"],
        "dosage": doc["dosage"],
        "medicineType": doc.get("medicineType", "Tablet"),
        "instructions": doc.get("instructions", ""),
        "time": doc["time"],
        "date": doc["date"],
        "status": doc["status"],
        "firstTriggeredAt": doc.get("firstTriggeredAt"),
        "lastTriggeredAt": doc.get("lastTriggeredAt"),
        "nextReminderAt": doc.get("nextReminderAt"),
        "acknowledgedAt": doc.get("acknowledgedAt"),
        "completedAt": doc.get("completedAt"),
        "snoozeCount": doc.get("snoozeCount", 0),
        "maxReminderWindowMinutes": doc.get("maxReminderWindowMinutes", 120),
    }

@router.get("/today")
def get_todays_reminders(date_value: Optional[str] = None, current_user: Dict = Depends(get_current_user)):
    reminders = check_and_generate_reminders(current_user["_id"], date_value)
    serialized = [serialize_reminder(r) for r in reminders]
    
    # Sort reminders by time
    def get_minutes(r):
        return parse_time_to_minutes(r["time"])
    serialized.sort(key=get_minutes)
    
    return {"success": True, "date": get_today_str(), "data": serialized}

@router.get("/upcoming")
def get_upcoming_reminders(current_user: Dict = Depends(get_current_user)):
    # Returns all medicines scheduled (regimen profile)
    medicines = list(medicines_col.find({"userId": current_user["_id"], "reminderEnabled": True}))
    data = []
    for med in medicines:
        data.append({
            "medicineId": str(med["_id"]),
            "medicineName": med["name"],
            "dosage": med["dosage"],
            "medicineType": med.get("medicineType", "Tablet"),
            "time": med["time"],
            "frequency": med["frequency"],
            "instructions": med.get("instructions", "")
        })
    return {"success": True, "data": data}

@router.get("/history")
def get_medicine_history(current_user: Dict = Depends(get_current_user)):
    # Query medicine_logs collection for the user
    cursor = logs_col.find({"userId": current_user["_id"]}).sort("completedAt", -1)
    logs = []
    for doc in cursor:
        logs.append({
            "id": str(doc["_id"]),
            "medicineName": doc["medicineName"],
            "dosage": doc["dosage"],
            "medicineType": doc.get("medicineType", "Tablet"),
            "time": doc["time"],
            "date": doc["date"],
            "status": doc["status"],
            "completedAt": doc.get("completedAt"),
            "notes": doc.get("notes", "")
        })
    return {"success": True, "count": len(logs), "data": logs}

@router.post("/{id}/status")
def update_reminder_status(id: str, data: StatusUpdateSchema, current_user: Dict = Depends(get_current_user)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reminder not found")
    reminder = reminders_col.find_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reminder not found or access denied"
        )
        
    return apply_reminder_status(reminder, data, current_user["_id"])

@router.post("/confirm")
def confirm_dose(data: ConfirmDoseSchema, current_user: Dict = Depends(get_current_user)):
    if not ObjectId.is_valid(data.medicineId):
        raise HTTPException(status_code=404, detail="Medicine not found")
    medicine = medicines_col.find_one({"_id": ObjectId(data.medicineId), "userId": current_user["_id"]})
    if not medicine:
        raise HTTPException(status_code=404, detail="Medicine not found")
    try:
        date.fromisoformat(data.date)
    except ValueError:
        raise HTTPException(status_code=422, detail="date must use YYYY-MM-DD format")

    query = {
        "userId": current_user["_id"],
        "medicineId": str(medicine["_id"]),
        "date": data.date,
        "time": data.time,
    }
    now = datetime.now(timezone.utc).isoformat()
    defaults = {
        **query,
        "medicineName": medicine["name"],
        "dosage": medicine["dosage"],
        "medicineType": medicine.get("medicineType", "Tablet"),
        "instructions": medicine.get("instructions", ""),
        "status": "PENDING",
        "firstTriggeredAt": None,
        "lastTriggeredAt": None,
        "nextReminderAt": None,
        "acknowledgedAt": None,
        "completedAt": None,
        "snoozeCount": 0,
        "maxReminderWindowMinutes": 120,
    }
    reminders_col.update_one(query, {"$setOnInsert": defaults}, upsert=True)
    reminder = reminders_col.find_one(query)
    return apply_reminder_status(reminder, data, current_user["_id"])

def apply_reminder_status(reminder: Dict, data: StatusUpdateSchema, user_id: str) -> Dict:
    now_dt = datetime.now(timezone.utc)
    now = now_dt.isoformat()
    status_val = data.status
    update_fields = {"status": status_val, "lastTriggeredAt": now}
    if status_val == "RINGING":
        update_fields["firstTriggeredAt"] = reminder.get("firstTriggeredAt") or now
        update_fields["acknowledgedAt"] = None
    elif status_val == "SNOOZED":
        first = reminder.get("firstTriggeredAt")
        elapsed = (now_dt - datetime.fromisoformat(first)).total_seconds() / 60 if first else 0
        max_window = reminder.get("maxReminderWindowMinutes", 120)
        if elapsed >= max_window:
            status_val = "MISSED"
            update_fields["status"] = status_val
            update_fields["nextReminderAt"] = None
        else:
            update_fields["snoozeCount"] = reminder.get("snoozeCount", 0) + 1
            update_fields["nextReminderAt"] = (now_dt + timedelta(minutes=5)).isoformat()
        update_fields["acknowledgedAt"] = now
    elif status_val in {"TAKEN", "SKIPPED", "MISSED"}:
        update_fields.update({
            "acknowledgedAt": now,
            "completedAt": now,
            "nextReminderAt": None,
        })
    elif status_val == "PENDING":
        update_fields.update({
            "firstTriggeredAt": None,
            "lastTriggeredAt": None,
            "acknowledgedAt": None,
            "completedAt": None,
            "nextReminderAt": None,
            "snoozeCount": 0,
        })

    query = {"_id": reminder["_id"], "userId": user_id}
    reminders_col.update_one(query, {"$set": update_fields})
    if status_val == "PENDING":
        logs_col.delete_one({"userId": user_id, "reminderId": str(reminder["_id"])})
    elif status_val in {"TAKEN", "SKIPPED", "MISSED"}:
        log_doc = {
            "userId": user_id,
            "reminderId": str(reminder["_id"]),
            "medicineId": reminder["medicineId"],
            "medicineName": reminder["medicineName"],
            "dosage": reminder["dosage"],
            "medicineType": reminder.get("medicineType", "Tablet"),
            "time": reminder["time"],
            "date": reminder["date"],
            "status": status_val,
            "completedAt": now,
            "notes": data.notes or "",
        }
        logs_col.update_one(
            {"userId": user_id, "reminderId": str(reminder["_id"])},
            {"$set": log_doc},
            upsert=True,
        )
        notifications_col.insert_one({
            "userId": user_id,
            "title": f"Medication {status_val.title()}",
            "message": f"{reminder['medicineName']} ({reminder['dosage']}) marked {status_val.lower()} for {reminder['time']}.",
            "type": "success" if status_val == "TAKEN" else "warning",
            "timestamp": now,
        })
    updated = reminders_col.find_one(query)
    return {"success": True, "data": serialize_reminder(updated)}

# Endpoint to batch sync reminder logs from offline sync queue
@router.post("/sync")
def sync_offline_reminders(sync_queue: List[dict], current_user: Dict = Depends(get_current_user)):
    """Accepts a list of offline reminder logs to sync with MongoDB."""
    synced_count = 0
    for item in sync_queue:
        # item has: medicineName, dosage, medicineType, time, date, status, completedAt, notes
        log_doc = {
            "userId": current_user["_id"],
            "medicineId": item.get("medicineId", ""),
            "medicineName": item["medicineName"],
            "dosage": item["dosage"],
            "medicineType": item.get("medicineType", "Tablet"),
            "time": item["time"],
            "date": item["date"],
            "status": item["status"],
            "completedAt": item.get("completedAt") or datetime.now(timezone.utc).isoformat(),
            "notes": item.get("notes", "")
        }
        logs_col.insert_one(log_doc)
        synced_count += 1
        
    return {"success": True, "syncedCount": synced_count}
