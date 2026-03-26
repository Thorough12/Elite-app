from ninja_extra import NinjaExtraAPI
from auth_app.views import router as auth_router
from core.views import router as core_router
from profile_app.views import router as profile_router
from agency.views import router as agency_router
from admin.views import router as admin_router
import logging
from ninja.errors import ValidationError as PydanticValidationError
from core.utils import api_response_with_error, VError
from ninja_jwt.exceptions import InvalidToken
from ninja.errors import AuthenticationError


api_v1 = NinjaExtraAPI(version="1.0", urls_namespace="v1")


api_v1.add_router("/auth", auth_router, tags=["Authentication"])
api_v1.add_router("/core", core_router, tags=["Core"])
api_v1.add_router("/profile", profile_router, tags=["Profile"])
api_v1.add_router("/agency", agency_router, tags=["Agency"])
api_v1.add_router("/admin", admin_router, tags=["Admin"])



@api_v1.exception_handler(PydanticValidationError)
def validation_errors(request, exc: PydanticValidationError):
    error = "Validation failed"

    # Support both Pydantic v1 and v2
    errors = exc.errors if isinstance(exc.errors, list) else exc.errors()

    if errors:
        try:
            err = errors[0]
            loc = err.get("loc", [])
            field = loc[-1] if loc else ""
            msg = err.get("msg", "Invalid input")
            prefix = f"{field}: " if field and field != "__root__" else ""
            error = f"{prefix}{msg}"
            if "determine coordinates" in error:
                error = "Please select a valid job location so we can determine coordinates"
            
            if "input should be a valid number" in error.lower():
                error = f"Please enter valid {field}" if field and field != "__root__" else "Please enter valid number"
            
            # if "value is not a valid email address: The part after the @-sign is not valid. It should have a period." in error:
            #     return api_response_with_error(VError("Enter valid email"))
            if "value is not a valid email address" in error.lower() or "an email address must have an @-sign" in error.lower():
                return api_response_with_error(VError("Please enter valid email"))
        except Exception:
            logging.exception("Error handling validation error")
    return api_response_with_error(
        VError(error, status_code=400)
    )


@api_v1.exception_handler(AuthenticationError)
def custom_auth_failed(request, exc: AuthenticationError):
    return api_response_with_error(
        VError("Unauthorized: Authentication credentials were not provided.", status_code=400)
    )

@api_v1.exception_handler(InvalidToken)
def custom_invalid_token(request, exc: InvalidToken):
    return api_response_with_error(
        VError("UNAUTHORIZED", status_code=401)
    )