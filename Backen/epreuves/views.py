from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import Matiere, ProfesseurMatiere, Epreuve, Corrige, Appreciation
from .serializers import (
    MatiereSerializer,
    ProfesseurMatiereSerializer,
    EpreuveSerializer,
    EpreuveSoumissionSerializer,
    CorrigeSerializer,
    AppreciationSerializer,
)
from utilisateurs.models import Professeur, Administrateur
from suivi.models import Notification
from django.http import FileResponse
import os


def est_professeur(user):
    return user.role == 'professeur'

def est_administrateur(user):
    return user.role == 'admin'

def est_eleve(user):
    return user.role == 'eleve'


# ─── Matières ──────────────────────────────────────────────────────

class MatiereListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if est_administrateur(request.user):
            admin_profil = request.user.profil_admin
            matieres = Matiere.objects.filter(
                classe__etablissement=admin_profil.etablissement
            )
        elif est_professeur(request.user):
            prof_profil = request.user.profil_professeur
            matieres = Matiere.objects.filter(
                classe__etablissement=prof_profil.etablissement
            )
        elif est_eleve(request.user):
            eleve_profil = request.user.profil_eleve
            matieres = Matiere.objects.filter(classe=eleve_profil.classe)
        else:
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = MatiereSerializer(matieres, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Seul l'administrateur peut créer une matière."},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = MatiereSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Matière créée avec succès.", "matiere": serializer.data},
            status=status.HTTP_201_CREATED
        )


# ─── Professeur-Matière ────────────────────────────────────────────

class ProfesseurMatiereView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        liaisons = ProfesseurMatiere.objects.filter(
            professeur__etablissement=admin_profil.etablissement
        )
        serializer = ProfesseurMatiereSerializer(liaisons, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Seul l'administrateur peut assigner une matière à un professeur."},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = ProfesseurMatiereSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Matière assignée au professeur avec succès."},
            status=status.HTTP_201_CREATED
        )


# ─── Epreuves ──────────────────────────────────────────────────────

class EpreuveListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Récupérer les épreuves validées uniquement
        epreuves = Epreuve.objects.filter(statut='validee')

        # Filtres optionnels
        matiere_id = request.query_params.get('matiere')
        classe_id = request.query_params.get('classe')
        type_epreuve = request.query_params.get('type')
        annee = request.query_params.get('annee')
        professeur_id = request.query_params.get('professeur')

        if matiere_id:
            epreuves = epreuves.filter(matiere_id=matiere_id)
        if classe_id:
            epreuves = epreuves.filter(classe_id=classe_id)
        if type_epreuve:
            epreuves = epreuves.filter(type=type_epreuve)
        if annee:
            epreuves = epreuves.filter(annee=annee)
        if professeur_id:
            epreuves = epreuves.filter(professeur_id=professeur_id)

        serializer = EpreuveSerializer(epreuves, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class EpreuveDepotView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not est_professeur(request.user):
            return Response(
                {"erreur": "Seul un professeur peut déposer une épreuve."},
                status=status.HTTP_403_FORBIDDEN
            )

        prof_profil = request.user.profil_professeur
        serializer = EpreuveSoumissionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        # Vérifier que le professeur enseigne cette matière
        if not ProfesseurMatiere.objects.filter(
            professeur=prof_profil,
            matiere=data['matiere']
        ).exists():
            return Response(
                {"erreur": "Vous n'enseignez pas cette matière."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Créer l'épreuve
        epreuve = Epreuve.objects.create(
            titre=data['titre'],
            type=data['type'],
            annee=data['annee'],
            fichier_pdf=data['fichier_pdf'],
            matiere=data['matiere'],
            classe=data['classe'],
            professeur=prof_profil,
            etablissement=prof_profil.etablissement,
            statut='en_attente',
        )

        # Notifier l'administrateur
        try:
            admin = Administrateur.objects.get(
                etablissement=prof_profil.etablissement
            )
            Notification.objects.create(
                titre="Nouvelle épreuve à valider",
                message=f"{request.user.prenom} {request.user.nom} a déposé une épreuve : {epreuve.titre}",
                utilisateur=admin.utilisateur,
            )
        except Administrateur.DoesNotExist:
            pass

        return Response(
            {
                "message": "Épreuve déposée avec succès. En attente de validation.",
                "epreuve_id": epreuve.id,
            },
            status=status.HTTP_201_CREATED
        )


class EpreuveDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return Epreuve.objects.get(pk=pk)
        except Epreuve.DoesNotExist:
            return None

    def get(self, request, pk):
        epreuve = self.get_object(pk)
        if not epreuve:
            return Response(
                {"erreur": "Épreuve introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        # Seules les épreuves validées sont visibles par les élèves
        if est_eleve(request.user) and epreuve.statut != 'validee':
            return Response(
                {"erreur": "Cette épreuve n'est pas disponible."},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = EpreuveSerializer(epreuve)
        return Response(serializer.data, status=status.HTTP_200_OK)


class EpreuveValidationView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Seul l'administrateur peut valider une épreuve."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            epreuve = Epreuve.objects.get(pk=pk, statut='en_attente')
        except Epreuve.DoesNotExist:
            return Response(
                {"erreur": "Épreuve introuvable ou déjà traitée."},
                status=status.HTTP_404_NOT_FOUND
            )

        admin_profil = request.user.profil_admin
        if epreuve.etablissement != admin_profil.etablissement:
            return Response(
                {"erreur": "Cette épreuve n'appartient pas à votre établissement."},
                status=status.HTTP_403_FORBIDDEN
            )

        action = request.data.get('action')
        motif = request.data.get('motif', '')

        if action == 'valider':
            epreuve.statut = 'validee'
            epreuve.date_validation = timezone.now()
            epreuve.valide_par = admin_profil
            epreuve.save()

            # Notifier le professeur
            if epreuve.professeur:
                Notification.objects.create(
                    titre="Épreuve validée",
                    message=f"Votre épreuve '{epreuve.titre}' a été validée et publiée.",
                    utilisateur=epreuve.professeur.utilisateur,
                )

            return Response(
                {"message": "Épreuve validée et publiée avec succès."},
                status=status.HTTP_200_OK
            )

        elif action == 'rejeter':
            epreuve.statut = 'rejetee'
            epreuve.save()

            # Notifier le professeur
            if epreuve.professeur:
                Notification.objects.create(
                    titre="Épreuve rejetée",
                    message=f"Votre épreuve '{epreuve.titre}' a été rejetée. Motif : {motif}",
                    utilisateur=epreuve.professeur.utilisateur,
                )

            return Response(
                {"message": "Épreuve rejetée."},
                status=status.HTTP_200_OK
            )

        return Response(
            {"erreur": "Action invalide. Utilisez 'valider' ou 'rejeter'."},
            status=status.HTTP_400_BAD_REQUEST
        )


class EpreuveEnAttenteView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        epreuves = Epreuve.objects.filter(
            statut='en_attente',
            etablissement=admin_profil.etablissement
        )
        serializer = EpreuveSerializer(epreuves, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class EpreuveNationaleView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Seul le super administrateur peut publier une épreuve nationale
        if request.user.role != 'superadmin':
            return Response(
                {"erreur": "Seul le super administrateur peut publier une épreuve nationale."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = EpreuveSoumissionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        epreuve = Epreuve.objects.create(
            titre=data['titre'],
            type='examen_national',
            annee=data['annee'],
            fichier_pdf=data['fichier_pdf'],
            matiere=data['matiere'],
            classe=data['classe'],
            etablissement=data['classe'].etablissement,
            statut='validee',
            est_nationale=True,
            date_validation=timezone.now(),
        )

        return Response(
            {
                "message": "Épreuve nationale publiée avec succès.",
                "epreuve_id": epreuve.id,
            },
            status=status.HTTP_201_CREATED
        )


class EpreuveNationaleListView(APIView):
    # Accessible sans authentification — visiteurs inclus
    permission_classes = []

    def get(self, request):
        epreuves = Epreuve.objects.filter(
            est_nationale=True,
            statut='validee'
        )
        serializer = EpreuveSerializer(epreuves, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

# ─── Corrigés ──────────────────────────────────────────────────────

class CorrigeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, epreuve_id):
        if not est_professeur(request.user):
            return Response(
                {"erreur": "Seul un professeur peut déposer un corrigé."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            epreuve = Epreuve.objects.get(pk=epreuve_id, statut='validee')
        except Epreuve.DoesNotExist:
            return Response(
                {"erreur": "Épreuve introuvable ou non validée."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Vérifier qu'un corrigé n'existe pas déjà
        if Corrige.objects.filter(epreuve=epreuve).exists():
            return Response(
                {"erreur": "Un corrigé existe déjà pour cette épreuve."},
                status=status.HTTP_400_BAD_REQUEST
            )

        prof_profil = request.user.profil_professeur
        fichier_pdf = request.FILES.get('fichier_pdf')
        if not fichier_pdf:
            return Response(
                {"erreur": "Le fichier PDF est obligatoire."},
                status=status.HTTP_400_BAD_REQUEST
            )

        corrige = Corrige.objects.create(
            fichier_pdf=fichier_pdf,
            epreuve=epreuve,
            professeur=prof_profil,
        )

        serializer = CorrigeSerializer(corrige)
        return Response(
            {"message": "Corrigé déposé avec succès.", "corrige": serializer.data},
            status=status.HTTP_201_CREATED
        )

    def get(self, request, epreuve_id):
        try:
            epreuve = Epreuve.objects.get(pk=epreuve_id, statut='validee')
            corrige = epreuve.corrige
        except Epreuve.DoesNotExist:
            return Response(
                {"erreur": "Épreuve introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        except Corrige.DoesNotExist:
            return Response(
                {"erreur": "Aucun corrigé disponible pour cette épreuve."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = CorrigeSerializer(corrige)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─── Appréciations ─────────────────────────────────────────────────

class AppreciationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, epreuve_id):
        if not est_professeur(request.user):
            return Response(
                {"erreur": "Seul un professeur peut apprécier une épreuve."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            epreuve = Epreuve.objects.get(pk=epreuve_id, statut='validee')
        except Epreuve.DoesNotExist:
            return Response(
                {"erreur": "Épreuve introuvable ou non validée."},
                status=status.HTTP_404_NOT_FOUND
            )

        prof_profil = request.user.profil_professeur

        # Vérifier que le professeur n'apprécie pas sa propre épreuve
        if epreuve.professeur == prof_profil:
            return Response(
                {"erreur": "Vous ne pouvez pas apprécier votre propre épreuve."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Vérifier même matière et même établissement
        if not ProfesseurMatiere.objects.filter(
            professeur=prof_profil,
            matiere=epreuve.matiere
        ).exists():
            return Response(
                {"erreur": "Vous n'enseignez pas la même matière que l'auteur de cette épreuve."},
                status=status.HTTP_403_FORBIDDEN
            )

        if epreuve.etablissement != prof_profil.etablissement:
            return Response(
                {"erreur": "Vous n'appartenez pas au même établissement que l'auteur."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Vérifier qu'il n'a pas déjà apprécié
        if Appreciation.objects.filter(
            epreuve=epreuve,
            appreciateur=prof_profil
        ).exists():
            return Response(
                {"erreur": "Vous avez déjà apprécié cette épreuve."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = AppreciationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        appreciation = serializer.save(
            epreuve=epreuve,
            appreciateur=prof_profil,
        )

        return Response(
            {"message": "Appréciation enregistrée avec succès."},
            status=status.HTTP_201_CREATED
        )
    


# ─── Téléchargement épreuve ────────────────────────────────────────

class TelechargerEpreuveView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            epreuve = Epreuve.objects.get(pk=pk, statut='validee')
        except Epreuve.DoesNotExist:
            return Response(
                {"erreur": "Épreuve introuvable ou non disponible."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Vérifier que le fichier existe sur le disque
        fichier_path = epreuve.fichier_pdf.path
        if not os.path.exists(fichier_path):
            return Response(
                {"erreur": "Fichier introuvable sur le serveur."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Retourner le fichier PDF
        response = FileResponse(
            open(fichier_path, 'rb'),
            content_type='application/pdf'
        )
        response['Content-Disposition'] = f'attachment; filename="{epreuve.titre}.pdf"'
        return response


# ─── Téléchargement corrigé ────────────────────────────────────────

class TelechargerCorrigeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, epreuve_id):
        try:
            epreuve = Epreuve.objects.get(pk=epreuve_id, statut='validee')
            corrige = epreuve.corrige
        except Epreuve.DoesNotExist:
            return Response(
                {"erreur": "Épreuve introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        except Corrige.DoesNotExist:
            return Response(
                {"erreur": "Aucun corrigé disponible pour cette épreuve."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Vérifier que le fichier existe sur le disque
        fichier_path = corrige.fichier_pdf.path
        if not os.path.exists(fichier_path):
            return Response(
                {"erreur": "Fichier introuvable sur le serveur."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Retourner le fichier PDF
        response = FileResponse(
            open(fichier_path, 'rb'),
            content_type='application/pdf'
        )
        response['Content-Disposition'] = f'attachment; filename="corrige_{epreuve.titre}.pdf"'
        return response