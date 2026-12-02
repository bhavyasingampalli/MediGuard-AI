from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional, List, Dict
from app.database import family_col
from app.auth import get_current_user
from bson import ObjectId

router = APIRouter(prefix="/api/family", tags=["Family"])

class FamilyMemberSchema(BaseModel):
    name: str
    relationship: str
    email: str
    phone: str
    alertMethod: str = "Email" # SMS, Email, In-App
    alertEnabled: bool = True
    safetyDelayMinutes: int = 30 # Time window before triggering alert

def serialize_family_member(doc) -> dict:
    return {
        "id": str(doc["_id"]),
        "name": doc["name"],
        "relationship": doc["relationship"],
        "email": doc["email"],
        "phone": doc["phone"],
        "alertMethod": doc.get("alertMethod", "Email"),
        "alertEnabled": doc.get("alertEnabled", True),
        "safetyDelayMinutes": doc.get("safetyDelayMinutes", 30)
    }

@router.post("", response_model=Dict)
def add_family_member(data: FamilyMemberSchema, current_user: Dict = Depends(get_current_user)):
    member_doc = data.model_dump()
    member_doc["userId"] = current_user["_id"]
    
    result = family_col.insert_one(member_doc)
    member_doc["id"] = str(result.inserted_id)
    return {"success": True, "data": serialize_family_member(member_doc)}

@router.get("", response_model=Dict)
def get_family_members(current_user: Dict = Depends(get_current_user)):
    cursor = family_col.find({"userId": current_user["_id"]})
    members = [serialize_family_member(doc) for doc in cursor]
    return {"success": True, "count": len(members), "data": members}

@router.put("/{id}", response_model=Dict)
def update_family_member(id: str, data: FamilyMemberSchema, current_user: Dict = Depends(get_current_user)):
    doc = family_col.find_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Family contact not found or access denied"
        )
        
    family_col.update_one(
        {"_id": ObjectId(id)},
        {"$set": data.model_dump()}
    )
    updated_doc = family_col.find_one({"_id": ObjectId(id)})
    return {"success": True, "data": serialize_family_member(updated_doc)}

@router.delete("/{id}", response_model=Dict)
def delete_family_member(id: str, current_user: Dict = Depends(get_current_user)):
    doc = family_col.find_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Family contact not found or access denied"
        )
        
    family_col.delete_one({"_id": ObjectId(id)})
    return {"success": True, "message": "Family member deleted successfully"}
