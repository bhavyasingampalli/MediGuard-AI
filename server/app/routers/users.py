from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional, Dict
from app.database import users_col
from app.auth import get_current_user
from bson import ObjectId

router = APIRouter(prefix="/api/users", tags=["Users"])

class ProfileUpdateSchema(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    phone: Optional[str] = None
    preferredLanguage: Optional[str] = None
    bloodType: Optional[str] = None
    allergies: Optional[str] = None
    conditions: Optional[str] = None
    weight: Optional[str] = None
    height: Optional[str] = None
    emergencyContactName: Optional[str] = None
    emergencyContactPhone: Optional[str] = None
    insuranceProvider: Optional[str] = None
    policyNumber: Optional[str] = None

@router.get("/profile")
def get_profile(current_user: Dict = Depends(get_current_user)):
    # Remove password hash for security
    user_data = current_user.copy()
    user_data.pop("password", None)
    return {"success": True, "data": user_data}

@router.put("/profile")
def update_profile(data: ProfileUpdateSchema, current_user: Dict = Depends(get_current_user)):
    update_data = {k: v for k, v in data.model_dump(exclude_unset=True).items() if v is not None}
    
    if not update_data:
        return {"success": True, "message": "No fields to update", "data": current_user}
        
    users_col.update_one(
        {"_id": ObjectId(current_user["_id"])},
        {"$set": update_data}
    )
    
    updated_user = users_col.find_one({"_id": ObjectId(current_user["_id"])})
    updated_user["_id"] = str(updated_user["_id"])
    updated_user.pop("password", None)
    
    return {
        "success": True,
        "message": "Profile updated successfully",
        "data": updated_user
    }
