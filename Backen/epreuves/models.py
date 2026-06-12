from django.db import models


class Matiere(models.Model):
    nom = models.CharField(max_length=100)
    coefficient = models.DecimalField(max_digits=4, decimal_places=2, default=1)
    classe = models.ForeignKey(
        'administration.Classe',
        on_delete=models.CASCADE,
        related_name='matieres'
    )

    class Meta:
        db_table = 'matiere'
        verbose_name = 'Matière'

    def __str__(self):
        return f"{self.nom} - {self.classe}"


class ProfesseurMatiere(models.Model):
    professeur = models.ForeignKey(
        'utilisateurs.Professeur',
        on_delete=models.CASCADE,
        related_name='matieres_enseignees'
    )
    matiere = models.ForeignKey(
        Matiere,
        on_delete=models.CASCADE,
        related_name='professeurs'
    )

    class Meta:
        db_table = 'professeur_matiere'
        verbose_name = 'Professeur-Matière'
        unique_together = ('professeur', 'matiere')

    def __str__(self):
        return f"{self.professeur} → {self.matiere}"


class Epreuve(models.Model):
    TYPES = [
        ('composition', 'Composition'),
        ('td', 'Travaux Dirigés'),
        ('examen_blanc', 'Examen Blanc'),
        ('interrogation', 'Interrogation'),
        ('examen_national', 'Examen National'),
    ]

    STATUTS = [
        ('en_attente', 'En attente'),
        ('validee', 'Validée'),
        ('rejetee', 'Rejetée'),
    ]

    titre = models.CharField(max_length=200)
    type = models.CharField(max_length=50, choices=TYPES)
    annee = models.IntegerField()
    fichier_pdf = models.FileField(upload_to='epreuves/')
    statut = models.CharField(max_length=20, choices=STATUTS, default='en_attente')
    est_nationale = models.BooleanField(default=False)
    date_depot = models.DateTimeField(auto_now_add=True)
    date_validation = models.DateTimeField(null=True, blank=True)
    professeur = models.ForeignKey(
        'utilisateurs.Professeur',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='epreuves'
    )
    matiere = models.ForeignKey(
        Matiere,
        on_delete=models.CASCADE,
        related_name='epreuves'
    )
    classe = models.ForeignKey(
        'administration.Classe',
        on_delete=models.CASCADE,
        related_name='epreuves'
    )
    etablissement = models.ForeignKey(
        'administration.Etablissement',
        on_delete=models.CASCADE,
        related_name='epreuves'
    )
    valide_par = models.ForeignKey(
        'utilisateurs.Administrateur',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='epreuves_validees'
    )

    class Meta:
        db_table = 'epreuve'
        verbose_name = 'Épreuve'

    def __str__(self):
        return f"{self.titre} - {self.type} ({self.annee})"


class Corrige(models.Model):
    fichier_pdf = models.FileField(upload_to='corriges/')
    date_depot = models.DateTimeField(auto_now_add=True)
    epreuve = models.OneToOneField(
        Epreuve,
        on_delete=models.CASCADE,
        related_name='corrige'
    )
    professeur = models.ForeignKey(
        'utilisateurs.Professeur',
        on_delete=models.CASCADE,
        related_name='corriges'
    )

    class Meta:
        db_table = 'corrige'
        verbose_name = 'Corrigé'

    def __str__(self):
        return f"Corrigé de {self.epreuve}"


class Appreciation(models.Model):
    valeur = models.IntegerField()
    commentaire = models.TextField(null=True, blank=True)
    date = models.DateTimeField(auto_now_add=True)
    epreuve = models.ForeignKey(
        Epreuve,
        on_delete=models.CASCADE,
        related_name='appreciations'
    )
    appreciateur = models.ForeignKey(
        'utilisateurs.Professeur',
        on_delete=models.CASCADE,
        related_name='appreciations_donnees'
    )

    class Meta:
        db_table = 'appreciation'
        verbose_name = 'Appréciation'
        unique_together = ('epreuve', 'appreciateur')

    def __str__(self):
        return f"Appréciation {self.valeur}/5 sur {self.epreuve}"