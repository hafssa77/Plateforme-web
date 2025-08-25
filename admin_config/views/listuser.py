# admin_config/views.py

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from admin_config.models import CustomUser
from admin_config.serializers import CustomUserSerializer
from admin_config.permissions import IsAdminUserOnly

@api_view(['GET'])
@permission_classes([IsAdminUserOnly])
def list_users(request):
    users = CustomUser.objects.all()
    serializer = CustomUserSerializer(users, many=True)
    return Response(serializer.data)
