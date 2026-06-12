from django.contrib import admin
from .models import Note, Observation, EmploiDuTemps, Notification


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    # Saisies par les professeurs via l'API
    # Présent ici uniquement pour les tests
    list_display = ['eleve', 'matiere', 'valeur', 'periode', 'type_evaluation', 'date_saisie']
    search_fields = ['eleve__utilisateur__nom']
    list_filter = ['periode', 'type_evaluation', 'matiere']
    readonly_fields = ['date_saisie']


@admin.register(Observation)
class ObservationAdmin(admin.ModelAdmin):
    # Rédigées par les professeurs via l'API
    # Présent ici uniquement pour les tests
    list_display = ['eleve', 'professeur', 'periode', 'date']
    search_fields = ['eleve__utilisateur__nom']
    list_filter = ['periode']
    readonly_fields = ['date']


@admin.register(EmploiDuTemps)
class EmploiDuTempsAdmin(admin.ModelAdmin):
    # Géré par l'administrateur de l'établissement via l'API
    # Présent ici uniquement pour les tests
    list_display = ['jour', 'heure_debut', 'heure_fin', 'matiere', 'classe', 'professeur']
    list_filter = ['jour', 'classe']


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    # Générées automatiquement par le système via l'API
    # Présent ici uniquement pour les tests
    list_display = ['titre', 'utilisateur', 'est_lue', 'date_creation']
    list_filter = ['est_lue']
    readonly_fields = ['date_creation']