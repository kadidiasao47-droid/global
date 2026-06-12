from django.db import models


class Note(models.Model):
    PERIODES = [
        ('1er_trimestre', '1er Trimestre'),
        ('2eme_trimestre', '2ème Trimestre'),
        ('3eme_trimestre', '3ème Trimestre'),
    ]

    TYPES_EVALUATION = [
        ('composition', 'Composition'),
        ('interrogation', 'Interrogation'),
        ('td', 'Travaux Dirigés'),
    ]

    valeur = models.DecimalField(max_digits=5, decimal_places=2)
    periode = models.CharField(max_length=50, choices=PERIODES)
    type_evaluation = models.CharField(
        max_length=50,
        choices=TYPES_EVALUATION,
        null=True, blank=True
    )
    date_saisie = models.DateTimeField(auto_now_add=True)
    eleve = models.ForeignKey(
        'utilisateurs.Eleve',
        on_delete=models.CASCADE,
        related_name='notes'
    )
    matiere = models.ForeignKey(
        'epreuves.Matiere',
        on_delete=models.CASCADE,
        related_name='notes'
    )
    professeur = models.ForeignKey(
        'utilisateurs.Professeur',
        on_delete=models.CASCADE,
        related_name='notes_saisies'
    )

    class Meta:
        db_table = 'note'
        verbose_name = 'Note'

    def __str__(self):
        return f"{self.eleve} - {self.matiere} : {self.valeur}"


class Observation(models.Model):
    PERIODES = [
        ('1er_trimestre', '1er Trimestre'),
        ('2eme_trimestre', '2ème Trimestre'),
        ('3eme_trimestre', '3ème Trimestre'),
    ]

    contenu = models.TextField()
    periode = models.CharField(max_length=50, choices=PERIODES)
    date = models.DateTimeField(auto_now_add=True)
    eleve = models.ForeignKey(
        'utilisateurs.Eleve',
        on_delete=models.CASCADE,
        related_name='observations'
    )
    professeur = models.ForeignKey(
        'utilisateurs.Professeur',
        on_delete=models.CASCADE,
        related_name='observations_redigees'
    )

    class Meta:
        db_table = 'observation'
        verbose_name = 'Observation'

    def __str__(self):
        return f"Observation de {self.professeur} sur {self.eleve}"


class EmploiDuTemps(models.Model):
    JOURS = [
        ('lundi', 'Lundi'),
        ('mardi', 'Mardi'),
        ('mercredi', 'Mercredi'),
        ('jeudi', 'Jeudi'),
        ('vendredi', 'Vendredi'),
        ('samedi', 'Samedi'),
    ]

    jour = models.CharField(max_length=20, choices=JOURS)
    heure_debut = models.TimeField()
    heure_fin = models.TimeField()
    salle = models.CharField(max_length=50, null=True, blank=True)
    matiere = models.ForeignKey(
        'epreuves.Matiere',
        on_delete=models.CASCADE,
        related_name='emplois_du_temps'
    )
    classe = models.ForeignKey(
        'administration.Classe',
        on_delete=models.CASCADE,
        related_name='emplois_du_temps'
    )
    professeur = models.ForeignKey(
        'utilisateurs.Professeur',
        on_delete=models.CASCADE,
        related_name='emplois_du_temps'
    )

    class Meta:
        db_table = 'emploi_du_temps'
        verbose_name = "Emploi du temps"
        verbose_name_plural = "Emplois du temps"

    def __str__(self):
        return f"{self.jour} {self.heure_debut}-{self.heure_fin} : {self.matiere} ({self.classe})"


class Notification(models.Model):
    titre = models.CharField(max_length=200)
    message = models.TextField()
    est_lue = models.BooleanField(default=False)
    date_creation = models.DateTimeField(auto_now_add=True)
    utilisateur = models.ForeignKey(
        'utilisateurs.Utilisateur',
        on_delete=models.CASCADE,
        related_name='notifications'
    )

    class Meta:
        db_table = 'notification'
        verbose_name = 'Notification'

    def __str__(self):
        return f"{self.titre} → {self.utilisateur}"