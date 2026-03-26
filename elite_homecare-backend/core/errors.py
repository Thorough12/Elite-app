from django.http import Http404
from django.core.exceptions import (
    ObjectDoesNotExist, PermissionDenied,
    ValidationError as DjangoValidationError,
    SuspiciousOperation, BadRequest
)
from django.db import DatabaseError, IntegrityError
from pydantic import ValidationError as PydanticValidationError
from ninja.errors import ValidationError as NinjaValidationError
from django.utils.translation import gettext as _
import logging
from core.utils import VError, make_msg_from_pydantic, api_response_with_error
from json.decoder import JSONDecodeError
from functools import wraps
from ninja_jwt.exceptions import TokenError
from django.core.exceptions import FieldError

logger = logging.getLogger(__name__)

def handle_errors(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        try:
            return view_func(request, *args, **kwargs)

        except VError as e:
            logger.error(f"Error Happen Due To Data Validation: {str(e)}")
            return api_response_with_error(e)

        except Http404 as e:
            logger.error(f"Error Happen Due To HTTP Request: {str(e)}")
            return api_response_with_error(VError(_("Not Found"), {"detail": [str(e)]}, status_code=404))

        except ObjectDoesNotExist as e:
            logger.error(f"Error Happen Due To Object Not Found: {str(e)}")
            return api_response_with_error(VError(_("Object does not exist"), {"detail": [str(e)]}, status_code=404))

        except PermissionDenied as e:
            logger.error(f"Error Happen Due To Permission Not Given: {str(e)}")
            return api_response_with_error(VError(_("Permission denied"), {"detail": [str(e)]}, status_code=403))
        except TokenError as e:
            logger.error(f"Error Happen Due To Token Error: {str(e)}")
            return api_response_with_error(VError(_(str(e)), status_code=401))
        except DjangoValidationError as e:
            if hasattr(e, 'message_dict'):
                errors = e.message_dict
            elif hasattr(e, 'messages'):
                errors = {"detail": e.messages}
            else:
                errors = {"detail": [str(e)]}
            logger.error(f"Error Happen Due To Data Validation From DjangoValidationError: {str(e)}")
            return api_response_with_error(VError(_(str(e)), errors, status_code=400))

        except (PydanticValidationError, NinjaValidationError) as e:
            logger.error(f"Error Happen Due To Data Validation From Pydantic: {str(e)}")
            return api_response_with_error(VError(_("Validation error"), make_msg_from_pydantic(e), status_code=400))

        except SuspiciousOperation as e:
            logger.error(f"Error Happen Due To SuspiciousOperation Happens: {str(e)}")
            return api_response_with_error(VError(_("Suspicious request"), {"detail": [str(e)]}, status_code=400))

        except BadRequest as e:
            logger.error(f"Error Happen Due To BadRequest: {str(e)}")
            return api_response_with_error(VError(_("Bad request"), {"detail": [str(e)]}, status_code=400))
        
        except UnboundLocalError as e:
            logger.error(f"Error Happen Due To Local Varibale access: {str(e)}")
            return api_response_with_error(VError(_(str(e)), {"detail": [str(e)]}, status_code=400))
        
        except FieldError as e:
            logger.error(f"Error Happen Due To Field not matched with model's field: {str(e)}")
            return api_response_with_error(VError(_(str(e)), {"detail": [str(e)]}, status_code=400))
        
        except ValueError as e:
            logger.error(f"Error Happen Due To value error: {str(e)}")
            return api_response_with_error(VError(_(str(e)), {"detail": [str(e)]}, status_code=400))

        except IntegrityError as e:
            error_message = str(e)
            logger.error(f"Error Happen Due To Duplicate Value Pass: {error_message}")
            
            # Provide user-friendly messages for common integrity errors
            if "duplicate key value" in error_message:
                if "email" in error_message.lower():
                    return api_response_with_error(VError(_("Email address already exists"), {"field": "email"}, status_code=400))
                elif "username" in error_message.lower():
                    return api_response_with_error(VError(_("Username already exists"), {"field": "username"}, status_code=400))
                elif "social_security_no" in error_message.lower():
                    return api_response_with_error(VError(_("social_security_number already exists"), {"field": "social_security_no"}, status_code=400))
                elif "phone" in error_message.lower() or "mobile" in error_message.lower():
                    return api_response_with_error(VError(_("Phone number already exists"), {"field": "phone"}, status_code=400))
                else:
                    return api_response_with_error(VError(_("This record already exists"), {"detail": _("A record with this information already exists in the system.")}, status_code=400))
            elif "FOREIGN KEY constraint failed" in error_message or "foreign key constraint" in error_message.lower():
                return api_response_with_error(VError(_("Referenced record does not exist"), {"detail": _("The referenced record does not exist or has been deleted.")}, status_code=400))
            else:
                return api_response_with_error(VError(_("Data integrity error"), {"detail": [str(e)]}, status_code=400))
        except DatabaseError as e:
            return api_response_with_error(VError(_("Database error"), {"detail": [str(e)]}, status_code=500))
        
        except JSONDecodeError as e:
            logger.error(f"Error Happen Due To Json Data Is Not Given: {str(e)}")
            return api_response_with_error(VError("Invalid JSON", {"detail": ["The request body is not valid JSON."]}, status_code=400))            
        except Exception as e:
            logger.exception("Unhandled exception:")
            return api_response_with_error(VError("Something went wrong", {"detail": [str(e)]}, status_code=500))

    return wrapper
