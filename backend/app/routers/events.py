from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import Event, User
from ..auth import get_current_user

router = APIRouter(prefix='/api/events', tags=['events'])

@router.get('/', response_model=List[Event])
async def list_events(current_user: User = Depends(get_current_user)):
    cursor = db.events.find().sort("event_date", 1)
    items = await cursor.to_list(length=100)
    return items

@router.post('/', response_model=Event)
async def create_event(event: Event, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee']:
        raise HTTPException(status_code=403, detail="Not authorized to create events")
    
    event.created_by = current_user.get('full_name') or current_user.get('username')
    doc = event.dict(by_alias=True, exclude={"id"})
    res = await db.events.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc

@router.get('/holidays', response_model=List[dict])
async def list_holidays():
    # Return a list of fixed/major Christian holidays for the current year (example 2025)
    # In a real app, this might be calculated or stored in DB.
    holidays = [
        {"name": "Epiphany", "date": "2025-01-06"},
        {"name": "Ash Wednesday", "date": "2025-03-05"},
        {"name": "Palm Sunday", "date": "2025-04-13"},
        {"name": "Good Friday", "date": "2025-04-18"},
        {"name": "Easter Sunday", "date": "2025-04-20"},
        {"name": "Ascension Day", "date": "2025-05-29"},
        {"name": "Pentecost", "date": "2025-06-08"},
        {"name": "All Saints' Day", "date": "2025-11-01"},
        {"name": "Christmas Day", "date": "2025-12-25"},
    ]
    return holidays
