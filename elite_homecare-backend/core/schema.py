from ninja import Schema, Field
from typing import List, Optional


class FCMTokenSchema(Schema):
    """Schema for FCM Token"""
    mobile_id:str = Field(..., min_length=1, description="Mobile Id For Device wise fcm token")
    token: str = Field(..., min_length=1, description="FCM Token for push notifications")


class MessageSchema(Schema):
    member:List[str] = []
    message:str = ""

class SupportSchema(Schema):
    subject:Optional[str] = ""
    description:Optional[str] = ""