from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import openpyxl
from admin_config.models import FichierGamme, BlocResultat, LigneBloc
import os
from django.conf import settings
from django.http import FileResponse

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from datetime import datetime

@api_view(['GET'])
def nouvel_gamme(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(id=gamme_id)
        file_path = gamme.fichier.path

        wb = openpyxl.load_workbook(file_path, data_only=True)
        ws = wb.active

        header_row = list(ws.iter_rows(min_row=7, max_row=7, values_only=True))[0]

        colonnes_voulues = [
            "Nom (Steps)",
            "Désignation EN",
            "Désignation EN(EV/STEX)",
            "Description(STEP)",
            "Résultat attendu (Exigence)",
            "Résultat mesuré (Résultats)",
            "Commentaire (Résultats)",
            "Image  (Média)",
            "ETAT"
        ]

        index_colonnes = {}
        for i, nom in enumerate(header_row):
            if nom in colonnes_voulues:
                index_colonnes[nom] = i

        col_apres = "Commentaire (Résultats)"
        insertion_index = list(index_colonnes).index(col_apres)

        champs_custom = ['OK', 'NOK', 'NOK mineur', 'A_coter', 'Non_coté']
        colonnes_avant = colonnes_voulues[:insertion_index]
        colonnes_apres = colonnes_voulues[insertion_index:]
        colonnes_finales = colonnes_avant + champs_custom + colonnes_apres

        data = []
        blocs = []
        current_bloc = None
        bloc_index = 0

        for row_num, row in enumerate(ws.iter_rows(min_row=8), start=8):
            ligne_donnee = []
            ligne_couleur = "#FFFFFF"
            ligne_temp = []

            # Détection de la couleur de fond
            first_cell = row[0]
            fill = first_cell.fill
            if fill and fill.fill_type == 'solid':
                fg_color = fill.fgColor
                if fg_color and fg_color.type == 'rgb' and fg_color.rgb:
                    ligne_couleur = f"#{fg_color.rgb[-6:]}"

            # Détection des blocs (lignes bleues)
            if ligne_couleur.upper() == "#87CEFA":
                if current_bloc is not None:
                    blocs.append(current_bloc)
                
                current_bloc = {
                    'id': bloc_index,
                    'start_row': row_num,
                    'end_row': None,
                    'rows': [],
                    'title': row[index_colonnes["Nom (Steps)"]].value if "Nom (Steps)" in index_colonnes else f"EV {bloc_index + 1}"
                }
                bloc_index += 1

            for col in colonnes_voulues:
                if col in index_colonnes:
                    cell = row[index_colonnes[col]]
                    value = cell.value
                    is_comment = col == "Commentaire (Résultats)"
                    ligne_temp.append({
                        'value': value,
                        'color': ligne_couleur,
                        'type': 'text',
                        'editable': is_comment and ligne_couleur.upper() == "#A9D08E",
                        'field': col,
                        'is_comment': is_comment
                    })
                else:
                    ligne_temp.append({
                        'value': None,
                        'color': ligne_couleur,
                        'type': 'text',
                        'editable': False,
                        'field': col,
                        'is_comment': False
                    })

            if ligne_couleur.upper() == "#A9D08E":
                custom_cells = [{'value': False, 'color': ligne_couleur, 'type': 'checkbox', 'field': champ} for champ in champs_custom]
            else:
                custom_cells = [{'value': None, 'color': ligne_couleur, 'type': 'text', 'field': champ, 'editable': False} for champ in champs_custom]

            ligne_donnee = (
                ligne_temp[:insertion_index] +
                custom_cells +
                ligne_temp[insertion_index:]
            )

            if current_bloc is not None:
                current_bloc['rows'].append(ligne_donnee)

        if current_bloc is not None:
            blocs.append(current_bloc)

        return Response({
            'blocs': blocs,
            'colonnes': colonnes_finales,
            'champs_custom': champs_custom,
        })

    except FichierGamme.DoesNotExist:
        return Response({'error': 'Fichier introuvable'}, status=404)
    
    



@api_view(['PATCH'])
def valider_gamme(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(pk=gamme_id)

        # Lire le fichier Excel
        file_path = gamme.fichier.path
        wb = openpyxl.load_workbook(file_path, data_only=True)
        ws = wb.active

        header_row = list(ws.iter_rows(min_row=7, max_row=7, values_only=True))[0]
        index_nom_step = header_row.index("Nom (Steps)") if "Nom (Steps)" in header_row else None
        if index_nom_step is None:
            return Response({'error': 'Colonne "Nom (Steps)" non trouvée dans le fichier Excel.'}, status=400)

        blocs_excel = []
        bloc_index = 0
        for row_num, row in enumerate(ws.iter_rows(min_row=8), start=8):
            ligne_couleur = "#FFFFFF"
            cell = row[0]
            fill = cell.fill
            if fill and fill.fill_type == 'solid':
                fg_color = fill.fgColor
                if fg_color and fg_color.type == 'rgb' and fg_color.rgb:
                    ligne_couleur = f"#{fg_color.rgb[-6:]}"

            if ligne_couleur.upper() == "#87CEFA":  # Lignes bleues = début de bloc
                titre_bloc = row[index_nom_step].value or f"Bloc {bloc_index+1}"
                blocs_excel.append(titre_bloc)
                bloc_index += 1

        # Vérifie les blocs enregistrés
        blocs_resultats = BlocResultat.objects.filter(fichier=gamme)
        titres_blocs_resultats = set(blocs_resultats.values_list('titre_bloc', flat=True))

        # Vérifie si tous les titres extraits de l’Excel sont dans les résultats
        blocs_manquants = [titre for titre in blocs_excel if titre not in titres_blocs_resultats]

        if blocs_manquants:
            return Response({
                'error': 'Tous les blocs ne sont pas encore évalués.',
                'blocs_non_evalues': blocs_manquants
            }, status=400)

        # Tous les blocs sont évalués
        gamme.est_validee = True
        gamme.save()
        return Response({'message': 'Gamme validée ✅', 'est_validee': True}, status=200)

    except FichierGamme.DoesNotExist:
        return Response({'error': 'Gamme non trouvée'}, status=404)

    except Exception as e:
        return Response({'error': str(e)}, status=500)


    
        


@api_view(['POST'])
def sauvegarder_resultats_blocs(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(pk=gamme_id)
        data = request.data.get('blocs', [])

        priorite = {
            'Non_coté': 0,
            'OK': 1,
            'NOK mineur': 2,
            'NOK': 3,
            'A_coter': 4
        }

        for bloc in data:
            titre = bloc.get('titre_bloc')
            lignes = bloc.get('lignes', [])

            # Déterminer le "pire" résultat dans le bloc
            worst_result = 'Non_coté'
            commentaires_bloc = []

            for ligne in lignes:
                for champ in ['OK', 'NOK', 'NOK mineur', 'A_coter', 'Non_coté']:
                    if ligne.get(champ) == True:
                        if priorite[champ] > priorite[worst_result]:
                            worst_result = champ
                        resultat_ligne = champ
                        break
                else:
                    resultat_ligne = 'Non_coté'

                commentaire_ligne = ligne.get('Commentaire (Résultats)', '')
                commentaires_bloc.append(commentaire_ligne)

            # Sauvegarde du bloc
            bloc_obj, created = BlocResultat.objects.update_or_create(
                fichier=gamme,
                titre_bloc=titre,
                defaults={
                    'resultat': worst_result,
                    'commentaires': commentaires_bloc
                }
            )

            bloc_obj.lignes.all().delete()

            # Sauvegarde de chaque ligne
            for i, ligne in enumerate(lignes):
                for champ in ['OK', 'NOK', 'NOK mineur', 'A_coter', 'Non_coté']:
                    if ligne.get(champ) == True:
                        resultat_ligne = champ
                        break
                else:
                    resultat_ligne = 'Non_coté'

                commentaire_ligne = ligne.get('Commentaire (Résultats)', '')

                LigneBloc.objects.create(
                    bloc=bloc_obj,
                    numero_ligne=f"{i + 1}",
                    resultat=resultat_ligne,
                    commentaires=commentaire_ligne
                )

        return Response({'message': 'Résultats des blocs et lignes sauvegardés avec succès ✅'}, status=200)

    except FichierGamme.DoesNotExist:
        return Response({'error': 'Fichier non trouvé'}, status=404)






@api_view(['GET'])
def generer_fichier_kpi(request, gamme_id):
    try:
        gamme = FichierGamme.objects.get(id=gamme_id)
        blocs = gamme.blocs_resultats.all()

        if not blocs.exists():
            return Response({"message": "Pas de blocs résultats pour cette gamme."}, status=204)

        total_blocs = blocs.count()

        # Compter par type de résultat
        resultats_counts = {
            'OK': 0,
            'NOK': 0,
            'NOK mineur': 0,
            'A_coter': 0,
            'Non_coté': 0,
        }
        dates_validation = []

        for bloc in blocs:
            res = bloc.resultat
            if res in resultats_counts:
                resultats_counts[res] += 1
            else:
                resultats_counts['Non_coté'] += 1

            dates_validation.append(bloc.date_sauvegarde)

        resultats_percent = {
            cle: (val / total_blocs) * 100 for cle, val in resultats_counts.items()
        }

        date_debut = min(dates_validation)
        date_fin = max(dates_validation)

        # Chemin du fichier PDF
        dossier_kpi = os.path.join(settings.MEDIA_ROOT, 'kpi')
        os.makedirs(dossier_kpi, exist_ok=True)
        chemin_pdf = os.path.join(dossier_kpi, f'kpi_gamme_{gamme_id}.pdf')

        # Création du document
        doc = SimpleDocTemplate(chemin_pdf, pagesize=A4)
        styles = getSampleStyleSheet()
        elements = []

        # Titre
        titre = Paragraph(f"<b>KPI - Gamme : {gamme.nom_original}</b>", styles['Title'])
        elements.append(titre)
        elements.append(Spacer(1, 12))

        # Dates et total
        elements.append(Paragraph(f"Nombre total des EVs : <b>{total_blocs}</b>", styles['Normal']))
        elements.append(Paragraph(f"Date de début validation : {date_debut.strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
        elements.append(Paragraph(f"Date de fin validation : {date_fin.strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
        elements.append(Spacer(1, 12))

        # Données pour le tableau
        data = [
            ["Résultat", "Nombre", "Pourcentage", " "],  # 4e colonne pour couleur
        ]
        couleurs = {
            'OK': colors.green,
            'NOK': colors.red,
            'NOK mineur': colors.orange,
            'A_coter': colors.blue,
            'Non_coté': colors.grey,
        }

        for cle in ['OK', 'NOK', 'NOK mineur', 'A_coter', 'Non_coté']:
            nb = resultats_counts[cle]
            pct = f"{resultats_percent[cle]:.2f}%"
            data.append([cle, nb, pct, ""])

        # Création du tableau
        tableau = Table(data, colWidths=[100, 100, 100, 20])
        style_tableau = TableStyle([
            ('BACKGROUND', (0, 0), (-2, 0), colors.lightgrey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.black),
            ('ALIGN', (1, 1), (-2, -1), 'CENTER'),
            ('GRID', (0, 0), (-2, -1), 0.5, colors.black),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ])

        # Coloration des lignes
        for i, cle in enumerate(['OK', 'NOK', 'NOK mineur', 'A_coter', 'Non_coté']):
            ligne = i + 1  # car en-tête = ligne 0
            style_tableau.add('BACKGROUND', (3, ligne), (3, ligne), couleurs[cle])

        tableau.setStyle(style_tableau)
        elements.append(tableau)

        # Générer le PDF
        doc.build(elements)

        return FileResponse(open(chemin_pdf, 'rb'), as_attachment=True, filename=f'kpi_gamme_{gamme_id}.pdf')

    except FichierGamme.DoesNotExist:
        return Response({"error": "Gamme non trouvée."}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=500)@api_view(['GET'])
    
