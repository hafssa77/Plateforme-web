# admin_config/views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from admin_config.models import FichierGamme, CommentaireGamme
from admin_config.serializers import CommentaireGammeSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def lister_commentaires(request, gamme_id):
    try: 
        fichier = FichierGamme.objects.get(id=gamme_id)
    except FichierGamme.DoesNotExist:
        return Response({"error": "Fichier introuvable"}, status=404)

    commentaires = fichier.commentaires.order_by('date_creation')
    serializer = CommentaireGammeSerializer(commentaires, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ajouter_commentaire(request):
    serializer = CommentaireGammeSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(auteur=request.user)
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)






@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def modifier_commentaire(request, commentaire_id):
    try:
        commentaire = CommentaireGamme.objects.get(id=commentaire_id)
    except CommentaireGamme.DoesNotExist:
        return Response({"error": "Commentaire introuvable"}, status=404)

    if request.user != commentaire.auteur and not request.user.is_staff:
        return Response({"error": "Non autorisé à modifier ce commentaire"}, status=403)

    serializer = CommentaireGammeSerializer(commentaire, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def supprimer_commentaire(request, commentaire_id):
    try:
        commentaire = CommentaireGamme.objects.get(id=commentaire_id)
    except CommentaireGamme.DoesNotExist:
        return Response({"error": "Commentaire introuvable"}, status=404)

    if request.user != commentaire.auteur and not request.user.is_staff:
        return Response({"error": "Non autorisé à supprimer ce commentaire"}, status=403)

    commentaire.delete()
    return Response({"message": "Commentaire supprimé avec succès"}, status=204)
