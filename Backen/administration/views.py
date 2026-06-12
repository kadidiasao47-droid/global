from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import CodeAcces, Etablissement, Classe, ParentEleve
from .serializers import (
    CodeAccesSerializer,
    GenererCodeAccesSerializer,
    EtablissementSerializer,
    ClasseSerializer,
    ParentEleveSerializer,
)
from utilisateurs.models import Eleve, Parent, Professeur, Administrateur
from utilisateurs.serializers import EleveSerializer, ParentSerializer, ProfesseurSerializer
import random
import string
from utilisateurs.models import Eleve, Parent, Professeur, Administrateur
from suivi.models import Note
from epreuves.models import Epreuve


# ─── Fonctions utilitaires ─────────────────────────────────────────

def est_administrateur(user):
    return user.role == 'admin'

def est_superadmin(user):
    return user.role == 'superadmin'

def generer_code_unique():
    caracteres = string.ascii_uppercase + string.digits
    while True:
        code = 'EDU-' + ''.join(random.choices(caracteres, k=8))
        if not CodeAcces.objects.filter(code=code).exists():
            return code


# ─── Etablissements (Super Administrateur) ─────────────────────────

class EtablissementListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Seul le superadmin peut lister tous les établissements
        if not est_superadmin(request.user):
            return Response(
                {"erreur": "Accès réservé au super administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        etablissements = Etablissement.objects.all()
        serializer = EtablissementSerializer(etablissements, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        # Seul le superadmin peut créer un établissement
        if not est_superadmin(request.user):
            return Response(
                {"erreur": "Seul le super administrateur peut créer un établissement."},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = EtablissementSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Etablissement créé avec succès.", "etablissement": serializer.data},
            status=status.HTTP_201_CREATED
        )


class EtablissementDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return Etablissement.objects.get(pk=pk)
        except Etablissement.DoesNotExist:
            return None

    def get(self, request, pk):
        if not est_superadmin(request.user):
            return Response(
                {"erreur": "Accès réservé au super administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        etablissement = self.get_object(pk)
        if not etablissement:
            return Response(
                {"erreur": "Etablissement introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = EtablissementSerializer(etablissement)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, pk):
        if not est_superadmin(request.user):
            return Response(
                {"erreur": "Accès réservé au super administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        etablissement = self.get_object(pk)
        if not etablissement:
            return Response(
                {"erreur": "Etablissement introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = EtablissementSerializer(etablissement, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Etablissement mis à jour.", "etablissement": serializer.data},
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk):
        if not est_superadmin(request.user):
            return Response(
                {"erreur": "Accès réservé au super administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        etablissement = self.get_object(pk)
        if not etablissement:
            return Response(
                {"erreur": "Etablissement introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        etablissement.est_actif = False
        etablissement.save()
        return Response(
            {"message": "Etablissement désactivé avec succès."},
            status=status.HTTP_200_OK
        )


# ─── Classes (Administrateur) ──────────────────────────────────────

class ClasseListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Admin voit toutes les classes de son établissement
        if request.user.role == 'admin':
            admin_profil = request.user.profil_admin
            classes = Classe.objects.filter(etablissement=admin_profil.etablissement)

        # Professeur voit les classes de son établissement
        elif request.user.role == 'professeur':
            prof_profil = request.user.profil_professeur
            classes = Classe.objects.filter(etablissement=prof_profil.etablissement)

        # Élève voit sa propre classe
        elif request.user.role == 'eleve':
            eleve_profil = request.user.profil_eleve
            classes = Classe.objects.filter(id=eleve_profil.classe_id) if eleve_profil.classe_id else Classe.objects.none()

        else:
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ClasseSerializer(classes, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if request.user.role != 'admin':
            return Response(
                {"erreur": "Seul l'administrateur peut créer une classe."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        serializer = ClasseSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save(etablissement=admin_profil.etablissement)
        return Response(
            {"message": "Classe créée avec succès.", "classe": serializer.data},
            status=status.HTTP_201_CREATED
        )


class ClasseDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, etablissement):
        try:
            return Classe.objects.get(pk=pk, etablissement=etablissement)
        except Classe.DoesNotExist:
            return None

    def get(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        classe = self.get_object(pk, admin_profil.etablissement)
        if not classe:
            return Response(
                {"erreur": "Classe introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ClasseSerializer(classe)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        classe = self.get_object(pk, admin_profil.etablissement)
        if not classe:
            return Response(
                {"erreur": "Classe introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ClasseSerializer(classe, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Classe mise à jour.", "classe": serializer.data},
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        classe = self.get_object(pk, admin_profil.etablissement)
        if not classe:
            return Response(
                {"erreur": "Classe introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        classe.delete()
        return Response(
            {"message": "Classe supprimée avec succès."},
            status=status.HTTP_200_OK
        )


# ─── Elèves (Administrateur) ───────────────────────────────────────

class EleveListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.db.models import Q

        if request.user.role == 'admin':
            admin_profil = request.user.profil_admin
            etablissement = admin_profil.etablissement
            eleves = Eleve.objects.filter(
                Q(classe__etablissement=etablissement) | Q(classe__isnull=True)
            )

        elif request.user.role == 'professeur':
            prof_profil = request.user.profil_professeur
            etablissement = prof_profil.etablissement
            eleves = Eleve.objects.filter(
                classe__etablissement=etablissement
            )

        else:
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = EleveSerializer(eleves, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class EleveDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, etablissement):
        try:
            return Eleve.objects.get(pk=pk, classe__etablissement=etablissement)
        except Eleve.DoesNotExist:
            return None

    def get(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        eleve = self.get_object(pk, admin_profil.etablissement)
        if not eleve:
            return Response(
                {"erreur": "Élève introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = EleveSerializer(eleve)
        return Response(serializer.data, status=status.HTTP_200_OK)

    
    def put(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            eleve = Eleve.objects.get(pk=pk)
        except Eleve.DoesNotExist:
            return Response(
                {"erreur": "Élève introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Mise à jour de la classe uniquement
        classe_id = request.data.get('classe')
        if classe_id == "" or classe_id is None:
            eleve.classe = None
        else:
            try:
                from .models import Classe
                classe = Classe.objects.get(pk=classe_id)
                eleve.classe = classe
            except Classe.DoesNotExist:
                return Response(
                    {"erreur": "Classe introuvable."},
                    status=status.HTTP_404_NOT_FOUND
                )
        eleve.save()
        serializer = EleveSerializer(eleve)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

    def delete(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        eleve = self.get_object(pk, admin_profil.etablissement)
        if not eleve:
            return Response(
                {"erreur": "Élève introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        eleve.utilisateur.delete()
        return Response(
            {"message": "Élève supprimé avec succès."},
            status=status.HTTP_200_OK
        )


# ─── Professeurs (Administrateur) ─────────────────────────────────

class ProfesseurListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        professeurs = Professeur.objects.filter(
            etablissement=admin_profil.etablissement
        )
        serializer = ProfesseurSerializer(professeurs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ProfesseurDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, etablissement):
        try:
            return Professeur.objects.get(pk=pk, etablissement=etablissement)
        except Professeur.DoesNotExist:
            return None

    def get(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        professeur = self.get_object(pk, admin_profil.etablissement)
        if not professeur:
            return Response(
                {"erreur": "Professeur introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ProfesseurSerializer(professeur)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        professeur = self.get_object(pk, admin_profil.etablissement)
        if not professeur:
            return Response(
                {"erreur": "Professeur introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ProfesseurSerializer(professeur, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Professeur mis à jour.", "professeur": serializer.data},
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )
        admin_profil = request.user.profil_admin
        professeur = self.get_object(pk, admin_profil.etablissement)
        if not professeur:
            return Response(
                {"erreur": "Professeur introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )
        professeur.utilisateur.delete()
        return Response(
            {"message": "Professeur supprimé avec succès."},
            status=status.HTTP_200_OK
        )


# ─── Liaison Parent-Élève (Administrateur) ─────────────────────────

class ParentEleveView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not est_administrateur(request.user):
            return Response({"erreur": "Accès réservé."}, status=403)
        liaisons = ParentEleve.objects.filter(
            eleve__classe__etablissement=request.user.profil_admin.etablissement
        )
        serializer = ParentEleveSerializer(liaisons, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not est_administrateur(request.user):
            return Response({"erreur": "Accès réservé."}, status=403)

        parent_id = request.data.get('parent')
        eleve_id = request.data.get('eleve')

        if not parent_id or not eleve_id:
            return Response(
                {"erreur": "Les champs parent et eleve sont obligatoires."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            from utilisateurs.models import Parent
            parent = Parent.objects.get(pk=parent_id)
        except Parent.DoesNotExist:
            return Response(
                {"erreur": f"Parent avec l'ID {parent_id} introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            eleve = Eleve.objects.get(pk=eleve_id)
        except Eleve.DoesNotExist:
            return Response(
                {"erreur": f"Élève avec l'ID {eleve_id} introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Vérifier si la liaison existe déjà
        if ParentEleve.objects.filter(parent=parent, eleve=eleve).exists():
            return Response(
                {"erreur": "Cette liaison existe déjà."},
                status=status.HTTP_400_BAD_REQUEST
            )

        liaison = ParentEleve.objects.create(parent=parent, eleve=eleve)
        serializer = ParentEleveSerializer(liaison)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def delete(self, request):
        if not est_administrateur(request.user):
            return Response({"erreur": "Accès réservé."}, status=403)

        parent_id = request.data.get('parent_id')
        eleve_id = request.data.get('eleve_id')

        try:
            liaison = ParentEleve.objects.get(parent_id=parent_id, eleve_id=eleve_id)
            liaison.delete()
            return Response({"message": "Liaison supprimée."}, status=status.HTTP_200_OK)
        except ParentEleve.DoesNotExist:
            return Response({"erreur": "Liaison introuvable."}, status=status.HTTP_404_NOT_FOUND)


# ─── Codes d'accès (Administrateur) ───────────────────────────────

class GenererCodeAccesView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Seul un administrateur d'établissement peut générer des codes d'accès."},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = GenererCodeAccesSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        role = data['role']
        nombre = data['nombre']

        try:
            admin_profil = request.user.profil_admin
            etablissement = admin_profil.etablissement
        except Exception:
            return Response(
                {"erreur": "Profil administrateur introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

        codes_generes = []
        for _ in range(nombre):
            code = generer_code_unique()
            code_acces = CodeAcces.objects.create(
                code=code,
                role=role,
                etablissement=etablissement,
            )
            codes_generes.append({
                "code": code_acces.code,
                "role": code_acces.role,
                "etablissement": etablissement.nom,
                "date_creation": code_acces.date_creation,
            })

        return Response(
            {
                "message": f"{nombre} code(s) d'accès généré(s) avec succès.",
                "codes": codes_generes,
            },
            status=status.HTTP_201_CREATED
        )


class ListeCodesAccesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès refusé."},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            admin_profil = request.user.profil_admin
            etablissement = admin_profil.etablissement
        except Exception:
            return Response(
                {"erreur": "Profil administrateur introuvable."},
                status=status.HTTP_404_NOT_FOUND
            )

        utilise = request.query_params.get('utilise', None)
        codes = CodeAcces.objects.filter(etablissement=etablissement)
        if utilise == 'true':
            codes = codes.filter(est_utilise=True)
        elif utilise == 'false':
            codes = codes.filter(est_utilise=False)

        serializer = CodeAccesSerializer(codes, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)




# ─── Statistiques Administrateur ───────────────────────────────────

class StatistiquesAdminView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not est_administrateur(request.user):
            return Response(
                {"erreur": "Accès réservé à l'administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )

        admin_profil = request.user.profil_admin
        etablissement = admin_profil.etablissement

        # Nombre de classes
        nb_classes = Classe.objects.filter(
            etablissement=etablissement
        ).count()

        # Nombre d'élèves
        nb_eleves = Eleve.objects.filter(
            classe__etablissement=etablissement
        ).count()

        # Nombre de professeurs
        nb_professeurs = Professeur.objects.filter(
            etablissement=etablissement
        ).count()

        # Nombre d'épreuves validées
        nb_epreuves_validees = Epreuve.objects.filter(
            etablissement=etablissement,
            statut='validee'
        ).count()

        # Nombre d'épreuves en attente
        nb_epreuves_en_attente = Epreuve.objects.filter(
            etablissement=etablissement,
            statut='en_attente'
        ).count()

        # Nombre de parents
        nb_parents = ParentEleve.objects.filter(
            eleve__classe__etablissement=etablissement
        ).values('parent').distinct().count()

        # Nombre de codes d'accès générés
        nb_codes_total = CodeAcces.objects.filter(
            etablissement=etablissement
        ).count()

        # Nombre de codes utilisés
        nb_codes_utilises = CodeAcces.objects.filter(
            etablissement=etablissement,
            est_utilise=True
        ).count()

        # Moyenne générale de l'établissement
        notes = Note.objects.filter(
            eleve__classe__etablissement=etablissement
        )
        moyenne_generale = 0
        if notes.exists():
            total = sum(float(n.valeur) for n in notes)
            moyenne_generale = round(total / notes.count(), 2)

        # Répartition des épreuves par type
        types_epreuves = {}
        for epreuve in Epreuve.objects.filter(
            etablissement=etablissement,
            statut='validee'
        ):
            type_label = epreuve.get_type_display()
            types_epreuves[type_label] = types_epreuves.get(type_label, 0) + 1

        return Response(
            {
                "etablissement": etablissement.nom,
                "statistiques": {
                    "nb_classes": nb_classes,
                    "nb_eleves": nb_eleves,
                    "nb_professeurs": nb_professeurs,
                    "nb_parents": nb_parents,
                    "nb_epreuves_validees": nb_epreuves_validees,
                    "nb_epreuves_en_attente": nb_epreuves_en_attente,
                    "nb_codes_total": nb_codes_total,
                    "nb_codes_utilises": nb_codes_utilises,
                    "nb_codes_disponibles": nb_codes_total - nb_codes_utilises,
                    "moyenne_generale_etablissement": moyenne_generale,
                    "repartition_epreuves_par_type": types_epreuves,
                }
            },
            status=status.HTTP_200_OK
        )


# ─── Statistiques Super Administrateur ────────────────────────────

class StatistiquesSuperAdminView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not est_superadmin(request.user):
            return Response(
                {"erreur": "Accès réservé au super administrateur."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Nombre total d'établissements
        nb_etablissements = Etablissement.objects.count()
        nb_etablissements_actifs = Etablissement.objects.filter(
            est_actif=True
        ).count()

        # Nombre total d'utilisateurs par rôle
        from utilisateurs.models import Utilisateur
        nb_eleves = Utilisateur.objects.filter(role='eleve').count()
        nb_parents = Utilisateur.objects.filter(role='parent').count()
        nb_professeurs = Utilisateur.objects.filter(role='professeur').count()
        nb_admins = Utilisateur.objects.filter(role='admin').count()

        # Nombre total d'épreuves
        nb_epreuves_total = Epreuve.objects.count()
        nb_epreuves_validees = Epreuve.objects.filter(statut='validee').count()
        nb_epreuves_nationales = Epreuve.objects.filter(
            est_nationale=True
        ).count()

        # Statistiques par établissement
        stats_par_etablissement = []
        for etablissement in Etablissement.objects.filter(est_actif=True):
            nb_eleves_etab = Eleve.objects.filter(
                classe__etablissement=etablissement
            ).count()
            nb_profs_etab = Professeur.objects.filter(
                etablissement=etablissement
            ).count()
            nb_epreuves_etab = Epreuve.objects.filter(
                etablissement=etablissement,
                statut='validee'
            ).count()

            stats_par_etablissement.append({
                "id": etablissement.id,
                "nom": etablissement.nom,
                "nb_eleves": nb_eleves_etab,
                "nb_professeurs": nb_profs_etab,
                "nb_epreuves": nb_epreuves_etab,
                "est_actif": etablissement.est_actif,
            })

        return Response(
            {
                "statistiques_globales": {
                    "nb_etablissements_total": nb_etablissements,
                    "nb_etablissements_actifs": nb_etablissements_actifs,
                    "nb_etablissements_inactifs": nb_etablissements - nb_etablissements_actifs,
                    "nb_eleves": nb_eleves,
                    "nb_parents": nb_parents,
                    "nb_professeurs": nb_professeurs,
                    "nb_administrateurs": nb_admins,
                    "nb_epreuves_total": nb_epreuves_total,
                    "nb_epreuves_validees": nb_epreuves_validees,
                    "nb_epreuves_nationales": nb_epreuves_nationales,
                },
                "stats_par_etablissement": stats_par_etablissement,
            },
            status=status.HTTP_200_OK
        )

