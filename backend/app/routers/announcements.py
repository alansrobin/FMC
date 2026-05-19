from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import Announcement, User
from ..auth import get_current_user

router = APIRouter(prefix='/api/announcements', tags=['announcements'])

@router.get('/', response_model=List[Announcement])
async def list_announcements(current_user: User = Depends(get_current_user)):
    cursor = db.announcements.find().sort("date_posted", -1)
    items = await cursor.to_list(length=100)
    return items

@router.post('/', response_model=Announcement)
async def create_announcement(ann: Announcement, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee']:
        raise HTTPException(status_code=403, detail="Not authorized to post announcements")
    
    ann.author = current_user.get('full_name') or current_user.get('username')
    doc = ann.dict(by_alias=True, exclude={"id"})
    res = await db.announcements.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc
