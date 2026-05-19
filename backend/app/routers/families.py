from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import Family, Member, User
from ..auth import get_current_user

router = APIRouter(prefix="/api/families", tags=["families"])

@router.get('/', response_model=List[Family])
async def list_families(current_user: User = Depends(get_current_user)):
    query = {}
    if current_user.get('role') == 'unit_leader':
        # Unit leader sees only their assigned families
        # Assuming unit_leader_id in Family model matches the user's ID
        query = {"unit_leader_id": str(current_user.get('_id'))}
    elif current_user.get('role') == 'family':
        # Family sees only their own family
        if current_user.get('family_id'):
            query = {"_id": ObjectId(current_user.get('family_id'))}
        else:
            return []
    # Priest and Committee see all (query remains empty)

    cursor = db.families.find(query)
    items = await cursor.to_list(length=1000)
    return items

@router.post('/', response_model=Family)
async def create_family(family: Family, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee']:
        raise HTTPException(status_code=403, detail="Not authorized to create families")
    
    doc = family.dict(by_alias=True, exclude={"id"})
    res = await db.families.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc

@router.get('/{family_id}', response_model=Family)
async def get_family(family_id: str, current_user: User = Depends(get_current_user)):
    # Check permissions
    if current_user.get('role') == 'family' and current_user.get('family_id') != family_id:
        raise HTTPException(status_code=403, detail="Not authorized to view this family")
    if current_user.get('role') == 'unit_leader':
        # Check if this family belongs to the unit leader
        family = await db.families.find_one({"_id": ObjectId(family_id), "unit_leader_id": str(current_user.get('_id'))})
        if not family:
             raise HTTPException(status_code=403, detail="Not authorized or family not found")
        return family

    doc = await db.families.find_one({"_id": ObjectId(family_id)})
    if not doc:
        raise HTTPException(404, "Not found")
    return doc

@router.put('/{family_id}', response_model=Family)
async def update_family(family_id: str, family_update: Family, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee']:
        raise HTTPException(status_code=403, detail="Not authorized to update families")
    
    update_data = family_update.dict(exclude_unset=True, by_alias=True, exclude={"id"})
    
    res = await db.families.find_one_and_update(
        {"_id": ObjectId(family_id)},
        {"$set": update_data},
        return_document=True
    )
    if not res:
        raise HTTPException(404, "Family not found")
    return res

@router.post('/{family_id}/members', response_model=Family)
async def add_member(family_id: str, member: Member, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee']:
        raise HTTPException(status_code=403, detail="Not authorized to add members")
    
    res = await db.families.find_one_and_update(
        {"_id": ObjectId(family_id)},
        {"$push": {"members": member.dict()}},
        return_document=True
    )
    if not res:
        raise HTTPException(404, "Family not found")
    return res
