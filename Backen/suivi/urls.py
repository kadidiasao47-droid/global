from django.urls import path
from .views import (
    NoteListCreateView,
    NoteDetailView,
    MoyenneView,
    ObservationListCreateView,
    EmploiDuTempsListCreateView,
    EmploiDuTempsDetailView,
    NotificationListView,
    NotificationLueView,
)

urlpatterns = [
    # Notes
    path('notes/', NoteListCreateView.as_view(), name='notes'),
    path('notes/<int:pk>/', NoteDetailView.as_view(), name='note_detail'),

    # Moyennes
    path('moyennes/', MoyenneView.as_view(), name='moyennes'),

    # Observations
    path('observations/', ObservationListCreateView.as_view(), name='observations'),

    # Emploi du temps
    path('emploi-du-temps/', EmploiDuTempsListCreateView.as_view(), name='emploi_du_temps'),
    path('emploi-du-temps/<int:pk>/', EmploiDuTempsDetailView.as_view(), name='emploi_du_temps_detail'),
    # Notifications
    path('notifications/', NotificationListView.as_view(), name='notifications'),
    path('notifications/<int:pk>/lue/', NotificationLueView.as_view(), name='notification_lue'),
]