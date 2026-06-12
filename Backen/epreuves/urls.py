from django.urls import path
from .views import (
    MatiereListCreateView,
    ProfesseurMatiereView,
    EpreuveListView,
    EpreuveDepotView,
    EpreuveDetailView,
    EpreuveValidationView,
    EpreuveEnAttenteView,
    EpreuveNationaleView,
    EpreuveNationaleListView,
    CorrigeView,
    AppreciationView,
    TelechargerEpreuveView,    
    TelechargerCorrigeView, 
)

urlpatterns = [
    # Matières
    path('matieres/', MatiereListCreateView.as_view(), name='matieres'),
    path('professeur-matiere/', ProfesseurMatiereView.as_view(), name='professeur_matiere'),

    # Epreuves
    path('', EpreuveListView.as_view(), name='epreuves'),
    path('deposer/', EpreuveDepotView.as_view(), name='deposer_epreuve'),
    path('<int:pk>/', EpreuveDetailView.as_view(), name='epreuve_detail'),
    path('<int:pk>/valider/', EpreuveValidationView.as_view(), name='valider_epreuve'),
    path('<int:pk>/telecharger/', TelechargerEpreuveView.as_view(), name='telecharger_epreuve'),
    path('en-attente/', EpreuveEnAttenteView.as_view(), name='epreuves_en_attente'),
    path('nationale/', EpreuveNationaleView.as_view(), name='epreuve_nationale'),
    path('nationales/', EpreuveNationaleListView.as_view(), name='epreuves_nationales'),

    # Corrigés
    path('<int:epreuve_id>/corrige/', CorrigeView.as_view(), name='corrige'),
    path('<int:epreuve_id>/corrige/telecharger/', TelechargerCorrigeView.as_view(), name='telecharger_corrige'),
    # Appréciations
    path('<int:epreuve_id>/appreciation/', AppreciationView.as_view(), name='appreciation'),
]