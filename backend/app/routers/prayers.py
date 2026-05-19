from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import PrayerRequest, PrayerRequestCreate, User
from ..auth import get_current_user

router = APIRouter(prefix='/api/prayers', tags=['prayers'])

@router.get('/', response_model=List[PrayerRequest])
async def list_prayers(current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee', 'unit_leader']:
        # Regular members might only see their own? Or none?
        # Requirement: "prayer request tab for giving prayer request for every members"
        # Usually leaders view them. Let's show own requests to members.
        query = {"family_id": current_user.get('family_id')} if current_user.get('family_id') else {}
        if not query: return []
    else:
        # Leaders see all
        query = {}

    cursor = db.prayers.find(query).sort("date", -1)
    items = await cursor.to_list(length=100)
    return items

@router.post('/', response_model=PrayerRequest)
async def create_prayer(prayer_in: PrayerRequestCreate, current_user: User = Depends(get_current_user)):
    try:
        prayer_data = prayer_in.dict()
        prayer_data["requested_by"] = current_user.get('full_name') or current_user.get('username')
        prayer_data["family_id"] = current_user.get('family_id') or ""
        
        prayer = PrayerRequest(**prayer_data)
        doc = prayer.dict(by_alias=True, exclude={"id"})
        res = await db.prayers.insert_one(doc)
        doc["_id"] = res.inserted_id
        return doc
    except Exception as e:
        import traceback
        print(f"Error creating prayer: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")
