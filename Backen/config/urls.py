from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('utilisateurs.urls')),
    path('api/epreuves/', include('epreuves.urls')),
    path('api/suivi/', include('suivi.urls')),
    path('api/administration/', include('administration.urls')),
]

# Servir les fichiers media en développement
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)