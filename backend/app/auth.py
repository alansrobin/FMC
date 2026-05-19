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
from google.oauth2 import id_token
from google.auth.transport import requests

router = APIRouter(tags=["auth"])

# --- CONFIGURATION ---
pwd = CryptContext(
    schemes=["bcrypt"],
    bcrypt__rounds=12,
    deprecated="auto"
)
SECRET = os.getenv('JWT_SECRET', 'change_me_in_prod')
ALGO = 'HS256'
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")

# --- MODELS ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None
    family_id: Optional[str] = None

class GoogleLoginRequest(BaseModel):
    id_token: str

class ForgotPasswordRequest(BaseModel):
    username_or_email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

# --- UTILS ---
def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not plain_password or not hashed_password:
        return False
    # bcrypt hard limit
    plain_password = plain_password[:72]
    return pwd.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    # bcrypt hard limit
    return pwd.hash(password[:72])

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

# --- ROUTES ---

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
    # DEBUG: Show which DB and collection is being used
    print("=" * 60)
    print("REGISTERING USER IN DB:", db.name)
    print("COLLECTION:", db.users.name)
    from .db import MONGODB_URI
    if MONGODB_URI:
        try:
            print("MONGO URI DB PART:", MONGODB_URI.split("/")[-1].split("?")[0])
        except Exception:
            pass
    print("=" * 60)
    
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
    
    new_user = await db.users.insert_one(user_dict)
    return {"_id": str(new_user.inserted_id)}

@router.get('/me', response_model=User)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.post('/google', response_model=Token)
async def google_login(login_data: GoogleLoginRequest):
    try:
        # Verify the token
        idinfo = id_token.verify_oauth2_token(login_data.id_token, requests.Request(), GOOGLE_CLIENT_ID)

        # Get user info
        email = idinfo['email']
        name = idinfo.get('name', '')
        
        # Check if user exists
        user = await db.users.find_one({"username": email})
        
        if not user:
            # Create new user for Google login
            new_user = {
                "username": email,
                "password_hash": get_password_hash(os.urandom(16).hex()), # Random password
                "role": "family",
                "full_name": name,
                "auth_provider": "google",
                "is_approved": False  # <--- FIXED: Set explicit False for new Google users
            }
            res = await db.users.insert_one(new_user)
            user = await db.users.find_one({"_id": res.inserted_id})
        
        # --- FIXED: Security check for Google Login ---
        if not user.get('is_approved', False):
            print(f"Google login attempt blocked: {email} (not approved)")
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Account pending approval')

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

@router.post('/forgot-password')
async def forgot_password(request: ForgotPasswordRequest):
    """
    Generate password reset token and send it via email.
    """
    from .email_utils import send_password_reset_email
    
    # Find user by username or email
    user = await db.users.find_one({
        "$or": [
            {"username": request.username_or_email},
            {"email": request.username_or_email}
        ]
    })
    
    # Always return success message (don't reveal if user exists)
    if not user:
        return {"message": "If a matching account exists, a password reset email has been sent."}
    
    # Check if user has an email address
    user_email = user.get('email')
    # If they logged in via Google, username IS the email
    if not user_email and '@' in user.get('username', ''):
         user_email = user['username']

    if not user_email:
        # If no email, return generic message but don't reveal this
        return {"message": "If a matching account exists, a password reset email has been sent."}
    
    # Generate secure random token
    import secrets
    reset_token = secrets.token_urlsafe(32)
    
    # Set token expiration (1 hour from now)
    expires_at = datetime.utcnow() + timedelta(hours=1)
    
    # Update user with reset token
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "reset_token": reset_token,
            "reset_token_expires": expires_at
        }}
    )
    
    # Send reset token via email
    email_sent = send_password_reset_email(
        to_email=user_email,
        reset_token=reset_token,
        username=user.get('username', 'User')
    )
    
    if not email_sent:
        # Email failed but don't reveal this to prevent user enumeration
        print(f"Failed to send reset email to {user_email}")
    
    # Return generic success message
    return {
        "message": "If a matching account exists, a password reset email has been sent. Please check your inbox.",
        "note": "The reset token will be valid for 1 hour."
    }

@router.post('/reset-password')
async def reset_password(request: ResetPasswordRequest):
    """
    Reset password using a valid reset token.
    """
    # Find user with this reset token
    user = await db.users.find_one({"reset_token": request.token})
    
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    
    # Check if token is expired
    if not user.get("reset_token_expires") or user["reset_token_expires"] < datetime.utcnow():
        # Clear expired token
        await db.users.update_one(
            {"_id": user["_id"]},
            {"$set": {"reset_token": None, "reset_token_expires": None}}
        )
        raise HTTPException(status_code=400, detail="Reset token has expired")
    
    # Hash the new password
    new_password_hash = get_password_hash(request.new_password)
    
    # Update password and clear reset token
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "password_hash": new_password_hash,
            "reset_token": None,
            "reset_token_expires": None
        }}
    )
    
    return {"message": "Password has been reset successfully. You can now login with your new password."}
