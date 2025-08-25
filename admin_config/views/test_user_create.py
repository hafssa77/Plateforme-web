from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
import json
from admin_config.permissions import IsAdminUserOnly
from rest_framework.decorators import api_view, permission_classes


@csrf_exempt
@permission_classes([IsAdminUserOnly])

def create_user_test(request):
    if request.method == "POST":
        data = json.loads(request.body)
        return JsonResponse({"message": "Utilisateur reçu", "data": data})
    return JsonResponse({"error": "Méthode non autorisée"}, status=405)
