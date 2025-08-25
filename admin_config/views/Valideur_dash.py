from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from admin_config.permissions import IsValideur
from admin_config.models import Affectation
from admin_config.serializers import ProjetSimpleSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsValideur]) 
def valideur_dashboard(request):
    user = request.user
    affectations = Affectation.objects.filter(user=user, role='VALIDEUR')
    projets = [a.projet for a in affectations]
    serializer = ProjetSimpleSerializer(projets, many=True)
    return Response({
        'Valideur_user': user.username,
        'projets_assignes': serializer.data
    })
  