from django.urls import path
from .views import (
    EtablissementListCreateView,
    EtablissementDetailView,
    ClasseListCreateView,
    ClasseDetailView,
    EleveListView,
    EleveDetailView,
    ProfesseurListView,
    ProfesseurDetailView,
    ParentEleveView,
    GenererCodeAccesView,
    ListeCodesAccesView,
    StatistiquesAdminView,        
    StatistiquesSuperAdminView,
)

urlpatterns = [
    # Etablissements
    path('etablissements/', EtablissementListCreateView.as_view(), name='etablissements'),
    path('etablissements/<int:pk>/', EtablissementDetailView.as_view(), name='etablissement_detail'),

    # Classes
    path('classes/', ClasseListCreateView.as_view(), name='classes'),
    path('classes/<int:pk>/', ClasseDetailView.as_view(), name='classe_detail'),

    # Elèves
    path('eleves/', EleveListView.as_view(), name='eleves'),
    path('eleves/<int:pk>/', EleveDetailView.as_view(), name='eleve_detail'),

    # Professeurs
    path('professeurs/', ProfesseurListView.as_view(), name='professeurs'),
    path('professeurs/<int:pk>/', ProfesseurDetailView.as_view(), name='professeur_detail'),

    # Liaison Parent-Élève
    path('parent-eleve/', ParentEleveView.as_view(), name='parent_eleve'),

    # Codes d'accès
    path('codes/generer/', GenererCodeAccesView.as_view(), name='generer_codes'),
    path('codes/', ListeCodesAccesView.as_view(), name='liste_codes'),

    # Statistiques
    path('statistiques/', StatistiquesAdminView.as_view(), name='statistiques_admin'),
    path('statistiques/globales/', StatistiquesSuperAdminView.as_view(), name='statistiques_superadmin'),
]