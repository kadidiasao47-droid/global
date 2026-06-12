from rest_framework import serializers
from .models import Etablissement, Classe, CodeAcces, ParentEleve
import random
import string


class EtablissementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Etablissement
        fields = [
            'id', 'nom', 'adresse', 'telephone',
            'email', 'est_actif', 'date_inscription'
        ]
        read_only_fields = ['id', 'date_inscription']


class ClasseSerializer(serializers.ModelSerializer):
    etablissement_nom = serializers.CharField(source='etablissement.nom', read_only=True)

    class Meta:
        model = Classe
        fields = [
            'id', 'nom', 'niveau', 'serie',
            'annee_scolaire', 'etablissement', 'etablissement_nom'
        ]
        read_only_fields = ['etablissement']


class CodeAccesSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeAcces
        fields = [
            'id', 'code', 'role', 'est_utilise',
            'date_creation', 'date_utilisation', 'etablissement'
        ]
        read_only_fields = ['id', 'code', 'est_utilise', 'date_creation', 'date_utilisation']


class GenererCodeAccesSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=['eleve', 'parent', 'professeur'])
    nombre = serializers.IntegerField(min_value=1, max_value=50, default=1)

    def generer_code(self, etablissement):
        caracteres = string.ascii_uppercase + string.digits
        while True:
            code = 'EDU-' + ''.join(random.choices(caracteres, k=8))
            if not CodeAcces.objects.filter(code=code).exists():
                return code


class ParentEleveSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParentEleve
        fields = ['id', 'parent', 'eleve', 'date_liaison']
        read_only_fields = ['id', 'date_liaison']

    def validate(self, data):
        if ParentEleve.objects.filter(
            parent=data['parent'],
            eleve=data['eleve']
        ).exists():
            raise serializers.ValidationError(
                "Ce parent est déjà lié à cet élève."
            )
        return data