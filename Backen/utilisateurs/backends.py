from django.contrib.auth.backends import ModelBackend

from .models import Utilisateur


class EmailBackend(ModelBackend):
    def authenticate(self, request, username=None, password=None, email=None, **kwargs):
        if email is None:
            email = username
        if email is None or password is None:
            return None

        try:
            user = Utilisateur.objects.get(email=email)
        except Utilisateur.DoesNotExist:
            return None

        if user.check_password(password) and self.user_can_authenticate(user) and user.est_actif:
            return user
        return None
