from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UtilisateurManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'adresse email est obligatoire")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'superadmin')
        return self.create_user(email, password, **extra_fields)


class Utilisateur(AbstractBaseUser, PermissionsMixin):
    ROLES = [
        ('eleve', 'Élève'),
        ('parent', 'Parent'),
        ('professeur', 'Professeur'),
        ('admin', 'Administrateur'),
        ('superadmin', 'Super Administrateur'),
    ]

    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLES)
    est_actif = models.BooleanField(default=True)
    date_creation = models.DateTimeField(auto_now_add=True)

    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['nom', 'prenom', 'role']

    objects = UtilisateurManager()

    class Meta:
        db_table = 'utilisateur'
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'

    def __str__(self):
        return f"{self.prenom} {self.nom} ({self.role})"


class SuperAdministrateur(models.Model):
    utilisateur = models.OneToOneField(
        Utilisateur,
        on_delete=models.CASCADE,
        related_name='profil_superadmin'
    )

    class Meta:
        db_table = 'super_administrateur'
        verbose_name = 'Super Administrateur'

    def __str__(self):
        return str(self.utilisateur)


class Administrateur(models.Model):
    utilisateur = models.OneToOneField(
        Utilisateur,
        on_delete=models.CASCADE,
        related_name='profil_admin'
    )
    etablissement = models.ForeignKey(
        'administration.Etablissement',
        on_delete=models.CASCADE,
        related_name='administrateurs'
    )

    class Meta:
        db_table = 'administrateur'
        verbose_name = 'Administrateur'

    def __str__(self):
        return str(self.utilisateur)


class Eleve(models.Model):
    utilisateur = models.OneToOneField(
        Utilisateur,
        on_delete=models.CASCADE,
        related_name='profil_eleve'
    )
    matricule = models.CharField(max_length=50, unique=True)
    date_naissance = models.DateField(null=True, blank=True)
    classe = models.ForeignKey(
        'administration.Classe',
        on_delete=models.SET_NULL,
        null=True,
        related_name='eleves'
    )

    class Meta:
        db_table = 'eleve'
        verbose_name = 'Élève'

    def __str__(self):
        return f"{self.utilisateur} - {self.matricule}"


class Parent(models.Model):
    utilisateur = models.OneToOneField(
        Utilisateur,
        on_delete=models.CASCADE,
        related_name='profil_parent'
    )
    telephone = models.CharField(max_length=20, null=True, blank=True)

    class Meta:
        db_table = 'parent'
        verbose_name = 'Parent'

    def __str__(self):
        return str(self.utilisateur)


class Professeur(models.Model):
    utilisateur = models.OneToOneField(
        Utilisateur,
        on_delete=models.CASCADE,
        related_name='profil_professeur'
    )
    matricule = models.CharField(max_length=50, unique=True)
    specialite = models.CharField(max_length=100, null=True, blank=True)
    etablissement = models.ForeignKey(
        'administration.Etablissement',
        on_delete=models.CASCADE,
        related_name='professeurs'
    )

    class Meta:
        db_table = 'professeur'
        verbose_name = 'Professeur'

    def __str__(self):
        return f"{self.utilisateur} - {self.specialite}"