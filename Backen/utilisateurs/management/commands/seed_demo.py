from django.core.management.base import BaseCommand
from django.utils import timezone

from administration.models import CodeAcces, Etablissement
from utilisateurs.models import Administrateur, SuperAdministrateur, Utilisateur


class Command(BaseCommand):
    help = "Crée des données de démonstration pour le développement local."

    def handle(self, *args, **options):
        etablissement, _ = Etablissement.objects.get_or_create(
            nom="Lycée Démo EduConnect",
            defaults={
                "adresse": "Cotonou, Bénin",
                "telephone": "+229 90 00 00 00",
                "email": "contact@demo.educonnect.com",
            },
        )

        superadmin, created = Utilisateur.objects.get_or_create(
            email="admin@educonnect.com",
            defaults={
                "nom": "Super",
                "prenom": "Admin",
                "role": "superadmin",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            superadmin.set_password("SuperAdmin123!")
            superadmin.save()
            SuperAdministrateur.objects.create(utilisateur=superadmin)
        else:
            superadmin.set_password("SuperAdmin123!")
            superadmin.save()
            SuperAdministrateur.objects.get_or_create(utilisateur=superadmin)

        admin_user, created = Utilisateur.objects.get_or_create(
            email="admin.ecole@educonnect.com",
            defaults={
                "nom": "Directeur",
                "prenom": "Jean",
                "role": "admin",
            },
        )
        if created:
            admin_user.set_password("Admin123!")
            admin_user.save()
        else:
            admin_user.set_password("Admin123!")
            admin_user.save()
        Administrateur.objects.get_or_create(
            utilisateur=admin_user,
            defaults={"etablissement": etablissement},
        )

        codes = {
            "eleve": "EDU-DEMO-ELEVE1",
            "parent": "EDU-DEMO-PARENT1",
            "professeur": "EDU-DEMO-PROF01",
        }
        for role, code in codes.items():
            CodeAcces.objects.update_or_create(
                code=code,
                defaults={
                    "role": role,
                    "est_utilise": False,
                    "date_utilisation": None,
                    "etablissement": etablissement,
                },
            )

        self.stdout.write(self.style.SUCCESS("Données de démonstration prêtes."))
        self.stdout.write("Super admin : admin@educonnect.com / SuperAdmin123!")
        self.stdout.write("Admin école : admin.ecole@educonnect.com / Admin123!")
        self.stdout.write("Codes inscription : EDU-DEMO-ELEVE1, EDU-DEMO-PARENT1, EDU-DEMO-PROF01")
