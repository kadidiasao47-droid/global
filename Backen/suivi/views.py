from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import Note, Observation, EmploiDuTemps, Notification
from .serializers import (
    NoteSerializer,
    ObservationSerializer,
    EmploiDuTempsSerializer,
    NotificationSerializer,
)
from utilisateurs.models import Eleve, Professeur
from administration.models import ParentEleve


def est_professeur(user):
    return user.role == 'professeur'

def est_eleve(user):
    return user.role == 'eleve'

def est_parent(user):
    return user.role == 'parent'

def est_administrateur(user):
    return user.role == 'admin'


# ─── Notes ─────────────────────────────────────────────────────────

class NoteListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if est_professeur(request.user):
            # Le professeur voit les notes qu'il a saisies
            prof_profil = request.user.profil_professeur
            notes = Note.objects.filter(professeur=prof_profil)

            # Filtres optionnels
            eleve_id = request.query_params.get('eleve')
            periode = request.query_params.get('periode')
            matiere_id = request.query_params.get('matiere')

            if eleve_id:
                notes = notes.filter(eleve_id=eleve_id)
            if periode:
                notes = notes.filter(periode=periode)
            if matiere_id:
                notes = notes.filter(matiere_id=matiere_id)

        elif est_eleve(request.user):
            # L'élève voit ses propres notes
            eleve_profil = request.user.profil_eleve
            notes = Note.objects.filter(eleve=eleve_profil)

            periode = request.query_params.get('periode')
            matiere_id = request.query_params.get('matiere')

            if periode:
                notes = notes.filter(periode=periode)
            if matiere_id:
                notes = notes.filter(matiere_id=matiere_id)

        elif est_parent(request.user):
            # Le parent voit les notes de ses enfants
            parent_profil = request.user.profil_parent
            liaisons = ParentEleve.objects.filter(parent=parent_profil)
            eleves_ids = liaisons.values_list('eleve_id', flat=True)
            notes = Note.objects.filter(eleve_id__in=eleves_ids)

            eleve_id = request.query_params.get('eleve')
            periode = request.query_params.get('periode')

            if eleve_id:
                notes = notes.filter(eleve_id=eleve_id)
            if periode:
                notes = notes.filter(periode=periode)

        else:
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = NoteSerializer(notes, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if not est_professeur(request.user):
            return Response(
                {"erreur": "Seul un professeur peut saisir une note."},
                status=status.HTTP_403_FORBIDDEN
            )

        prof_profil = request.user.profil_professeur
        serializer = NoteSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        note = serializer.save(professeur=prof_profil)

        # Notifier les parents de l'élève
        liaisons = ParentEleve.objects.filter(eleve=note.eleve)
        for liaison in liaisons:
            Notification.objects.create(
                titre="Nouvelle note disponible",
                message=f"{note.eleve.utilisateur.prenom} a obtenu {note.valeur}/20 en {note.matiere.nom} ({note.periode}).",
                utilisateur=liaison.parent.utilisateur,
            )

        return Response(
            {"message": "Note saisie avec succès.", "note": serializer.data},
            status=status.HTTP_201_CREATED
        )


class NoteDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return Note.objects.get(pk=pk)
        except Note.DoesNotExist:
            return None

    def put(self, request, pk):
        if not est_professeur(request.user):
            return Response(
                {"erreur": "Seul un professeur peut modifier une note."},
                status=status.HTTP_403_FORBIDDEN
            )

        note = self.get_object(pk)
        if not note:
            return Response(
                {"erreur": "Note introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

        prof_profil = request.user.profil_professeur
        if note.professeur != prof_profil:
            return Response(
                {"erreur": "Vous ne pouvez modifier que vos propres notes."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = NoteSerializer(note, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Note mise à jour.", "note": serializer.data},
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk):
        if not est_professeur(request.user):
            return Response(
                {"erreur": "Seul un professeur peut supprimer une note."},
                status=status.HTTP_403_FORBIDDEN
            )

        note = self.get_object(pk)
        if not note:
            return Response(
                {"erreur": "Note introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

        prof_profil = request.user.profil_professeur
        if note.professeur != prof_profil:
            return Response(
                {"erreur": "Vous ne pouvez supprimer que vos propres notes."},
                status=status.HTTP_403_FORBIDDEN
            )

        note.delete()
        return Response(
            {"message": "Note supprimée avec succès."},
            status=status.HTTP_200_OK
        )


# ─── Moyennes ──────────────────────────────────────────────────────

class MoyenneView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if est_eleve(request.user):
            eleve_profil = request.user.profil_eleve
            eleve = eleve_profil

        elif est_parent(request.user):
            eleve_id = request.query_params.get('eleve')
            if not eleve_id:
                return Response(
                    {"erreur": "Veuillez préciser l'identifiant de l'élève."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            # Vérifier que c'est bien son enfant
            parent_profil = request.user.profil_parent
            if not ParentEleve.objects.filter(
                parent=parent_profil,
                eleve_id=eleve_id
            ).exists():
                return Response(
                    {"erreur": "Cet élève n'est pas votre enfant."},
                    status=status.HTTP_403_FORBIDDEN
                )
            try:
                eleve = Eleve.objects.get(pk=eleve_id)
            except Eleve.DoesNotExist:
                return Response(
                    {"erreur": "Élève introuvable."},
                    status=status.HTTP_404_NOT_FOUND
                )

        elif est_professeur(request.user):
            eleve_id = request.query_params.get('eleve')
            if not eleve_id:
                return Response(
                    {"erreur": "Veuillez préciser l'identifiant de l'élève."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            try:
                eleve = Eleve.objects.get(pk=eleve_id)
            except Eleve.DoesNotExist:
                return Response(
                    {"erreur": "Élève introuvable."},
                    status=status.HTTP_404_NOT_FOUND
                )
        else:
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )

        periode = request.query_params.get('periode')
        notes = Note.objects.filter(eleve=eleve)
        if periode:
            notes = notes.filter(periode=periode)

        # Calculer les moyennes par matière
        moyennes = {}
        for note in notes:
            matiere_nom = note.matiere.nom
            coeff = float(note.matiere.coefficient)
            if matiere_nom not in moyennes:
                moyennes[matiere_nom] = {
                    'notes': [],
                    'coefficient': coeff,
                    'matiere_id': note.matiere.id,
                }
            moyennes[matiere_nom]['notes'].append(float(note.valeur))

        # Calculer la moyenne de chaque matière
        resultats = []
        total_points = 0
        total_coefficients = 0

        for matiere_nom, data in moyennes.items():
            moyenne_matiere = sum(data['notes']) / len(data['notes'])
            total_points += moyenne_matiere * data['coefficient']
            total_coefficients += data['coefficient']
            resultats.append({
                'matiere': matiere_nom,
                'matiere_id': data['matiere_id'],
                'coefficient': data['coefficient'],
                'moyenne': round(moyenne_matiere, 2),
                'nombre_notes': len(data['notes']),
            })

        # Moyenne générale
        moyenne_generale = (
            round(total_points / total_coefficients, 2)
            if total_coefficients > 0 else 0
        )

        return Response(
            {
                'eleve': f"{eleve.utilisateur.prenom} {eleve.utilisateur.nom}",
                'periode': periode or 'Toutes périodes',
                'moyennes_par_matiere': resultats,
                'moyenne_generale': moyenne_generale,
            },
            status=status.HTTP_200_OK
        )


# ─── Observations ──────────────────────────────────────────────────

class ObservationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if est_professeur(request.user):
            prof_profil = request.user.profil_professeur
            observations = Observation.objects.filter(professeur=prof_profil)

            eleve_id = request.query_params.get('eleve')
            if eleve_id:
                observations = observations.filter(eleve_id=eleve_id)

        elif est_eleve(request.user):
            eleve_profil = request.user.profil_eleve
            observations = Observation.objects.filter(eleve=eleve_profil)

        elif est_parent(request.user):
            parent_profil = request.user.profil_parent
            liaisons = ParentEleve.objects.filter(parent=parent_profil)
            eleves_ids = liaisons.values_list('eleve_id', flat=True)
            observations = Observation.objects.filter(eleve_id__in=eleves_ids)

            eleve_id = request.query_params.get('eleve')
            if eleve_id:
                observations = observations.filter(eleve_id=eleve_id)

        else:
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ObservationSerializer(observations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if not est_professeur(request.user):
            return Response(
                {"erreur": "Seul un professeur peut rédiger une observation."},
                status=status.HTTP_403_FORBIDDEN
            )

        prof_profil = request.user.profil_professeur
        serializer = ObservationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        observation = serializer.save(professeur=prof_profil)

        # Notifier les parents
        liaisons = ParentEleve.objects.filter(eleve=observation.eleve)
        for liaison in liaisons:
            Notification.objects.create(
                titre="Nouvelle observation",
                message=f"Une observation a été rédigée pour {observation.eleve.utilisateur.prenom} par {request.user.prenom} {request.user.nom}.",
                utilisateur=liaison.parent.utilisateur,
            )

        return Response(
            {"message": "Observation rédigée avec succès.", "observation": serializer.data},
            status=status.HTTP_201_CREATED
        )


# ─── Emploi du temps ───────────────────────────────────────────────

class EmploiDuTempsListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if est_administrateur(request.user):
            admin_profil = request.user.profil_admin
            emplois = EmploiDuTemps.objects.filter(
                classe__etablissement=admin_profil.etablissement
            )
        elif est_professeur(request.user):
            prof_profil = request.user.profil_professeur
            emplois = EmploiDuTemps.objects.filter(professeur=prof_profil)
        elif est_eleve(request.user):
            eleve_profil = request.user.profil_eleve
            emplois = EmploiDuTemps.objects.filter(classe=eleve_profil.classe)
        else:
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = EmploiDuTempsSerializer(emplois, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Seul l'administrateur peut créer un emploi du temps."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = EmploiDuTempsSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Emploi du temps créé avec succès.", "emploi": serializer.data},
            status=status.HTTP_201_CREATED
        )
class EmploiDuTempsDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, etablissement):
        try:
            return EmploiDuTemps.objects.get(pk=pk, classe__etablissement=etablissement)
        except EmploiDuTemps.DoesNotExist:
            return None

    def put(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Seul l'administrateur peut modifier un emploi du temps."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        emploi = self.get_object(pk, admin_profil.etablissement)
        if not emploi:
            return Response(
                {"erreur": "Créneau introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = EmploiDuTempsSerializer(emploi, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Créneau mis à jour.", "emploi": serializer.data},
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk):
        if not est_administrateur(request.user):
           return Response(
                {"erreur": "Seul l'administrateur peut supprimer un créneau."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        emploi = self.get_object(pk, admin_profil.etablissement)
        if not emploi:
            return Response(
                {"erreur": "Créneau introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        emploi.delete()
        return Response(
            {"message": "Créneau supprimé avec succès."},
            status=status.HTTP_200_OK
        ) 
# ─── Notifications ─────────────────────────────────────────────────

class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(
            utilisateur=request.user
        ).order_by('-date_creation')
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class NotificationLueView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        try:
            notification = Notification.objects.get(
                pk=pk,
                utilisateur=request.user
            )
            notification.est_lue = True
            notification.save()
            return Response(
                {"message": "Notification marquée comme lue."},
                status=status.HTTP_200_OK
            )
        except Notification.DoesNotExist:
            return Response(
                {"erreur": "Notification introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )