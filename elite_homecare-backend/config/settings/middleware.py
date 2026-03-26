from django.utils import translation
from ninja_jwt.tokens import AccessToken
from core.models import User

class UserLanguageMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):

        lang = "en"

        try:

            if hasattr(request, "user") and getattr(request.user, "is_authenticated", False):
                lang = getattr(request.user, "language", "en") or "en"


            elif "Authorization" in request.headers:
                auth_header = request.headers.get("Authorization", "")
                if auth_header.startswith("Bearer "):
                    token = auth_header.split("Bearer ")[1]
                    token_detail = AccessToken(token)
                    user_id = token_detail.payload.get("user_id")
                    user = User.objects.filter(id=user_id).first()
                    if user and user.language:
                        lang = user.language
                        
            # Case 3: No auth, check request headers for language (Accept-Language or X-Language)
            if not lang or lang == "en":  # fallback only if not already set
                header_lang = (
                    request.headers.get("X-Language") 
                    or request.headers.get("Accept-Language")
                )
                if header_lang:
                    # Extract first language code (e.g., "fr,en;q=0.9" -> "fr")
                    lang = header_lang.split(",")[0].strip().lower()

        except Exception as e:
            print("Language middleware error:", e)

        # print("Custom Middleware Running.....................", lang)
        # Activate user language
        translation.activate(lang)
        request.LANGUAGE_CODE = lang

        response = self.get_response(request)

        # Deactivate after response to avoid leaking
        translation.deactivate()

        return response
