# views.py
from rest_framework.decorators import api_view
from rest_framework.response import Response
from admin_config.models import FichierGamme, BesoinTechnique
from admin_config.serializers import BesoinTechniqueSerializer

@api_view(['POST'])
def enregistrer_besoins(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(id=gamme_id)
    except FichierGamme.DoesNotExist:
        return Response({"error": "Gamme introuvable"}, status=404)

    data = request.data.copy()
    data['gamme'] = gamme.id

    serializer = BesoinTechniqueSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)
 




@api_view(['GET'])
def get_besoins_techniques(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(id=gamme_id)
    except FichierGamme.DoesNotExist:
        return Response({"error": "Gamme introuvable"}, status=404)

    besoins = BesoinTechnique.objects.filter(gamme=gamme)
    serializer = BesoinTechniqueSerializer(besoins, many=True)
    return Response(serializer.data)