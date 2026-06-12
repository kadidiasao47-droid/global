from django.urls import path
from .views import InscriptionView, ConnexionView, DeconnexionView, MonProfilView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('inscription/', InscriptionView.as_view(), name='inscription'),
    path('connexion/', ConnexionView.as_view(), name='connexion'),
    path('deconnexion/', DeconnexionView.as_view(), name='deconnexion'),
    path('profil/', MonProfilView.as_view(), name='profil'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]