from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from pymongo.errors import DuplicateKeyError
from app.database import users_col
from app.auth import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

class RegisterSchema(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=3, max_length=40)
    password: str = Field(min_length=8, max_length=72)
    age: int = Field(ge=0, le=130)
    preferredLanguage: str = "English"
    emergencyContactName: str = Field(min_length=1, max_length=120)
    emergencyContactPhone: str = Field(min_length=3, max_length=40)

class LoginSchema(BaseModel):
    email: EmailStr
    password: str

class ForgotPasswordSchema(BaseModel):
    email: EmailStr

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(data: RegisterSchema):
    # Check if user already exists
    if users_col.find_one({"email": data.email.lower()}):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists"
        )
        
    if len(data.password.encode("utf-8")) > 72:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Password must be at most 72 UTF-8 bytes")
    if data.preferredLanguage not in {"English", "Telugu", "Hindi"}:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Unsupported preferred language")

    hashed_pwd = hash_password(data.password)
    user_doc = {
        "name": data.name,
        "email": data.email.lower(),
        "phone": data.phone,
        "password": hashed_pwd,
        "age": data.age,
        "preferredLanguage": data.preferredLanguage,
        "emergencyContactName": data.emergencyContactName,
        "emergencyContactPhone": data.emergencyContactPhone,
        # Default medical ID info (optional settings details)
        "bloodType": "O-Negative",
        "allergies": "",
        "conditions": "",
        "weight": "",
        "height": "",
        "insuranceProvider": "",
        "policyNumber": ""
    }
    
    try:
        users_col.insert_one(user_doc)
    except DuplicateKeyError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A user with this email already exists")
    return {"success": True, "message": "User registered successfully"}

@router.post("/login")
def login(data: LoginSchema):
    user = users_col.find_one({"email": data.email.lower()})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
        
    access_token = create_access_token(data={"sub": str(user["_id"])})
    return {
        "success": True,
        "token": access_token,
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "age": user["age"],
            "preferredLanguage": user["preferredLanguage"]
        }
    }

@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordSchema):
    user = users_col.find_one({"email": data.email.lower()})
    # Do not reveal whether an email address is registered. Delivery requires an email provider.
    return {
        "success": True,
        "message": "If an account exists for that address, reset instructions will be sent when email delivery is configured."
    }
