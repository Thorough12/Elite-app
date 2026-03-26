from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from .models import (
    User
)
import string
import random


# Signal to auto-generate the employee_id
@receiver(pre_save, sender=User)
def generate_employee_id(sender, instance, **kwargs):
    if not instance.employee_id:  # Only generate if not already set
        instance.employee_id = generate_unique_employee_id()


def generate_unique_employee_id():
    # Generate a random alphanumeric string (for example: EMP12345)
    return f"EMP{''.join(random.choices(string.digits, k=5))}"


