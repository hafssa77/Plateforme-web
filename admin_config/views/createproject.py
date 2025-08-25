from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from admin_config.models import Projet, Affectation
from admin_config.serializers import ProjetSerializer
from rest_framework.decorators import api_view, permission_classes
from django.views.decorators.csrf import csrf_exempt
from admin_config.permissions import IsAdminUserOnly



@csrf_exempt 
@api_view(['POST'])  
@permission_classes([IsAdminUserOnly])  


def createproject(request):
    serializer = ProjetSerializer(data=request.data)
    if serializer.is_valid():
        projet = serializer.save()

        for user in projet.ppls.all():
            Affectation.objects.get_or_create(user=user, projet=projet, role="PPL")
        for user in projet.valideurs.all():
            Affectation.objects.get_or_create(user=user, projet=projet, role="VALIDEUR")
        for user in projet.consultants.all():
            Affectation.objects.get_or_create(user=user, projet=projet, role="CONSULTANT")

        return Response(ProjetSerializer(projet).data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)