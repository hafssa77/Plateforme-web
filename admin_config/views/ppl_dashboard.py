from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from admin_config.permissions import IsPPLUser
from admin_config.models import Affectation
from admin_config.serializers import ProjetSimpleSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsPPLUser]) 
def ppl_dashboard(request):
    user = request.user
    affectations = Affectation.objects.filter(user=user, role='PPL')
    projets = [a.projet for a in affectations]
    serializer = ProjetSimpleSerializer(projets, many=True)
    return Response({
        'ppl_user': user.username,
        'projets_assignes': serializer.data
    })
 