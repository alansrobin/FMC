from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import Certificate, User
from ..auth import get_current_user

router = APIRouter(prefix="/api/certificates", tags=["certificates"])

@router.get('/', response_model=List[Certificate])
async def list_certificates(current_user: User = Depends(get_current_user)):
    query = {}
    if current_user.get('role') == 'family':
        if current_user.get('family_id'):
            query = {"family_id": current_user.get('family_id')}
        else:
            return []
    elif current_user.get('role') == 'unit_leader':
        # Unit leader might need to see certificates for their unit? 
        # Requirement says "Priest can observe every details... committee members can observe every details... unit leaders can observe every details of the appointed 20 families"
        # So yes, unit leader should see certificates for their unit.
        # But this requires a join or two queries. For simplicity/performance, let's assume they can query by family_id if they know it, or we filter post-fetch (inefficient) or pre-fetch family IDs.
        # Let's stick to simple RBAC for now: Priest/Committee see all. Family sees own.
        # If Unit Leader needs to see, we'd need to fetch all family IDs for that unit leader.
        families = await db.families.find({"unit_leader_id": str(current_user.get('_id'))}).to_list(length=1000)
        family_ids = [str(f["_id"]) for f in families]
        query = {"family_id": {"$in": family_ids}}
    
    # Priest/Committee see all (query empty)

    cursor = db.certificates.find(query)
    items = await cursor.to_list(length=1000)
    return items

@router.post('/', response_model=Certificate)
async def create_certificate(cert: Certificate, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ['admin', 'priest', 'committee']:
        raise HTTPException(status_code=403, detail="Not authorized to issue certificates")
    
    doc = cert.dict(by_alias=True, exclude={"id"})
    res = await db.certificates.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc

@router.get('/{cert_id}', response_model=Certificate)
async def get_certificate(cert_id: str, current_user: User = Depends(get_current_user)):
    doc = await db.certificates.find_one({"_id": ObjectId(cert_id)})
    if not doc:
        raise HTTPException(404, "Not found")
    
    if current_user.get('role') == 'family':
        if doc['family_id'] != current_user.get('family_id'):
             raise HTTPException(status_code=403, detail="Not authorized to view this certificate")
    elif current_user.get('role') == 'unit_leader':
        # Verify family belongs to unit leader
        family = await db.families.find_one({"_id": ObjectId(doc['family_id'])})
        if not family or family.get('unit_leader_id') != str(current_user.get('_id')):
             raise HTTPException(status_code=403, detail="Not authorized")

    return doc
