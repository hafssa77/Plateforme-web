

from rest_framework import serializers
from admin_config.models import CustomUser, Affectation
from rest_framework import serializers
from admin_config.models import CustomUser as User
from .models import Projet, FichierGamme, BesoinTechnique, ConfigurationBesoin, BlocResultat, LigneBloc,CommentaireGamme




class AffectationSerializer(serializers.ModelSerializer):
    projet_info = serializers.SerializerMethodField()

    class Meta:
        model = Affectation
        fields = ['projet', 'projet_info', 'role']

    def get_projet_info(self, obj):
        try:
            return {
                'id': obj.projet.id,
                'nom': obj.projet.nomProjet
            } if obj.projet else None
        except Projet.DoesNotExist:
            return None



class CustomUserUpdateSerializer(serializers.ModelSerializer):
    affectations = AffectationSerializer(many=True, required=False)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'affectations']
        extra_kwargs = {'password': {'write_only': True, 'required': False}}

    def update(self, instance, validated_data):
        affectations_data = validated_data.pop('affectations', [])
        
        instance.username = validated_data.get('username', instance.username)
        instance.email = validated_data.get('email', instance.email)
        
        if 'password' in validated_data:
            instance.set_password(validated_data['password'])
        
        instance.save()

        if affectations_data is not None:
            Affectation.objects.filter(user=instance).delete()
            
            for aff_data in affectations_data:
                Affectation.objects.create(
                    user=instance,
                    projet_id=aff_data['projet'].id,  
                    role=aff_data['role']
                )

        return instance




class CustomUserSerializer(serializers.ModelSerializer):
    affectations = AffectationSerializer(many=True, read_only=True)

    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'affectations']
        projet = serializers.CharField(source= Projet.nomProjet)


class UserCreateSerializer(serializers.ModelSerializer):
    affectations = AffectationSerializer(many=True, required=False)

    class Meta:
        model = CustomUser
        fields = ['username', 'email', 'password', 'affectations']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        affectations_data = validated_data.pop('affectations', [])
        user = CustomUser.objects.create_user(**validated_data)
        for aff in affectations_data:
            Affectation.objects.create(user=user, **aff)
        return user



class ProjetSerializer(serializers.ModelSerializer):
    ppls = serializers.SlugRelatedField(
        many=True, slug_field='username', queryset=User.objects.all()
    )
    valideurs = serializers.SlugRelatedField(
        many=True, slug_field='username', queryset=User.objects.all()
    )
    consultants = serializers.SlugRelatedField(
        many=True, slug_field='username', queryset=User.objects.all()
    )

    class Meta:
        model = Projet
        fields = ['id', 'nomProjet', 'architectures', 'motorisations', 'nombreVehicules', 'ppls', 'valideurs', 'consultants']



class ProjetSimpleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Projet
        fields = ['id', 'nomProjet', 'architectures', 'motorisations', 'nombreVehicules']




class FichierGammeSerializer(serializers.ModelSerializer):
    projet_id = serializers.IntegerField(source='projet.id', read_only=True)
    projet_nom = serializers.CharField(source='projet.nomProjet', read_only=True)

    class Meta:
        model = FichierGamme
        fields = ['id', 'nom_original', 'fichier', 'date_import', 'projet_id', 'projet_nom', 'est_validee']


class BesoinTechniqueSerializer(serializers.ModelSerializer):
    class Meta:
        model = BesoinTechnique
        fields = '__all__'        

class ConfigurationBesoinSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConfigurationBesoin
        fields = '__all__'


class BlocResultatSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlocResultat
        fields = ['id', 'titre_bloc', 'resultat', 'commentaires', 'date_sauvegarde', 'lignes']


class LigneBlocSerializer(serializers.ModelSerializer):
    class Meta:
        model = LigneBloc
        fields = ['id', 'numero_ligne', 'resultat', 'commentaires', 'date_sauvegarde']



class CommentaireGammeSerializer(serializers.ModelSerializer):
    auteur_username = serializers.CharField(source='auteur.username', read_only=True)

    class Meta:
        model = CommentaireGamme
        fields = ['id', 'auteur', 'auteur_username', 'texte', 'date_creation', 'fichier']
        read_only_fields = ['auteur', 'date_creation']