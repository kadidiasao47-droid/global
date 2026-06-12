from rest_framework import serializers
from .models import Utilisateur, Eleve, Parent, Professeur, Administrateur, SuperAdministrateur
from administration.models import CodeAcces


class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = ['id', 'nom', 'prenom', 'email', 'role', 'est_actif', 'date_creation']
        read_only_fields = ['id', 'date_creation']


class InscriptionSerializer(serializers.Serializer):
    nom = serializers.CharField(max_length=100)
    prenom = serializers.CharField(max_length=100)
    email = serializers.EmailField()
    mot_de_passe = serializers.CharField(min_length=8, write_only=True)
    confirmer_mot_de_passe = serializers.CharField(min_length=8, write_only=True)
    code_acces = serializers.CharField(max_length=50)

    def validate_email(self, value):
        if Utilisateur.objects.filter(email=value).exists():
            raise serializers.ValidationError("Un compte existe déjà avec cet email.")
        return value

    def validate_code_acces(self, value):
        try:
            code = CodeAcces.objects.get(code=value)
        except CodeAcces.DoesNotExist:
            raise serializers.ValidationError("Ce code d'accès n'existe pas.")
        if code.est_utilise:
            raise serializers.ValidationError("Ce code d'accès a déjà été utilisé.")
        return value

    def validate(self, data):
        if data['mot_de_passe'] != data['confirmer_mot_de_passe']:
            raise serializers.ValidationError("Les mots de passe ne correspondent pas.")
        return data


class ConnexionSerializer(serializers.Serializer):
    email = serializers.EmailField()
    mot_de_passe = serializers.CharField(write_only=True)


class EleveSerializer(serializers.ModelSerializer):
    utilisateur = UtilisateurSerializer(read_only=True)

    class Meta:
        model = Eleve
        fields = ['id', 'matricule', 'date_naissance', 'classe', 'utilisateur']


class ParentSerializer(serializers.ModelSerializer):
    utilisateur = UtilisateurSerializer(read_only=True)

    class Meta:
        model = Parent
        fields = ['id', 'telephone', 'utilisateur']


class ProfesseurSerializer(serializers.ModelSerializer):
    utilisateur = UtilisateurSerializer(read_only=True)

    class Meta:
        model = Professeur
        fields = ['id', 'matricule', 'specialite', 'etablissement', 'utilisateur']


class AdministrateurSerializer(serializers.ModelSerializer):
    utilisateur = UtilisateurSerializer(read_only=True)

    class Meta:
        model = Administrateur
        fields = ['id', 'etablissement', 'utilisateur']