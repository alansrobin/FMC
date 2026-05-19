from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import Fee, User
from ..auth import get_current_user

router = APIRouter(prefix='/api/maintenance', tags=['maintenance'])

@router.get('/', response_model=List[Fee])
async def list_fees(current_user: User = Depends(get_current_user)):
    query = {}
    if current_user.get('role') == 'family':
        if current_user.get('family_id'):
            query = {"family_id": current_user.get('family_id')}
        else:
            return []
    elif current_user.get('role') == 'unit_leader':
        # Unit leader sees fees for their unit
        families = await db.families.find({"unit_leader_id": str(current_user.get('_id'))}).to_list(length=1000)
        family_ids = [str(f["_id"]) for f in families]
        query = {"family_id": {"$in": family_ids}}
    
    # Priest/Committee see all

    cursor = db.fees.find(query)
    items = await cursor.to_list(length=1000)
    return items

@router.post('/', response_model=Fee)
async def create_fee(fee: Fee, current_user: User = Depends(get_current_user)):
    if current_user.get('role') != 'family':
        # Only families initiate fee payment (or maybe committee records it? Let's assume family logs it)
        # Actually, maybe committee logs it too. Let's allow all for now, but usually family pays.
        pass
    
    # If family, force family_id to be their own
    if current_user.get('role') == 'family':
        fee.family_id = current_user.get('family_id')
        fee.status = "Due"
        fee.approved_by = None
    
    doc = fee.dict(by_alias=True, exclude={"id"})
    res = await db.fees.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc

@router.put('/{fee_id}/pay')
async def pay_fee(fee_id: str, current_user: User = Depends(get_current_user)):
    if current_user.get('role') != 'family':
         raise HTTPException(status_code=403, detail="Only families can pay fees")
    
    fee = await db.fees.find_one({"_id": ObjectId(fee_id)})
    if not fee:
        raise HTTPException(404, "Fee not found")
        
    if fee.get('family_id') != current_user.get('family_id'):
        raise HTTPException(403, "Not authorized")

    res = await db.fees.find_one_and_update(
        {"_id": ObjectId(fee_id)},
        {"$set": {"status": "Pending"}},
        return_document=True
    )
    return res

@router.put('/{fee_id}/approve', response_model=Fee)
async def approve_fee(fee_id: str, current_user: User = Depends(get_current_user)):
    if current_user.get('role') != 'unit_leader':
         raise HTTPException(status_code=403, detail="Only unit leaders can approve fees")
    
    fee = await db.fees.find_one({"_id": ObjectId(fee_id)})
    if not fee:
        raise HTTPException(404, "Fee not found")
    
    # Verify family belongs to unit leader
    family = await db.families.find_one({"_id": ObjectId(fee['family_id'])})
    if not family or family.get('unit_leader_id') != str(current_user.get('_id')):
         raise HTTPException(status_code=403, detail="Not authorized to approve this fee")

    res = await db.fees.find_one_and_update(
        {"_id": ObjectId(fee_id)},
        {"$set": {"status": "Approved", "approved_by": str(current_user.get('_id'))}},
        return_document=True
    )
    return res

@router.post('/{fee_id}/reminder')
async def send_reminder(fee_id: str, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
         raise HTTPException(status_code=403, detail="Not authorized")
    
    fee = await db.fees.find_one({"_id": ObjectId(fee_id)})
    if not fee:
        raise HTTPException(404, "Fee not found")

    # Mock email sending logic
    print(f"Sending reminder for fee {fee_id} to family {fee['family_id']}")
    
    return {"message": "Reminder sent successfully"}
