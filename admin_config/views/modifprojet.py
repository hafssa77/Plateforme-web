# admin_config/views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from admin_config.models import Projet
from admin_config.serializers import ProjetSerializer
from admin_config.permissions import IsAdminUserOnly

@api_view(['PUT'])
@permission_classes([IsAdminUserOnly])
def modifier_projet(request, Projet_id):
    try:
        projet = Projet.objects.get(pk=Projet_id)
    except Projet.DoesNotExist:
        return Response({'error': 'Projet non trouvé'}, status=status.HTTP_404_NOT_FOUND)

    serializer = ProjetSerializer(projet, data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'message': 'Projet modifié avec succès'})
    else:
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
