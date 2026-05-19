from motor.motor_asyncio import AsyncIOMotorClient
import certifi
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGODB_URI = os.getenv("MONGO_URI")

# CRITICAL: Only allow MongoDB Atlas connections (NO localhost)
if not MONGODB_URI:
    raise ValueError(
        "MONGO_URI environment variable is not set! "
        "Please set it in your .env file with a MongoDB Atlas connection string."
    )

# Validate that this is a MongoDB Atlas URI (not localhost)
if "localhost" in MONGODB_URI or "127.0.0.1" in MONGODB_URI:
    raise ValueError(
        "Localhost MongoDB connections are not allowed! "
        "MONGO_URI must point to MongoDB Atlas (mongodb+srv://...)."
    )

# Validate MongoDB Atlas format
if not ("mongodb+srv://" in MONGODB_URI or "mongodb.net" in MONGODB_URI):
    raise ValueError(
        "Invalid MONGO_URI! Must be a MongoDB Atlas connection string "
        "(should contain 'mongodb+srv://' or 'mongodb.net')."
    )

# Connect to MongoDB Atlas with SSL/TLS
client = AsyncIOMotorClient(MONGODB_URI, tlsCAFile=certifi.where(), tlsAllowInvalidCertificates=True)

# Use 'church' database (hardcoded to prevent confusion)
db = client["church"]
