from fastapi import APIRouter, File, UploadFile, HTTPException
import boto3, os, uuid
from botocore.exceptions import ClientError
from ..db import db

router = APIRouter(prefix='/api/files', tags=['files'])
S3_BUCKET = os.getenv('S3_BUCKET')
S3_REGION = os.getenv('S3_REGION', 'us-east-1')

s3 = boto3.client('s3', region_name=S3_REGION)

@router.post('/upload')
async def upload_file(file: UploadFile = File(...)):
    if not S3_BUCKET:
        raise HTTPException(500, 'S3 bucket not configured in env')
    key = f"uploads/{uuid.uuid4().hex}_{file.filename}"
    try:
        s3.upload_fileobj(file.file, S3_BUCKET, key)
    except ClientError as e:
        raise HTTPException(500, 'S3 upload failed') from e
    meta = { 'filename': file.filename, 'key': key }
    res = await db.files.insert_one(meta)
    return {'file_id': str(res.inserted_id), 'key': key}
