from motor.motor_asyncio import AsyncIOMotorClient
import certifi
import os

MONGODB_URI = os.getenv("MONGODB_URI")

client = AsyncIOMotorClient(MONGODB_URI, tlsCAFile=certifi.where())  
db = client["church-app"]
