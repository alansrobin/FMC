from pydantic import BaseModel, Field, EmailStr, GetCoreSchemaHandler, GetJsonSchemaHandler
from pydantic.json_schema import JsonSchemaValue
from pydantic_core import core_schema
from typing import List, Optional, Any
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(
        cls, _source_type: Any, _handler: GetCoreSchemaHandler
    ) -> core_schema.CoreSchema:
        return core_schema.json_or_python_schema(
            json_schema=core_schema.str_schema(),
            python_schema=core_schema.union_schema([
                core_schema.is_instance_schema(ObjectId),
                core_schema.chain_schema([
                    core_schema.str_schema(),
                    core_schema.no_info_plain_validator_function(cls.validate),
                ]),
            ]),
            serialization=core_schema.plain_serializer_function_ser_schema(
                lambda x: str(x)
            ),
        )

    @classmethod
    def validate(cls, value: Any) -> ObjectId:
        if not ObjectId.is_valid(value):
            raise ValueError("Invalid ObjectId")
        return ObjectId(value)

    @classmethod
    def __get_pydantic_json_schema__(
        cls, _core_schema: core_schema.CoreSchema, handler: GetJsonSchemaHandler
    ) -> JsonSchemaValue:
        return handler(core_schema.str_schema())

class MongoBaseModel(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class User(MongoBaseModel):
    username: str
    password_hash: str
    role: str  # priest, committee, unit_leader, family
    family_id: Optional[str] = None # For family/unit_leader roles
    full_name: Optional[str] = None
    email: Optional[str] = None
    is_approved: bool = False
    requested_role: Optional[str] = None
    unit: Optional[str] = None
    join_date: datetime = Field(default_factory=datetime.utcnow)
    profile_photo_url: Optional[str] = None

class Member(BaseModel):
    name: str
    dob: Optional[str] = None
    relation: Optional[str] = None # Head, Spouse, Child, etc.
    phone: Optional[str] = None
    email: Optional[str] = None

class Family(MongoBaseModel):
    family_name: str
    address: Optional[str] = None
    unit_leader_id: Optional[str] = None
    members: List[Member] = []

class Certificate(MongoBaseModel):
    type: str # Baptism, Birth
    member_name: str
    family_id: str
    date_issued: datetime = Field(default_factory=datetime.utcnow)
    details: str
    issued_by: str # Priest name

class Fee(MongoBaseModel):
    family_id: str
    month: str
    year: int
    amount: float
    status: str = "Due" # Due, Pending, Paid
    approved_by: Optional[str] = None

class BookingCreate(BaseModel):
    facility_name: str
    date: str
    time_slot: str

class Booking(MongoBaseModel):
    facility_name: str
    date: str
    time_slot: str
    booked_by_family_id: str
    status: str = "Pending" # Pending, Confirmed

class Announcement(MongoBaseModel):
    title: str
    content: str
    date_posted: datetime = Field(default_factory=datetime.utcnow)
    author: str

class Event(MongoBaseModel):
    title: str
    description: str
    event_date: datetime
    location: str
    created_by: str

class Meeting(MongoBaseModel):
    title: str
    date: str
    time: str
    agenda: str
    attendees_roles: List[str] = ["priest", "committee", "unit_leader"] # Roles allowed to attend
    created_by: str
    meet_link: Optional[str] = None

class MeetingCreate(BaseModel):
    title: str
    date: str
    time: str
    agenda: str
    meet_link: Optional[str] = None
    attendees_roles: List[str] = ["priest", "committee", "unit_leader"]

class PrayerRequest(MongoBaseModel):
    content: str
    requested_by: str # Name of the person
    family_id: str
    date: datetime = Field(default_factory=datetime.utcnow)
    status: str = "Open" # Open, Prayed

class PrayerRequestCreate(BaseModel):
    content: str
    status: str = "Open"

class Sponsorship(MongoBaseModel):
    title: str
    description: str
    goal_amount: float
    raised_amount: float = 0.0
    image_url: Optional[str] = None
    created_by: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Facility(MongoBaseModel):
    name: str
    capacity: int
    description: str
    image_url: Optional[str] = None
    amenities: List[str] = []
    availability: str = "Daily: 8 AM - 8 PM"
