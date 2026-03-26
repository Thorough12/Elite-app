
from django.http import JsonResponse
from ninja.errors import ValidationError as PydanticValidationError
import logging
from django.http import JsonResponse
from ninja.errors import ValidationError as PydanticValidationError
from core.utils import api_response_with_error, VError
from django.http import JsonResponse, Http404
from django.core.exceptions import (
    ValidationError as DjangoValidationError,
    ObjectDoesNotExist, PermissionDenied,
    SuspiciousOperation, BadRequest
)
from django.utils.datastructures import MultiValueDictKeyError
from django.db import DatabaseError, IntegrityError
from json.decoder import JSONDecodeError

logger = logging.getLogger(__name__)

def error_handling(api_v1):
    @api_v1.exception_handler((PydanticValidationError, DjangoValidationError))
    def validation_errors(request, exc: PydanticValidationError):
        error = "Validation failed"
        if exc.errors:
            try:
                loc = exc.errors[0]["loc"][-1]
                msg = exc.errors[0]["msg"]
                if loc == "__root__":
                    loc = ""
                else:
                    loc = f"{loc}: "
                error = f"{loc} {msg}"
            except Exception:
                logging.exception("Error handling validation error")
        return api_response_with_error(
            VError("Validation error", f"{loc}is required" , status_code=422)
        )


    # Helper for response format
    def error_response(message, data=None, status=400):
        return JsonResponse({
            "status": "fail",
            "message": message,
            "data": data or {}
        }, status=status)


    # 2. Not found
    @api_v1.exception_handler((Http404, ObjectDoesNotExist))
    def handle_not_found(request, exc):
        return error_response("Resource not found", status=404)

    # 3. Permission error
    @api_v1.exception_handler(PermissionDenied)
    def handle_permission_denied(request, exc):
        return error_response("Permission denied", status=403)

    # 4. Suspicious request, bad body, or malformed data
    @api_v1.exception_handler((SuspiciousOperation, BadRequest, JSONDecodeError, MultiValueDictKeyError))
    def handle_bad_request(request, exc):
        msg = "Invalid request"
        if isinstance(exc, JSONDecodeError):
            msg = "Malformed JSON: body must be valid JSON"
        elif isinstance(exc, MultiValueDictKeyError):
            msg = f"Missing parameter: {str(exc)}"
        return error_response(msg, {"detail": str(exc)}, status=400)

    # 5. Type errors / conversion errors
    @api_v1.exception_handler((TypeError, ValueError))
    def handle_type_errors(request, exc):
        return error_response("Invalid input type or value", {"detail": str(exc)}, status=400)

    # 6. DB issues
    @api_v1.exception_handler((DatabaseError, IntegrityError))
    def handle_db_error(request, exc):
        logger.error(f"Database error: {str(exc)}")
        
        # Check if this is a unique constraint violation
        error_message = str(exc)
        data = {"detail": str(exc)}
        
        # Handle common integrity errors with user-friendly messages
        if "UNIQUE constraint failed" in error_message:
            if "email" in error_message.lower():
                return error_response("Email address already exists", status=400)
            elif "username" in error_message.lower():
                return error_response("Username already exists", status=400)
            elif "phone" in error_message.lower() or "mobile" in error_message.lower():
                return error_response("Phone number already exists", status=400)
            else:
                return error_response("This record already exists", status=400)
        
        # Handle foreign key constraint violations
        if "FOREIGN KEY constraint failed" in error_message:
            return error_response("Referenced record does not exist", status=400)
        
        # Default fallback for other database errors
        return error_response("Internal database error", data, status=500)

    # 7. Catch-all fallback
    @api_v1.exception_handler(Exception)
    def handle_unhandled_exception(request, exc):
        logger.exception("Unhandled exception occurred:")
        return error_response("An unexpected error occurred", {"detail": str(exc)}, status=500)
