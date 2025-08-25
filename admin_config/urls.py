from django.urls import path
from admin_config.views.dash import dash 
from admin_config.views.createuseracc import create_user  
from admin_config.views.test_user_create import create_user_test
from admin_config.views.listuser import list_users
from admin_config.views.modifuser import modifier_utilisateur
from admin_config.views.suprimuser import delete_user
from admin_config.views.createproject import createproject
from admin_config.views.listeprojet import ListProjet
from admin_config.views.suprimprojet import delete_projet
from admin_config.views.modifprojet import modifier_projet
from admin_config.views.ppl_dashboard import ppl_dashboard
from admin_config.views.projet_detail import projet_detail
from admin_config.views.importgamme import UploadGammeAPIView, GammesDuProjetAPIView
from admin_config.views.suprimgamme import delete_gamme
from admin_config.views.openexcel import visualiser_excel, recuperer_gamme
from admin_config.views.besointech import enregistrer_besoins, get_besoins_techniques
from admin_config.views.Valideur_dash import valideur_dashboard
from admin_config.views.extractgamme import nouvel_gamme, valider_gamme, sauvegarder_resultats_blocs, generer_fichier_kpi
from admin_config.views.createconfig import create_configuration, get_configurations, update_configuration, delete_configuration, get_unique_archi_proc
from admin_config.views.gammePLM import generer_fichier_plm_api
from admin_config.views.commentaire import lister_commentaires, ajouter_commentaire,modifier_commentaire,supprimer_commentaire

 
urlpatterns = [
    path('admindash/', dash, name='admin-dashboard'),
    path('create-user/', create_user, name='create-user'),
    path('test-create-user/', create_user_test, name='test-create-user'),
    path('listuser/', list_users, name='listeutilisateur'),
    path('modifuser/<int:user_id>/', modifier_utilisateur, name='modifierutilisateur'),
    path('deleteuser/<int:user_id>/', delete_user, name='supprimerutilisateur'),
    path('createproject/', createproject, name='creerprojet'),
    path('listprojet/', ListProjet.as_view(), name='ListeProjet'),
    path('deleteprojet/<int:Projet_id>/', delete_projet, name='supprimerprojet'),
    path('modifprojet/<int:Projet_id>/', modifier_projet, name='modifierprojet'),
    path('ppldash/', ppl_dashboard, name='ppl_dashboard'),
    path('detail/<int:projet_id>/', projet_detail, name='projet_detail'),
    path('projets/<int:projet_id>/gammes/', UploadGammeAPIView.as_view(), name='upload-gamme'),
    path('projets/<int:projet_id>/gammes/list/', GammesDuProjetAPIView.as_view(), name='liste-gammes'),
    path('deletegamme/<int:Gamme_id>/', delete_gamme, name='supprimergamme'),
    path('gamme/<int:gamme_id>/open/', visualiser_excel, name='ouvrir_excel'),
    path('gamme/<int:gamme_id>/besoins/', enregistrer_besoins, name='enregistrer_besoins'),
    path('gamme/<int:gamme_id>/', recuperer_gamme, name='recuperer_gamme'),
    path('valideurdash/', valideur_dashboard, name='Valideur_dashboard'),
    path('newgamme/<int:gamme_id>/', nouvel_gamme, name='extractgamme'),
    path('createconfig/', create_configuration, name='creerconfigurationbesoin'),
    path('listconfig/', get_configurations, name='list_config'),
    path('updateconfig/<int:pk>/', update_configuration),
    path('deleteconfig/<int:pk>/', delete_configuration),
    path('pairconfig/', get_unique_archi_proc),
    path('gamme/<int:gamme_id>/besoins/list/', get_besoins_techniques, name='get_besoins_techniques'),
    path('gammes/<int:gamme_id>/valider/', valider_gamme, name='valider_gamme'),
    path('gammes/<int:gamme_id>/resultatEV/', sauvegarder_resultats_blocs),
    path('kpi/<int:gamme_id>/', generer_fichier_kpi, name='generer_fichier_kpi'),
    path('generer-plm/', generer_fichier_plm_api, name='generer_fichier_plm_api'),
    path('commentaires/<int:gamme_id>/', lister_commentaires, name='lister_commentaires'),
    path('commentaires/ajouter/', ajouter_commentaire, name='ajouter_commentaire'),
    path('commentaires/modifier/<int:commentaire_id>/', modifier_commentaire, name='modifier_commentaire'),
    path('commentaires/supprimer/<int:commentaire_id>/', supprimer_commentaire, name='supprimer_commentaire'),


]
