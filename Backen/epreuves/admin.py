from django.contrib import admin
from .models import Matiere, ProfesseurMatiere, Epreuve, Corrige, Appreciation


@admin.register(Matiere)
class MatiereAdmin(admin.ModelAdmin):
    # Géré par l'administrateur de l'établissement via l'API
    # Présent ici uniquement pour les tests
    list_display = ['nom', 'coefficient', 'classe']
    search_fields = ['nom']
    list_filter = ['classe']


@admin.register(ProfesseurMatiere)
class ProfesseurMatiereAdmin(admin.ModelAdmin):
    # Géré par l'administrateur de l'établissement via l'API
    # Présent ici uniquement pour les tests
    list_display = ['professeur', 'matiere']


@admin.register(Epreuve)
class EpreuveAdmin(admin.ModelAdmin):
    # Déposé par les professeurs via l'API
    # Validé par les administrateurs via l'API
    # Présent ici uniquement pour les tests
    list_display = ['titre', 'type', 'annee', 'statut', 'professeur', 'etablissement']
    search_fields = ['titre']
    list_filter = ['type', 'statut', 'etablissement']
    readonly_fields = ['date_depot', 'date_validation', 'valide_par']


@admin.register(Corrige)
class CorrigeAdmin(admin.ModelAdmin):
    list_display = ['epreuve', 'professeur', 'date_depot']
    readonly_fields = ['date_depot']


@admin.register(Appreciation)
class AppreciationAdmin(admin.ModelAdmin):
    # Visible uniquement par l'auteur et l'appréciateur via l'API
    # Présent ici uniquement pour les tests
    list_display = ['epreuve', 'appreciateur', 'valeur', 'date']
    readonly_fields = ['date']