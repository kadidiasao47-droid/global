from rest_framework import serializers
from .models import Note, Observation, EmploiDuTemps, Notification


class NoteSerializer(serializers.ModelSerializer):
    eleve_nom = serializers.SerializerMethodField()
    matiere_nom = serializers.CharField(source='matiere.nom', read_only=True)
    professeur_nom = serializers.SerializerMethodField()

    class Meta:
        model = Note
        fields = [
            'id', 'valeur', 'periode', 'type_evaluation',
            'date_saisie', 'eleve', 'eleve_nom',
            'matiere', 'matiere_nom', 'professeur', 'professeur_nom'
        ]
        read_only_fields = ['id', 'date_saisie', 'professeur']

    def get_eleve_nom(self, obj):
        return f"{obj.eleve.utilisateur.prenom} {obj.eleve.utilisateur.nom}"

    def get_professeur_nom(self, obj):
        return f"{obj.professeur.utilisateur.prenom} {obj.professeur.utilisateur.nom}"


class ObservationSerializer(serializers.ModelSerializer):
    eleve_nom = serializers.SerializerMethodField()
    professeur_nom = serializers.SerializerMethodField()

    class Meta:
        model = Observation
        fields = [
            'id', 'contenu', 'periode', 'date',
            'eleve', 'eleve_nom', 'professeur', 'professeur_nom'
        ]
        read_only_fields = ['id', 'date', 'professeur']

    def get_eleve_nom(self, obj):
        return f"{obj.eleve.utilisateur.prenom} {obj.eleve.utilisateur.nom}"

    def get_professeur_nom(self, obj):
        return f"{obj.professeur.utilisateur.prenom} {obj.professeur.utilisateur.nom}"


class EmploiDuTempsSerializer(serializers.ModelSerializer):
    matiere_nom = serializers.CharField(source='matiere.nom', read_only=True)
    classe_nom = serializers.CharField(source='classe.nom', read_only=True)
    professeur_nom = serializers.SerializerMethodField()

    class Meta:
        model = EmploiDuTemps
        fields = [
            'id', 'jour', 'heure_debut', 'heure_fin', 'salle',
            'matiere', 'matiere_nom', 'classe', 'classe_nom',
            'professeur', 'professeur_nom'
        ]
        read_only_fields = ['id']

    def get_professeur_nom(self, obj):
        return f"{obj.professeur.utilisateur.prenom} {obj.professeur.utilisateur.nom}"


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'titre', 'message', 'est_lue', 'date_creation', 'utilisateur']
        read_only_fields = ['id', 'date_creation', 'utilisateur']