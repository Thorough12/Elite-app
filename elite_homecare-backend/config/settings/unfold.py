from django.templatetags.static import static
from django.urls import reverse_lazy
from django.utils.translation import gettext_lazy as _

UNFOLD = {
    "SITE_TITLE": "Elite",
    "SITE_HEADER": "Elite Home Care",
    "SHOW_LANGUAGES": False,
    "DASHBOARD_CALLBACK": "admin.views.dashboard_callback",
    "SITE_URL": "https://admin.eliteinhome.com/auth/login",
    # "SITE_ICON": {
    #     "light": lambda request: static("icon-light.svg"),  # light mode
    #     "dark": lambda request: static("icon-dark.svg"),  # dark mode
    # },
    # "SITE_LOGO": {
    #     "light": lambda request: static("logo-light.svg"),  # light mode
    #     "dark": lambda request: static("logo-dark.svg"),  # dark mode
    # },
    "SITE_SYMBOL": "e_mobiledata",  # symbol from icon set
    "SITE_FAVICONS": [
        {
            "rel": "icon",
            "sizes": "32x32",
            "type": "image/svg+xml",
            "href": lambda request: static("favicon.svg"),
        },
    ],
    "STYLES": [
        lambda request: static("css/custom.css"),
    ],
    "THEME": {
        "dark_mode": False,
    },
    # Supported icon set: https://fonts.google.com/icons
    "SIDEBAR": {
        "show_search": False,
        "show_all_applications": False,
        "navigation": [
            {
                "separator": True,
                "collapsible": False,
                "items": [
                    {
                        "title": _("Dashboard"),
                        "icon": "dashboard",
                        "link": reverse_lazy("admin:index"),
                    },
                ],
            },
            {
                "separator": True,
                "collapsible": False,
                "items": [
                    {
                        "title": _("User"),
                        "icon": "account_circle",
                        "link": "/admin/core/user",
                    },
                ],
            },
            {
                "separator": True,
                "collapsible": False,
                "items": [
                    {
                        "title": _("Clients"),
                        "icon": "face_6",
                        "link": "/admin/core/clientprofile",
                    },
                ],
            },
            {
                "separator": True,
                "collapsible": False,
                "items": [
                    {
                        "title": _("Office Staff"),
                        "icon": "face_6",
                        "link": "/admin/core/officeprofile",
                    },
                ],
            },
            {
                "separator": True,
                "collapsible": False,
                "items": [
                    {
                        "title": _("Service"),
                        "icon": "category",
                        "link": "/admin/core/service",
                    },
                ],
            },
            {
                "separator": True,
                "collapsible": False,
                "items": [
                    {
                        "title": _("Course Category"),
                        "icon": "menu_book",
                        "link": "/admin/agency/coursecategory",
                    },
                ],
            },
            {
                "title": _("CMS"),
                "separator": True,
                "collapsible": True,
                "items": [
                    {
                        "title": _("Privacy Policy"),
                        "icon": "policy",
                        "link": "/admin/core/privacypolicy/",
                    },
                    {
                        "title": _("Terms & Conditions"),
                        "icon": "conditions",
                        "link": "/admin/core/termsandconditions/",
                    },
                    {
                        "title": _("Support"),
                        "icon": "support",
                        "link": "/admin/core/support/",
                    },
                ],
            },
            # {
            #     "separator": True,
            #     "collapsible": False,
            #     "items": [
            #         {
            #             "title": _("Audit Log"),
            #             "icon": "timeline",
            #             "link": "/admin/easyaudit/crudevent/",
            #         }
            #     ],
            # },
        ],
    },
    "TABS": [
        {
            "models": [
                "easyaudit.loginevent",
                "easyaudit.requestevent",
                "easyaudit.crudevent",
            ],
            "items": [
                {
                    "title": _("Crud Events"),
                    "link": "/admin/easyaudit/crudevent/",
                },
                {
                    "title": _("Login Events"),
                    "link": "/admin/easyaudit/loginevent/",
                },
                {
                    "title": _("Request Events"),
                    "link": "/admin/easyaudit/requestevent/",
                },
            ],
        },
    ],
}
