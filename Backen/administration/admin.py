from django.contrib import admin
from .models import Etablissement, Classe, CodeAcces, ParentEleve


@admin.register(Etablissement)
class EtablissementAdmin(admin.ModelAdmin):
    # Géré par le super administrateur
    list_display = ['nom', 'email', 'telephone', 'est_actif', 'date_inscription']
    search_fields = ['nom', 'email']
    list_filter = ['est_actif']


@admin.register(Classe)
class ClasseAdmin(admin.ModelAdmin):
    # Géré par l'administrateur de l'établissement via l'API
    # Présent ici uniquement pour les tests
    list_display = ['nom', 'niveau', 'serie', 'annee_scolaire', 'etablissement']
    search_fields = ['nom', 'niveau']
    list_filter = ['annee_scolaire', 'etablissement']


@admin.register(CodeAcces)
class CodeAccesAdmin(admin.ModelAdmin):
    # Présent uniquement pour les tests
    # En production, les codes sont générés uniquement
    # par les administrateurs d'établissement via l'API
    list_display = ['code', 'role', 'est_utilise', 'etablissement', 'date_creation']
    search_fields = ['code']
    list_filter = ['role', 'est_utilise', 'etablissement']
    readonly_fields = ['code', 'est_utilise', 'date_creation', 'date_utilisation']


@admin.register(ParentEleve)
class ParentEleveAdmin(admin.ModelAdmin):
    # Géré par l'administrateur de l'établissement via l'API
    # Présent ici uniquement pour les tests
    list_display = ['parent', 'eleve', 'date_liaison']