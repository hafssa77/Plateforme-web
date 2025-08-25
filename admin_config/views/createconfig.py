from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.views.decorators.csrf import csrf_exempt
from admin_config.serializers import ConfigurationBesoinSerializer
from admin_config.permissions import IsAdminUserOnly, IsPPLUser, IsAdminOrPPL
from admin_config.models import ConfigurationBesoin
from django.http import JsonResponse

@csrf_exempt
@api_view(['POST'])
@permission_classes([IsAdminUserOnly])
def create_configuration(request):
    serializer = ConfigurationBesoinSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Configuration créée avec succès"}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@csrf_exempt
@api_view(['GET'])
@permission_classes([IsAdminOrPPL])
def get_configurations(request):
    configurations = ConfigurationBesoin.objects.all()
    serializer = ConfigurationBesoinSerializer(configurations, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)



@csrf_exempt
@api_view(['PUT'])
@permission_classes([IsAdminUserOnly])
def update_configuration(request, pk):
    try:
        configuration = ConfigurationBesoin.objects.get(pk=pk)
    except ConfigurationBesoin.DoesNotExist:
        return Response({"error": "Configuration introuvable"}, status=status.HTTP_404_NOT_FOUND)

    serializer = ConfigurationBesoinSerializer(configuration, data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Configuration modifiée avec succès"}, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@csrf_exempt
@api_view(['DELETE'])
@permission_classes([IsAdminUserOnly])
def delete_configuration(request, pk):
    try:
        configuration = ConfigurationBesoin.objects.get(pk=pk)
    except ConfigurationBesoin.DoesNotExist:
        return Response({"error": "Configuration introuvable"}, status=status.HTTP_404_NOT_FOUND)

    configuration.delete()
    return Response({"message": "Configuration supprimée avec succès"}, status=status.HTTP_204_NO_CONTENT)





def get_unique_archi_proc(request):
    configs = ConfigurationBesoin.objects.values('architecture', 'procedure').distinct()
    return JsonResponse(list(configs), safe=False)