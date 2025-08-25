
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.contrib.auth.models import User

class CustomUser(AbstractUser):
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)



    def has_perm(self, perm, obj=None):
        return self.is_staff or self.is_superuser  
    
    def has_module_perms(self, app_label):
        return self.is_staff or self.is_superuser  


    class Meta:
        app_label = 'admin_config'  
        verbose_name = 'CustomUser'




class Projet(models.Model):
    nomProjet = models.CharField(max_length=255)
    architectures = models.JSONField(default=list)
    motorisations = models.JSONField(default=list)
    nombreVehicules = models.PositiveIntegerField()

    ppls = models.ManyToManyField(CustomUser, related_name='projets_ppl')
    valideurs = models.ManyToManyField(CustomUser, related_name='projets_valideurs')
    consultants = models.ManyToManyField(CustomUser, related_name='projets_consultants')

    def __str__(self):
        return self.nomProjet




class Affectation(models.Model):
    ROLES = [
        ('ADMIN', 'Administrateur'),
        ('PPL', 'PPL'),
        ('CONSULTANT', 'Consultant'),
        ('VALIDEUR', 'Valideur')
    ]



    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='affectations')
    projet = models.ForeignKey(Projet, on_delete=models.CASCADE, related_name='affectations')   
    role = models.CharField(max_length=20, choices=ROLES)

    def __str__(self):
        return f"{self.user.username} - {self.projet} ({self.role})"




class FichierGamme(models.Model):
    projet = models.ForeignKey(Projet, on_delete=models.CASCADE, related_name='fichiers')
    fichier = models.FileField(upload_to='gammes/')  
    nom_original = models.CharField(max_length=255)
    date_import = models.DateTimeField(auto_now_add=True)
    est_validee = models.BooleanField(default=False)




class BesoinTechnique(models.Model):
    gamme = models.ForeignKey(FichierGamme, on_delete=models.CASCADE, related_name='besoins')
    boitiers = models.TextField(blank=True)
    piste = models.TextField(blank=True)
    nb_jours = models.IntegerField(null=True, blank=True)
    date_saisie = models.DateTimeField(auto_now_add=True)



class ConfigurationBesoin(models.Model):
    Architecture = models.CharField(max_length=255)
    Procedure = models.TextField()
    Boitiers = models.CharField(max_length=255)
    Piste = models.CharField(max_length=255)
    Nombre_jours = models.PositiveIntegerField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.architecture} - {self.procedure}"
    



class BlocResultat(models.Model):
    fichier = models.ForeignKey(FichierGamme, on_delete=models.CASCADE, related_name='blocs_resultats')
    titre_bloc = models.CharField(max_length=255)
    resultat = models.CharField(
        max_length=20,
        choices=[
            ('Non_coté', 'Non_coté'),
            ('OK', 'OK'),
            ('NOK mineur', 'NOK mineur'),
            ('NOK', 'NOK'),
            ('A_coter', 'A_coter')
        ]
    )
    commentaires = models.JSONField(default=list)  
    date_sauvegarde = models.DateTimeField(auto_now=True)




class LigneBloc(models.Model):
    bloc = models.ForeignKey(BlocResultat, on_delete=models.CASCADE, related_name='lignes')
    numero_ligne = models.CharField(max_length=100)  
    resultat = models.CharField(
        max_length=20,
        choices=[
            ('Non_coté', 'Non_coté'),
            ('OK', 'OK'),
            ('NOK mineur', 'NOK mineur'),
            ('NOK', 'NOK'),
            ('A_coter', 'A_coter')
        ]
    )
    commentaires = models.JSONField(default=list)
    date_sauvegarde = models.DateTimeField(auto_now=True)




class CommentaireGamme(models.Model):
    fichier = models.ForeignKey('FichierGamme', on_delete=models.CASCADE, related_name='commentaires')
    auteur = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    texte = models.TextField()
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Commentaire de {self.auteur.username} sur {self.fichier.nom_original}"