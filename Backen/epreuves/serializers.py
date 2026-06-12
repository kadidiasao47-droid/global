from rest_framework import serializers
from .models import Matiere, ProfesseurMatiere, Epreuve, Corrige, Appreciation


class MatiereSerializer(serializers.ModelSerializer):
    classe_nom = serializers.CharField(source='classe.nom', read_only=True)

    class Meta:
        model = Matiere
        fields = ['id', 'nom', 'coefficient', 'classe', 'classe_nom']
        read_only_fields = ['id']


class ProfesseurMatiereSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfesseurMatiere
        fields = ['id', 'professeur', 'matiere']
        read_only_fields = ['id']


class EpreuveSerializer(serializers.ModelSerializer):
    professeur_nom = serializers.SerializerMethodField()
    matiere_nom = serializers.CharField(source='matiere.nom', read_only=True)
    classe_nom = serializers.CharField(source='classe.nom', read_only=True)
    etablissement_nom = serializers.CharField(
        source='etablissement.nom',
        read_only=True
    )

    class Meta:
        model = Epreuve
        fields = [
            'id', 'titre', 'type', 'annee', 'fichier_pdf',
            'statut', 'est_nationale', 'date_depot', 'date_validation',
            'professeur', 'professeur_nom', 'matiere', 'matiere_nom',
            'classe', 'classe_nom', 'etablissement', 'etablissement_nom',
            'valide_par'
        ]
        read_only_fields = [
            'id', 'statut', 'date_depot', 'date_validation', 'valide_par'
        ]

    def get_professeur_nom(self, obj):
        if obj.professeur:
            return f"{obj.professeur.utilisateur.prenom} {obj.professeur.utilisateur.nom}"
        return "Examen National"


class EpreuveSoumissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Epreuve
        fields = ['titre', 'type', 'annee', 'fichier_pdf', 'matiere', 'classe']

    def validate_type(self, value):
        if value == 'examen_national':
            raise serializers.ValidationError(
                "Un professeur ne peut pas déposer un examen national."
            )
        return value


class CorrigeSerializer(serializers.ModelSerializer):
    epreuve_titre = serializers.CharField(source='epreuve.titre', read_only=True)

    class Meta:
        model = Corrige
        fields = ['id', 'fichier_pdf', 'date_depot', 'epreuve', 'epreuve_titre', 'professeur']
        read_only_fields = ['id', 'date_depot', 'professeur']


class AppreciationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appreciation
        fields = ['id', 'valeur', 'commentaire', 'date', 'epreuve', 'appreciateur']
        read_only_fields = ['id', 'date', 'appreciateur']

    def validate_valeur(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("La valeur doit être entre 1 et 5.")
        return value