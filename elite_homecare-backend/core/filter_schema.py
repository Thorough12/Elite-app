from ninja import FilterSchema, Field
from typing import Optional



class NotificationFilterSchema(FilterSchema):
    is_read:Optional[bool] = None