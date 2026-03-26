from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from core.api_urls import api_v1
from core import views

urlpatterns = (
    [
        path("admin/", admin.site.urls),
        path("ckeditor5/", include("django_ckeditor_5.urls")),
        # path("__reload__/", include("django_browser_reload.urls")),
        path("api/v1/", api_v1.urls),
        path("", views.index, name="home"),
        path("privacy-policy/", views.privacy_policy_live, name="privacy_policy"),
        path("term-conditions/", views.term_conditions_live, name="term_conditions"),
        path("support/", views.support, name="support"),
    ]
)


# Wrap patterns with i18n (adds /en/, /es/, etc. as prefix)
# urlpatterns = i18n_patterns(
#     *urlpatterns,
#     prefix_default_language=False  # Optional: hide `/en/` for default language
# )

urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
# urlpatterns += debug_toolbar_urls()