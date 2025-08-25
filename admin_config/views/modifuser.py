from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from admin_config.models import CustomUser as User, Affectation, Projet
from admin_config.permissions import IsAdminUserOnly
from admin_config.serializers import CustomUserUpdateSerializer

@api_view(['PUT'])
@permission_classes([IsAuthenticated, IsAdminUserOnly])
def modifier_utilisateur(request, user_id):
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response({'detail': 'Utilisateur non trouvé'}, status=status.HTTP_404_NOT_FOUND)

    # Log des données reçues pour debug
    print("Données reçues:", request.data)

    serializer = CustomUserUpdateSerializer(user, data=request.data, partial=True)
    
    if serializer.is_valid():
        try:
            serializer.save()
            return Response({
                'message': 'Utilisateur modifié avec succès',
                'data': serializer.data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            print("Erreur lors de la sauvegarde:", str(e))
            return Response(
                {'detail': f"Erreur serveur: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    else:
        print("Erreurs de validation:", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)