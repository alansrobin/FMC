from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from ..db import db
from ..models import User
from ..auth import get_current_user
from bson import ObjectId
from pydantic import BaseModel

router = APIRouter(prefix="/api/users", tags=["users"])

class ApprovalRequest(BaseModel):
    role: str

@router.get("/pending", response_model=List[User])
async def get_pending_users(current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    users = await db.users.find({"is_approved": False}).to_list(100)
    return users

@router.put("/{user_id}/approve")
async def approve_user(user_id: str, approval: ApprovalRequest, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")
        
    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_approved": True, "role": approval.role}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
        
    return {"message": "User approved successfully"}

@router.get("/", response_model=List[User])
async def list_users(current_user: User = Depends(get_current_user)):
    query = {}
    
    if current_user.get('role') == 'family':
        if current_user.get('family_id'):
            query = {"family_id": current_user.get('family_id')}
        else:
            # If no family_id, maybe just return themselves?
            query = {"_id": current_user.get('_id')}
    elif current_user.get('role') == 'unit_leader':
        # Unit leader sees their unit members + their own family?
        # For now, let's give them unit access + family access
        # Or just follow the specific request: "every family can see their children..."
        # Let's assume unit leader acts as family for their own family, and maybe has extra access.
        # But for "Members" page, usually unit leader manages their unit.
        if current_user.get('unit'):
             query = {"unit": current_user.get('unit')}
        else:
             query = {"_id": current_user.get('_id')}
    elif current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Priest/Committee see all (query remains {})

    users = await db.users.find(query).to_list(1000)
    return users

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    unit: Optional[str] = None

@router.put("/{user_id}", response_model=User)
async def update_user(user_id: str, update: UserUpdate, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")
    
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")

    result = await db.users.find_one_and_update(
        {"_id": ObjectId(user_id)},
        {"$set": update_data},
        return_document=True
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="User not found")
        
    return result

@router.delete("/{user_id}/reject")
async def reject_user(user_id: str, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")

    result = await db.users.delete_one({"_id": ObjectId(user_id)})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

    return {"message": "User rejected and removed"}

from fastapi import UploadFile, File
import shutil
import os
from ..auth import get_password_hash, verify_password

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

@router.put("/me/password")
async def change_password(data: PasswordChange, current_user: User = Depends(get_current_user)):
    # Verify current password
    if not verify_password(data.current_password, current_user.get('password_hash')):
        raise HTTPException(status_code=400, detail="Incorrect current password")
    
    # Update with new password
    new_hash = get_password_hash(data.new_password)
    await db.users.update_one(
        {"_id": current_user.get('_id')},
        {"$set": {"password_hash": new_hash}}
    )
    return {"message": "Password updated successfully"}

@router.post("/me/photo")
async def upload_photo(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    try:
        # Create unique filename
        file_ext = os.path.splitext(file.filename)[1]
        filename = f"user_{current_user.get('_id')}{file_ext}"
        file_path = f"static/uploads/{filename}"
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Update user profile
        # Store relative path
        photo_path = file_path.replace("\\", "/")
        await db.users.update_one(
            {"_id": current_user.get('_id')},
            {"$set": {"profile_photo_path": photo_path}}
        )
        return {"path": photo_path}
    except Exception as e:
        print(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload image")
