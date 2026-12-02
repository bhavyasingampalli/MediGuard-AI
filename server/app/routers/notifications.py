from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, List, Optional
from app.database import notifications_col
from app.auth import get_current_user
from datetime import datetime, timezone
from bson import ObjectId

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

def serialize_notification(doc) -> dict:
    # Convert ISO timestamp to human friendly relative string or format
    return {
        "id": str(doc["_id"]),
        "title": doc["title"],
        "message": doc["message"],
        "type": doc.get("type", "info"),
        "timestamp": doc.get("timestamp", "Just now")
    }

@router.get("")
def get_notifications(current_user: Dict = Depends(get_current_user)):
    cursor = notifications_col.find({"userId": current_user["_id"]}).sort("timestamp", -1)
    notifs = [serialize_notification(doc) for doc in cursor]
    return {"success": True, "count": len(notifs), "data": notifs}

@router.post("")
def create_notification(title: str, message: str, type: str = "info", current_user: Dict = Depends(get_current_user)):
    notif_doc = {
        "userId": current_user["_id"],
        "title": title,
        "message": message,
        "type": type,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    result = notifications_col.insert_one(notif_doc)
    notif_doc["id"] = str(result.inserted_id)
    return {"success": True, "data": serialize_notification(notif_doc)}

@router.delete("/{id}")
def dismiss_notification(id: str, current_user: Dict = Depends(get_current_user)):
    result = notifications_col.delete_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found or access denied"
        )
    return {"success": True, "message": "Notification dismissed"}
