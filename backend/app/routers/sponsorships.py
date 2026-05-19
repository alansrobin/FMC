from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from ..db import db
from ..models import Sponsorship, User
from ..auth import get_current_user
from bson import ObjectId

router = APIRouter(
    prefix="/api/sponsorships",
    tags=["sponsorships"],
    responses={404: {"description": "Not found"}},
)

@router.get("/", response_model=List[Sponsorship])
async def get_sponsorships():
    return await db.sponsorships.find().to_list(1000)

@router.post("/", response_model=Sponsorship)
async def create_sponsorship(sponsorship: Sponsorship, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    sponsorship.created_by = current_user.get('username')
    new_sponsorship = await db.sponsorships.insert_one(sponsorship.model_dump(by_alias=True, exclude={"id"}))
    created_sponsorship = await db.sponsorships.find_one({"_id": new_sponsorship.inserted_id})
    return created_sponsorship

@router.put("/{id}", response_model=Sponsorship)
async def update_sponsorship(id: str, sponsorship_update: Sponsorship, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_data = sponsorship_update.model_dump(exclude_unset=True, exclude={"id", "created_at", "created_by"})
    
    result = await db.sponsorships.update_one({"_id": ObjectId(id)}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Sponsorship not found")
        
    return await db.sponsorships.find_one({"_id": ObjectId(id)})

@router.delete("/{id}")
async def delete_sponsorship(id: str, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    delete_result = await db.sponsorships.delete_one({"_id": ObjectId(id)})
    if delete_result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sponsorship not found")
    
    return {"status": "success"}
