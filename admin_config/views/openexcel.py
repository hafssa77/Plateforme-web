import openpyxl
from rest_framework.decorators import api_view
from rest_framework.response import Response
from admin_config.models import FichierGamme

@api_view(['GET'])
def visualiser_excel(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(id=gamme_id)
        file_path = gamme.fichier.path

        wb = openpyxl.load_workbook(file_path)
        ws = wb.active

        data = []
        for row in ws.iter_rows():
            row_data = []
            for cell in row:
                value = cell.value
                fill = cell.fill

                color = "#FFFFFF"  # Couleur blanche par défaut

                # Vérifie si une couleur est explicitement définie
                if fill and fill.fill_type == 'solid':
                    fg_color = fill.fgColor
                    if fg_color and fg_color.type == 'rgb' and fg_color.rgb:
                        color = f"#{fg_color.rgb[-6:]}"  

                row_data.append({
                    'value': value,
                    'color': color,
                })
            data.append(row_data)

        return Response({'rows': data})

    except FichierGamme.DoesNotExist:
        return Response({'error': 'Fichier introuvable'}, status=404)



@api_view(['GET'])
def recuperer_gamme(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(id=gamme_id)
        data = {
            'id': gamme.id,
            'nom': gamme.nom_original
        }
        return Response(data)
    except FichierGamme.DoesNotExist:
        return Response({'error': 'Gamme introuvable'}, status=404)
