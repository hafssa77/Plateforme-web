# views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser
from admin_config.models import FichierGamme, Projet
from admin_config.serializers import FichierGammeSerializer
from rest_framework import status

class UploadGammeAPIView(APIView):
    parser_classes = [MultiPartParser]

    def post(self, request, projet_id):
        projet = Projet.objects.get(id=projet_id)
        fichier = request.FILES['file']
        instance = FichierGamme.objects.create(
            projet=projet,
            fichier=fichier,
            nom_original=fichier.name
        )
        serializer = FichierGammeSerializer(instance)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class GammesDuProjetAPIView(APIView):
    def get(self, request, projet_id):
        fichiers = FichierGamme.objects.filter(projet_id=projet_id)
        serializer = FichierGammeSerializer(fichiers, many=True)
        return Response(serializer.data)
