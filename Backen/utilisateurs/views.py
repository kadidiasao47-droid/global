from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.utils import timezone
from .models import Utilisateur, Eleve, Parent, Professeur
from .serializers import InscriptionSerializer, ConnexionSerializer, UtilisateurSerializer
from administration.models import CodeAcces


class InscriptionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = InscriptionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        # Récupérer le code d'accès
        code = CodeAcces.objects.get(code=data['code_acces'])
        role = code.role
        etablissement = code.etablissement

        # Créer l'utilisateur
        utilisateur = Utilisateur.objects.create_user(
            email=data['email'],
            password=data['mot_de_passe'],
            nom=data['nom'],
            prenom=data['prenom'],
            role=role,
        )

        # Créer le profil selon le rôle
        if role == 'eleve':
            matricule = f"ELV-{utilisateur.id:05d}"
            Eleve.objects.create(
                utilisateur=utilisateur,
                matricule=matricule,
            )
        elif role == 'parent':
            Parent.objects.create(utilisateur=utilisateur)
        elif role == 'professeur':
            matricule = f"PRF-{utilisateur.id:05d}"
            Professeur.objects.create(
                utilisateur=utilisateur,
                matricule=matricule,
                etablissement=etablissement,
            )

        # Marquer le code comme utilisé
        code.est_utilise = True
        code.date_utilisation = timezone.now()
        code.save()

        return Response(
            {
                "message": "Compte créé avec succès. Vous pouvez vous connecter.",
                "role": role,
            },
            status=status.HTTP_201_CREATED
        )


class ConnexionView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ConnexionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        # Vérifier que l'utilisateur existe
        try:
            utilisateur = Utilisateur.objects.get(email=data['email'])
        except Utilisateur.DoesNotExist:
            return Response(
                {"erreur": "Aucun compte associé à cet email."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Vérifier le mot de passe
        user = authenticate(request, email=data['email'], password=data['mot_de_passe'])
        if user is None:
            return Response(
                {"erreur": "Mot de passe incorrect."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Vérifier que le compte est actif
        if not user.est_actif:
            return Response(
                {"erreur": "Votre compte a été désactivé. Contactez votre établissement."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Générer les tokens JWT
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "message": "Connexion réussie.",
                "access_token": str(refresh.access_token),
                "refresh_token": str(refresh),
                "role": user.role,
                "nom": user.nom,
                "prenom": user.prenom,
                "email": user.email,
                "id": user.id,
            },
            status=status.HTTP_200_OK
        )


class DeconnexionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh_token")
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {"message": "Déconnexion réussie."},
                status=status.HTTP_200_OK
            )
        except Exception:
            return Response(
                {"erreur": "Token invalide ou déjà expiré."},
                status=status.HTTP_400_BAD_REQUEST
            )


class MonProfilView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UtilisateurSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)