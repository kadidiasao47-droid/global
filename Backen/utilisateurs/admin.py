from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Utilisateur, Eleve, Parent, Professeur, Administrateur, SuperAdministrateur


@admin.register(Utilisateur)
class UtilisateurAdmin(UserAdmin):
    list_display = ['email', 'nom', 'prenom', 'role', 'est_actif', 'date_creation']
    list_filter = ['role', 'est_actif']
    search_fields = ['email', 'nom', 'prenom']
    ordering = ['nom']
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Informations personnelles', {'fields': ('nom', 'prenom', 'role')}),
        ('Permissions', {'fields': ('est_actif', 'is_staff', 'is_superuser')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'nom', 'prenom', 'role', 'password1', 'password2'),
        }),
    )


@admin.register(Eleve)
class EleveAdmin(admin.ModelAdmin):
    list_display = ['matricule', 'utilisateur', 'classe']
    search_fields = ['matricule', 'utilisateur__nom', 'utilisateur__prenom']


@admin.register(Parent)
class ParentAdmin(admin.ModelAdmin):
    list_display = ['utilisateur', 'telephone']
    search_fields = ['utilisateur__nom', 'utilisateur__prenom']


@admin.register(Professeur)
class ProfesseurAdmin(admin.ModelAdmin):
    list_display = ['matricule', 'utilisateur', 'specialite', 'etablissement']
    search_fields = ['matricule', 'utilisateur__nom']


@admin.register(Administrateur)
class AdministrateurAdmin(admin.ModelAdmin):
    list_display = ['utilisateur', 'etablissement']


@admin.register(SuperAdministrateur)
class SuperAdministrateurAdmin(admin.ModelAdmin):
    list_display = ['utilisateur']