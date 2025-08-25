
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from admin_config.permissions import IsAdminUserOnly
from rest_framework.permissions import AllowAny

@api_view(['GET'])
@permission_classes([IsAdminUserOnly])
def dash(request):
    return Response({"message": f"Bienvenue, {request.user.username} !"})

