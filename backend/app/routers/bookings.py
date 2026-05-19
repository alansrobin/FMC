from fastapi import APIRouter, Depends, HTTPException, status
from ..db import db
from bson import ObjectId
from typing import List
from ..models import Booking, BookingCreate, User, Facility
from ..auth import get_current_user

router = APIRouter(
    prefix="/api/bookings",
    tags=["bookings"],
    responses={404: {"description": "Not found"}},
)

# --- Facilities ---

@router.get("/facilities", response_model=List[Facility])
async def get_facilities():
    return await db.facilities.find().to_list(1000)

@router.post("/facilities", response_model=Facility)
async def create_facility(facility: Facility, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    new_facility = await db.facilities.insert_one(facility.model_dump(by_alias=True, exclude={"id"}))
    created_facility = await db.facilities.find_one({"_id": new_facility.inserted_id})
    return created_facility

@router.put("/facilities/{id}", response_model=Facility)
async def update_facility(id: str, facility: Facility, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_data = facility.model_dump(exclude_unset=True, exclude={"id"})
    result = await db.facilities.update_one({"_id": ObjectId(id)}, {"$set": update_data})
    
    if result.modified_count == 0:
         # Check if it exists
        if not await db.facilities.find_one({"_id": ObjectId(id)}):
            raise HTTPException(status_code=404, detail="Facility not found")
            
    return await db.facilities.find_one({"_id": ObjectId(id)})

@router.delete("/facilities/{id}")
async def delete_facility(id: str, current_user: User = Depends(get_current_user)):
    if current_user.get('role') not in ["admin", "priest", "committee"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    result = await db.facilities.delete_one({"_id": ObjectId(id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Facility not found")
    
    return {"status": "success"}

# --- Bookings ---

@router.get('/', response_model=List[Booking])
async def list_bookings(current_user: User = Depends(get_current_user)):
    # All can see bookings to check availability
    cursor = db.bookings.find()
    items = await cursor.to_list(length=1000)
    return items

@router.post('/', response_model=Booking)
async def create_booking(booking: BookingCreate, current_user: User = Depends(get_current_user)):
    # Check for conflicts
    existing = await db.bookings.find_one({
        "facility_name": booking.facility_name,
        "date": booking.date,
        "time_slot": booking.time_slot,
        "status": "Confirmed"
    })
    if existing:
        raise HTTPException(400, "Facility already booked for this time")
    
    # Create full Booking object
    booking_dict = booking.model_dump()
    
    if current_user.role == 'family':
        booking_dict['booked_by_family_id'] = current_user.family_id
        booking_dict['status'] = "Confirmed" # Auto-confirm for now
    else:
        # For admins/priests who might not have a family_id
        booking_dict['booked_by_family_id'] = current_user.family_id or "Admin"
        booking_dict['status'] = "Confirmed"

    res = await db.bookings.insert_one(booking_dict)
    booking_dict["_id"] = res.inserted_id
    
    return booking_dict
