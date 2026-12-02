import os
import uuid
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from app.database import medicines_col
from app.auth import get_current_user
from bson import ObjectId

router = APIRouter(prefix="/api/medicines", tags=["Medicines"])

# Directory to save uploaded files
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class MedicineSchema(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    dosage: str = Field(min_length=1, max_length=80)
    medicineType: str = "Tablet"
    time: str = Field(min_length=1, max_length=160)
    frequency: str = "Daily"
    startDate: str = Field(default_factory=lambda: date.today().isoformat())
    endDate: Optional[str] = None
    instructions: Optional[str] = Field(default="", max_length=2000)
    purpose: Optional[str] = Field(default="", max_length=200)
    duration: Optional[str] = Field(default="Ongoing", max_length=100)
    reminderEnabled: bool = True
    imageUrl: Optional[str] = ""
    alarmEnabled: bool = True
    locationTrigger: Optional[Dict[str, Any]] = None

class MedicineUpdateSchema(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    dosage: Optional[str] = Field(default=None, min_length=1, max_length=80)
    medicineType: Optional[str] = None
    time: Optional[str] = Field(default=None, min_length=1, max_length=160)
    frequency: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    instructions: Optional[str] = Field(default=None, max_length=2000)
    purpose: Optional[str] = Field(default=None, max_length=200)
    duration: Optional[str] = Field(default=None, max_length=100)
    reminderEnabled: Optional[bool] = None
    imageUrl: Optional[str] = None
    alarmEnabled: Optional[bool] = None
    locationTrigger: Optional[Dict[str, Any]] = None

class MedicineResponse(BaseModel):
    id: str
    name: str
    dosage: str
    medicineType: str
    time: str
    frequency: str
    startDate: str
    endDate: Optional[str]
    instructions: Optional[str]
    reminderEnabled: bool
    imageUrl: Optional[str]

def serialize_medicine(doc) -> dict:
    return {
        "id": str(doc["_id"]),
        "name": doc["name"],
        "dosage": doc["dosage"],
        "medicineType": doc.get("medicineType", "Tablet"),
        "time": doc["time"],
        "frequency": doc["frequency"],
        "startDate": doc["startDate"],
        "endDate": doc.get("endDate"),
        "instructions": doc.get("instructions", ""),
        "purpose": doc.get("purpose", ""),
        "duration": doc.get("duration", "Ongoing"),
        "reminderEnabled": doc.get("reminderEnabled", True),
        "imageUrl": doc.get("imageUrl", ""),
        "alarmEnabled": doc.get("alarmEnabled", True),
        "locationTrigger": doc.get("locationTrigger"),
    }

@router.post("", response_model=Dict)
def create_medicine(data: MedicineSchema, current_user: Dict = Depends(get_current_user)):
    med_doc = data.model_dump()
    med_doc["userId"] = current_user["_id"] # Associate with user ID
    
    result = medicines_col.insert_one(med_doc)
    med_doc["_id"] = result.inserted_id
    return {"success": True, "data": serialize_medicine(med_doc)}

@router.get("", response_model=Dict)
def get_medicines(current_user: Dict = Depends(get_current_user)):
    # Always filter by current user ID
    cursor = medicines_col.find({"userId": current_user["_id"]})
    meds = [serialize_medicine(doc) for doc in cursor]
    return {"success": True, "count": len(meds), "data": meds}

@router.get("/{id}", response_model=Dict)
def get_medicine(id: str, current_user: Dict = Depends(get_current_user)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Medicine not found")
    doc = medicines_col.find_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found or access denied"
        )
    return {"success": True, "data": serialize_medicine(doc)}

@router.put("/{id}", response_model=Dict)
def update_medicine(id: str, data: MedicineUpdateSchema, current_user: Dict = Depends(get_current_user)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Medicine not found")
    doc = medicines_col.find_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found or access denied"
        )
        
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        medicines_col.update_one(
            {"_id": ObjectId(id), "userId": current_user["_id"]},
            {"$set": update_data}
        )
    
    updated_doc = medicines_col.find_one({"_id": ObjectId(id)})
    return {"success": True, "data": serialize_medicine(updated_doc)}

@router.delete("/{id}", response_model=Dict)
def delete_medicine(id: str, current_user: Dict = Depends(get_current_user)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Medicine not found")
    doc = medicines_col.find_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found or access denied"
        )
        
    medicines_col.delete_one({"_id": ObjectId(id), "userId": current_user["_id"]})
    return {"success": True, "message": "Medicine deleted successfully"}

@router.post("/upload")
def upload_image(file: UploadFile = File(...), current_user: Dict = Depends(get_current_user)):
    allowed_types = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif"}
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Upload a JPEG, PNG, WebP, or GIF image"
        )
    contents = file.file.read(5 * 1024 * 1024 + 1)
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image must be 5 MB or smaller")
    ext = allowed_types[file.content_type]
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as buffer:
        buffer.write(contents)
        
    # Return relative URL
    return {
        "success": True,
        "imageUrl": f"/uploads/{filename}"
    }
