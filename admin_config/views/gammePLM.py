import os
from openpyxl import load_workbook
from django.conf import settings
from admin_config.models import FichierGamme, BlocResultat, LigneBloc
from django.utils.timezone import now
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.http import HttpResponse
from io import BytesIO


def generer_fichier_plm(fichier_id):
    try:
        fichier = FichierGamme.objects.get(id=fichier_id)
        wb = load_workbook(fichier.fichier.path, keep_vba=True)
        ws = wb.active

        # Configuration
        HEADER_ROW = 7  # Ligne des en-têtes
        COL_DETECTION = 1  # Colonne A pour détection couleur
        
        # Détection des colonnes cibles
        try:
            col_cotation = [cell.value for cell in ws[HEADER_ROW]].index("Cotation (Résultats)") + 1
            col_commentaire = [cell.value for cell in ws[HEADER_ROW]].index("Commentaire (Résultats)") + 1
        except ValueError as e:
            raise Exception(f"Colonne manquante: {str(e)}")

        # Détection des blocs (lignes bleues #87CEFA)
        lignes_bleues = []
        for row in ws.iter_rows(min_row=HEADER_ROW+1):
            cell = row[COL_DETECTION-1]
            if (hasattr(cell.fill, 'fgColor') and 
                hasattr(cell.fill.fgColor, 'rgb') and 
                cell.fill.fgColor.rgb.endswith("87CEFA")):
                lignes_bleues.append(cell.row)

        if not lignes_bleues:
            raise Exception("Aucun bloc détecté (lignes bleues #87CEFA dans colonne A)")

        # Récupération des données depuis la base
        blocs_db = BlocResultat.objects.filter(fichier=fichier).order_by('id')
        
        # Vérification cohérence
        if len(blocs_db) != len(lignes_bleues):
            raise Exception(f"Nombre de blocs incohérent (fichier:{len(lignes_bleues)} vs base:{len(blocs_db)})")

        # Traitement par bloc
        for bloc_idx, (bloc_db, ligne_bleue) in enumerate(zip(blocs_db, lignes_bleues)):
            # Détermination des limites du bloc
            start_row = ligne_bleue  
            end_row = lignes_bleues[bloc_idx+1] if bloc_idx+1 < len(lignes_bleues) else ws.max_row + 1

            # Récupération des lignes pour ce bloc
            lignes_db = LigneBloc.objects.filter(bloc=bloc_db).order_by('numero_ligne')
            
            # Injection des données
            for ligne_db in lignes_db:
                ligne_num = int(ligne_db.numero_ligne)
                excel_row = start_row + ligne_num - 1  # -1 car numero_ligne=1 correspond à start_row
                
                # Vérification des limites
                if excel_row >= end_row:
                    continue
                    
                # Vérification couleur verte (#A9D08E)
                cell_couleur = ws.cell(row=excel_row, column=COL_DETECTION)
                if not (hasattr(cell_couleur.fill, 'fgColor') or not cell_couleur.fill.fgColor.rgb.endswith("A9D08E")):
                    continue
                
                # Écriture des résultats
                ws.cell(row=excel_row, column=col_cotation, value=ligne_db.resultat)
                
                # Gestion des commentaires (liste ou texte)
                commentaire = ligne_db.commentaires
                if isinstance(commentaire, list):
                    commentaire = "\n".join(filter(None, commentaire))
                if commentaire:
                    ws.cell(row=excel_row, column=col_commentaire, value=commentaire)

        # Création du fichier en mémoire
        output = BytesIO()
        wb.save(output)
        output.seek(0)
        
        # Préparation du nom du fichier
        nom_final = f"{os.path.splitext(fichier.nom_original)[0]}_resultats_{now().strftime('%Y%m%d_%H%M')}.xlsm"
        
        return {
            'success': True,
            'file_content': output,
            'file_name': nom_final
        }

    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

@api_view(['POST'])
def generer_fichier_plm_api(request):
    fichier_id = request.data.get('fichier_id')
    if not fichier_id:
        return Response({"error": "ID fichier manquant"}, status=status.HTTP_400_BAD_REQUEST)
    
    result = generer_fichier_plm(fichier_id)
    
    if result['success']:
        response = HttpResponse(
            result['file_content'],
            content_type='application/vnd.ms-excel.sheet.macroEnabled.12'
        )
        response['Content-Disposition'] = f'attachment; filename="{result["file_name"]}"'
        return response
    else:
        return Response({
            "success": False,
            "error": result['error']
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)