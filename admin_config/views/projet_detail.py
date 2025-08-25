# admin_config/views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from admin_config.models import Projet

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def projet_detail(request, projet_id):
    projet = get_object_or_404(Projet, id=projet_id)

    # Extraction des noms de valideurs et consultants
    valideurs = [f"{user.first_name} {user.last_name}".strip() or user.username for user in projet.valideurs.all()]
    consultants = [f"{user.first_name} {user.last_name}".strip() or user.username for user in projet.consultants.all()]

    data = {
        "id": projet.id,
        "nomProjet": projet.nomProjet,
        "motorisations": projet.motorisations,
        "architectures": projet.architectures,
        "nombreVehicules": projet.nombreVehicules,
        "valideurs": valideurs,
        "consultants": consultants,
    }
    return Response(data)
