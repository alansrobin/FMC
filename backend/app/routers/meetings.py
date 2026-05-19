from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import Meeting, MeetingCreate, User
from ..auth import get_current_user

router = APIRouter(prefix='/api/meetings', tags=['meetings'])

@router.get('/', response_model=List[Meeting])
async def list_meetings(current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee', 'unit_leader']:
        raise HTTPException(status_code=403, detail="Not authorized to view meetings")
    
    cursor = db.meetings.find().sort("date", 1)
    items = await cursor.to_list(length=100)
    return items

@router.post('/', response_model=Meeting)
async def create_meeting(meeting_in: MeetingCreate, current_user: User = Depends(get_current_user)):
    try:
        if current_user.get('role') not in ['admin', 'priest', 'committee']:
            raise HTTPException(status_code=403, detail="Not authorized to schedule meetings")
        
        meeting_data = meeting_in.dict()
        meeting_data["created_by"] = current_user.get('full_name') or current_user.get('username')
        
        meeting = Meeting(**meeting_data)
        doc = meeting.dict(by_alias=True, exclude={"id"})
        res = await db.meetings.insert_one(doc)
        doc["_id"] = res.inserted_id
        return doc
    except Exception as e:
        import traceback
        print(f"Error creating meeting: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")
