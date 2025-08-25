# admin_config/views.py

from rest_framework.decorators import api_view, permission_classes
from admin_config.permissions import IsAdminUserOnly
from rest_framework.response import Response
from rest_framework import status
from admin_config.models import CustomUser as User

@api_view(['DELETE'])
@permission_classes([IsAdminUserOnly])
def delete_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
        user.delete()
        return Response({"message": "Utilisateur supprimé avec succès"}, status=status.HTTP_204_NO_CONTENT)
    except User.DoesNotExist:
        return Response({"error": "Utilisateur non trouvé"}, status=status.HTTP_404_NOT_FOUND)
