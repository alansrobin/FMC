from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
from .db import db
from .models import User
import os
from pydantic import BaseModel
from bson import ObjectId
from typing import Optional

router = APIRouter(prefix="/api/auth", tags=["auth"])
pwd = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
SECRET = os.getenv('JWT_SECRET', 'change_me_in_prod')
ALGO = 'HS256'
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None
    family_id: Optional[str] = None

def verify_password(plain, hashed):
    return pwd.verify(plain, hashed)

def get_password_hash(password):
    return pwd.hash(password)

async def authenticate_user(username: str, password: str):
    user_doc = await db.users.find_one({"$or": [{"username": username}, {"email": username}]})
    if not user_doc:
        return None
    if not verify_password(password, user_doc.get('password_hash')):
        return None
    return user_doc

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET, algorithms=[ALGO])
        username: str = payload.get("sub")
        role: str = payload.get("role")
        family_id: str = payload.get("family_id")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username, role=role, family_id=family_id)
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"username": token_data.username})
    if user is None:
        raise credentials_exception
    return user

@router.post('/login', response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    print(f"Login attempt for: {form_data.username}")
    user = await authenticate_user(form_data.username, form_data.password)
    if not user:
        print("Authentication failed")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Incorrect username or password')
    
    if not user.get('is_approved', False):
        print("User not approved")
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Account pending approval')

    print("Authentication successful")
    
    # Create access token
    access_token_expires = timedelta(hours=12)
    expire = datetime.utcnow() + access_token_expires
    to_encode = {
        "sub": user['username'], 
        "role": user.get('role'),
        "family_id": user.get('family_id'),
        "exp": expire
    }
    token = jwt.encode(to_encode, SECRET, algorithm=ALGO)
    return {"access_token": token, "token_type": "bearer"}

@router.post('/register')
async def register(user: User):
    # Check if user exists
    existing = await db.users.find_one({"username": user.username})
    if existing:
        raise HTTPException(400, "Username already exists")
    
    if user.email:
        existing_email = await db.users.find_one({"email": user.email})
        if existing_email:
            raise HTTPException(400, "Email already registered")
    
    user_dict = user.model_dump(by_alias=True, exclude={"id"})
    # Treat input 'password_hash' as plain password for registration
    user_dict['password_hash'] = get_password_hash(user.password_hash) 
    
    # Force is_approved to False for new registrations
    user_dict['is_approved'] = False
    
    # If role is not provided or is admin-like, force it to 'family' or store as requested_role
    # For simplicity, we trust the frontend to send 'requested_role' in the extra fields if needed,
    # but here we enforce basic safety.
    # Actually, the model has `requested_role`.
    # We will set the actual `role` to 'guest' or 'family' (unapproved) initially.
    # But to keep it simple with existing logic:
    # We keep the role as is, but `is_approved=False` prevents login.
    
    new_user = await db.users.insert_one(user_dict)
    return {"_id": str(new_user.inserted_id)}

@router.get('/me', response_model=User)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

from google.oauth2 import id_token
from google.auth.transport import requests

GOOGLE_CLIENT_ID = "419845166512-f2gvql0lv0r3rpm1l4ma0n0rtq05ii3m.apps.googleusercontent.com"

class GoogleLogin(BaseModel):
    token: str

@router.post('/google', response_model=Token)
async def google_login(login_data: GoogleLogin):
    try:
        # Verify the token
        idinfo = id_token.verify_oauth2_token(login_data.token, requests.Request(), GOOGLE_CLIENT_ID)

        # Get user info
        email = idinfo['email']
        name = idinfo.get('name', '')
        
        # Check if user exists
        user = await db.users.find_one({"username": email})
        
        if not user:
            # Create new user for Google login
            # Default role is 'family' for new signups, can be changed by admin
            new_user = {
                "username": email,
                "password_hash": get_password_hash(os.urandom(16).hex()), # Random password
                "role": "family",
                "full_name": name,
                "auth_provider": "google"
            }
            res = await db.users.insert_one(new_user)
            user = await db.users.find_one({"_id": res.inserted_id})
            
        # Create access token
        access_token_expires = timedelta(hours=12)
        expire = datetime.utcnow() + access_token_expires
        to_encode = {
            "sub": user['username'], 
            "role": user.get('role'),
            "family_id": user.get('family_id'),
            "exp": expire
        }
        token = jwt.encode(to_encode, SECRET, algorithm=ALGO)
        return {"access_token": token, "token_type": "bearer"}

    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Google token")
