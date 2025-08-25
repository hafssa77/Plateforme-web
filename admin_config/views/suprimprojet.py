from rest_framework.decorators import api_view, permission_classes
from admin_config.permissions import IsAdminUserOnly
from rest_framework.response import Response
from rest_framework import status
from admin_config.models import Projet

@api_view(['DELETE'])
@permission_classes([IsAdminUserOnly])
def delete_projet(request, Projet_id):
    try:
        projet = Projet.objects.get(id=Projet_id)
        projet.delete()
        return Response({"message": "Projet supprimé avec succès"}, status=status.HTTP_204_NO_CONTENT)
    except Projet.DoesNotExist:
        return Response({"error": "Projet non trouvé"}, status=status.HTTP_404_NOT_FOUND)
