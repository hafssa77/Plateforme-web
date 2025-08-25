from rest_framework.decorators import api_view, permission_classes
from admin_config.permissions import IsAdminUserOnly, IsPPLUser
from rest_framework.response import Response
from rest_framework import status
from admin_config.models import FichierGamme

@api_view(['DELETE'])
@permission_classes([IsPPLUser])
def delete_gamme(request, Gamme_id):
    try:
        gamme = FichierGamme.objects.get(id=Gamme_id)
        gamme.delete()
        return Response({"message": "Gamme supprimé avec succès"}, status=status.HTTP_204_NO_CONTENT)
    except FichierGamme.DoesNotExist:
        return Response({"error": "Gamme non trouvé"}, status=status.HTTP_404_NOT_FOUND)
