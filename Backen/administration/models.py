from django.db import models


class Etablissement(models.Model):
    nom = models.CharField(max_length=200)
    adresse = models.TextField(null=True, blank=True)
    telephone = models.CharField(max_length=20, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    est_actif = models.BooleanField(default=True)
    date_inscription = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'etablissement'
        verbose_name = 'Etablissement'
        verbose_name_plural = 'Etablissements'

    def __str__(self):
        return self.nom


class Classe(models.Model):
    nom = models.CharField(max_length=100)
    niveau = models.CharField(max_length=50)
    serie = models.CharField(max_length=50, null=True, blank=True)
    annee_scolaire = models.CharField(max_length=20)
    etablissement = models.ForeignKey(
        Etablissement,
        on_delete=models.CASCADE,
        related_name='classes'
    )

    class Meta:
        db_table = 'classe'
        verbose_name = 'Classe'

    def __str__(self):
        return f"{self.nom} - {self.annee_scolaire} ({self.etablissement})"


class CodeAcces(models.Model):
    ROLES = [
        ('eleve', 'Élève'),
        ('parent', 'Parent'),
        ('professeur', 'Professeur'),
    ]

    code = models.CharField(max_length=50, unique=True)
    role = models.CharField(max_length=20, choices=ROLES)
    est_utilise = models.BooleanField(default=False)
    date_creation = models.DateTimeField(auto_now_add=True)
    date_utilisation = models.DateTimeField(null=True, blank=True)
    etablissement = models.ForeignKey(
        Etablissement,
        on_delete=models.CASCADE,
        related_name='codes_acces'
    )

    class Meta:
        db_table = 'code_acces'
        verbose_name = "Code d'accès"
        verbose_name_plural = "Codes d'accès"

    def __str__(self):
        return f"{self.code} ({self.role}) - {self.etablissement}"


class ParentEleve(models.Model):
    parent = models.ForeignKey(
        'utilisateurs.Parent',
        on_delete=models.CASCADE,
        related_name='enfants'
    )
    eleve = models.ForeignKey(
        'utilisateurs.Eleve',
        on_delete=models.CASCADE,
        related_name='parents'
    )
    date_liaison = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'parent_eleve'
        verbose_name = 'Liaison Parent-Élève'
        unique_together = ('parent', 'eleve')

    def __str__(self):
        return f"{self.parent} → {self.eleve}"