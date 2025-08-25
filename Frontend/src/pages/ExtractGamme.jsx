import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ACCESS_TOKEN } from '../constants';
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react';

const VueSimplifiee = () => {
  const { gammeId } = useParams();
  const navigate = useNavigate();
  const [blocs, setBlocs] = useState([]);
  const [currentBlocIndex, setCurrentBlocIndex] = useState(0);
  const [colonnes, setColonnes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gammeValidee, setGammeValidee] = useState(false);
  const [gammeNom, setGammeNom] = useState('');
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [commentaires, setCommentaires] = useState([]);
  const [nouveauCommentaire, setNouveauCommentaire] = useState('');
  const [texteEdition, setTexteEdition] = useState('');


  const localKey = `blocsCheckedState_${gammeId}`; 

  const chargerCommentaires = async () => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    try {
      const response = await fetch(`http://localhost:8000/admin_config/commentaires/${gammeId}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCommentaires(data);
      }
    } catch (err) {
      console.error("Erreur chargement commentaires", err);
    }
  };

  const ajouterCommentaire = async () => {
    if (!nouveauCommentaire.trim()) return;
    
    const token = localStorage.getItem(ACCESS_TOKEN);
    try {
      const response = await fetch('http://127.0.0.1:8000/admin_config/commentaires/ajouter/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          fichier: gammeId,
          texte: nouveauCommentaire
        })
      });
      
      if (response.ok) {
        setNouveauCommentaire('');
        chargerCommentaires();
      }
    } catch (err) {
      console.error("Erreur ajout commentaire", err);
    }
  };


const activerEditionCommentaire = (commentaire) => {
    setEditionCommentaire(commentaire.id);
    setTexteEdition(commentaire.texte);
  };

  const sauvegarderEditionCommentaire = async () => {
    if (!texteEdition.trim()) {
      setError("Le commentaire ne peut pas être vide");
      return;
    }

    const token = localStorage.getItem(ACCESS_TOKEN);
    try {
      const response = await fetch(`http://127.0.0.1:8000/admin_config/commentaires/modifier/${editionCommentaire}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          texte: texteEdition,
        })
      });

      if (response.ok) {
        setEditionCommentaire(null);
        setTexteEdition('');
        chargerCommentaires();
        setSuccess("Commentaire modifié avec succès");
      }
    } catch (err) {
      console.error("Erreur modification commentaire", err);
      setError("Erreur lors de la modification du commentaire");
    }
  };
  
  const handleDeleteComment = async (commentaireId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce commentaire ?")) return;

    const token = localStorage.getItem(ACCESS_TOKEN);
    try {
      const response = await fetch(`http://127.0.0.1:8000/admin_config/commentaires/supprimer/${commentaireId}/`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        chargerCommentaires();
        setSuccess("Commentaire supprimé avec succès");
      }
    } catch (err) {
      console.error("Erreur suppression commentaire", err);
      setError("Erreur lors de la suppression du commentaire");
    }
  };

  useEffect(() => {
    const fetchGammeInfo = async () => {
      const token = localStorage.getItem(ACCESS_TOKEN);
      try {
        const response = await fetch(`http://localhost:8000/admin_config/gamme/${gammeId}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setGammeNom(data.nom_original);
          setGammeValidee(data.est_validee);
        }
      } catch (err) {
        console.error("Erreur chargement info gamme", err);
      }
    };

    fetchGammeInfo();
    chargerCommentaires();
  }, [gammeId]);

  useEffect(() => {
    const savedIndex = localStorage.getItem(`lastBlocIndex_${gammeId}`);
    if (savedIndex) {
      setCurrentBlocIndex(Number(savedIndex));
    }
  }, [gammeId]);

  useEffect(() => {
    const fetchData = async () => {
      const accessToken = localStorage.getItem(ACCESS_TOKEN);
      if (!accessToken) return;

      try {
        const response = await fetch(`http://localhost:8000/admin_config/gamme/${gammeId}/`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) return;

        const gammeData = await response.json();
        const realId = gammeData.id;

        const res = await fetch(`http://localhost:8000/admin_config/newgamme/${realId}/`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        const data = await res.json();
        let fetchedBlocs = data.blocs;
        const savedState = localStorage.getItem(localKey);

        if (savedState) {
          const parsedState = JSON.parse(savedState);
          fetchedBlocs = fetchedBlocs.map((bloc, blocIndex) => {
            const savedBloc = parsedState[blocIndex];
            if (!savedBloc) return bloc;

            return {
              ...bloc,
              rows: bloc.rows.map((row, rowIndex) => {
                const savedRow = savedBloc.rows?.[rowIndex];
                if (!savedRow) return row;

                return row.map((cell, cellIndex) => {
                  if (cell.type === 'checkbox') {
                    const savedValue = savedRow.find(c => c.field === cell.field)?.value;
                    return { ...cell, value: savedValue ?? false };
                  }
                  if (cell.field === "Commentaire (Résultats)") {
                    const savedComment = savedRow.find(c => c.field === "Commentaire (Résultats)")?.value;
                    return { ...cell, value: savedComment ?? cell.value };
                  }
                  return cell;
                });
              })
            };
          });
        }

        setBlocs(fetchedBlocs);
        setColonnes(data.colonnes || []);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchData();
  }, [gammeId]);

  useEffect(() => {
    if (blocs.length > 0) {
      localStorage.setItem(`lastBlocIndex_${gammeId}`, currentBlocIndex.toString());
    }
  }, [currentBlocIndex, gammeId, blocs.length]);

  const saveBlocsToLocalStorage = (updatedBlocs) => {
    const toSave = updatedBlocs.map(bloc => ({
      rows: bloc.rows.map(row =>
        row.map(cell => {
          if (cell.type === 'checkbox') {
            return { field: cell.field, value: cell.value };
          }
          if (cell.field === "Commentaire (Résultats)") {
            return { field: cell.field, value: cell.value };
          }
          return {};
        }))
    }));
    localStorage.setItem(localKey, JSON.stringify(toSave));
  };

  const handleCheckboxChange = (rowIndex, field) => {
    setBlocs(prevBlocs => {
      const newBlocs = [...prevBlocs];
      const currentBloc = { ...newBlocs[currentBlocIndex] };

      currentBloc.rows = currentBloc.rows.map((row, idx) => {
        if (idx === rowIndex) {
          return row.map(cell => { 
            if (cell.type === 'checkbox') {
              if (cell.field === field) {
                return { ...cell, value: !cell.value };
              }
              return { ...cell, value: false };
            }
            return cell;
          });
        }
        return row;
      });

      newBlocs[currentBlocIndex] = currentBloc;
      saveBlocsToLocalStorage(newBlocs);
      return newBlocs;
    });
  };

  const handleCommentChange = (rowIndex, value) => {
    setBlocs(prevBlocs => {
      const newBlocs = [...prevBlocs];
      const currentBloc = { ...newBlocs[currentBlocIndex] };

      currentBloc.rows = currentBloc.rows.map((row, idx) => {
        if (idx === rowIndex) {
          return row.map(cell => {
            if (cell.field === "Commentaire (Résultats)") {
              return { ...cell, value };
            }
            return cell;
          });
        }
        return row;
      });

      newBlocs[currentBlocIndex] = currentBloc;
      saveBlocsToLocalStorage(newBlocs);
      return newBlocs;
    });
  };

  const handleNextBloc = () => {
    if (currentBlocIndex < blocs.length - 1) {
      setCurrentBlocIndex(currentBlocIndex + 1);
    }
  };

  const handlePrevBloc = () => {
    if (currentBlocIndex > 0) {
      setCurrentBlocIndex(currentBlocIndex - 1);
    }
  };

  const handleValiderGamme = async () => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    setValidating(true);
    setError(null);
    setSuccess(null);

    try {
      const hasUncheckedBlocs = blocs.some(bloc => {
        return !bloc.rows.some(row => 
          row.some(cell => cell.type === 'checkbox' && cell.value === true)
        );
      });

      if (hasUncheckedBlocs) {
        throw new Error('Tous les blocs doivent avoir au moins un résultat sélectionné');
      }

      const blocsToSave = blocs.map(bloc => {
        const titre_bloc = bloc.title || bloc.titre || 'Bloc sans titre';
        const lignes = bloc.rows.map(row => {
          const ligneObj = {};
          row.forEach(cell => {
            if (cell.type === 'checkbox') {
              ligneObj[cell.field] = cell.value;
            }
            if (cell.field === "Commentaire (Résultats)") {
              ligneObj['Commentaire (Résultats)'] = cell.value;
            }
          });
          return ligneObj;
        });

        return { titre_bloc, lignes };
      });

      const res1 = await fetch(`http://localhost:8000/admin_config/gammes/${gammeId}/resultatEV/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ blocs: blocsToSave })
      });

      if (!res1.ok) {
        throw new Error('Erreur lors de la sauvegarde des résultats');
      }

      const res2 = await fetch(`http://localhost:8000/admin_config/gammes/${gammeId}/valider/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      const result = await res2.json();

      if (res2.ok) {
        setGammeValidee(true);
        setSuccess('Gamme validée avec succès ✅');
        const gammeResponse = await fetch(`http://localhost:8000/admin_config/gamme/${gammeId}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (gammeResponse.ok) {
          const gammeData = await gammeResponse.json();
          setGammeValidee(gammeData.est_validee);
        }
      } else {
        throw new Error(result.error || 'Erreur lors de la validation');
      }
    } catch (err) {
      setError(err.message);
      console.error('Erreur validation:', err);
    } finally {
      setValidating(false);
    }
  };

  if (loading) return <div className="p-4">Chargement...</div>;
  if (blocs.length === 0) return <div className="p-4">Aucun bloc trouvé</div>;

  const currentBloc = blocs[currentBlocIndex];
  const isLastBloc = currentBlocIndex === blocs.length - 1;

  return (
    <div className="relative">
      <div className="fixed top-0 left-0 right-0 bg-white z-10 shadow-md p-4 flex justify-between items-center">
        <button
          onClick={handlePrevBloc}
          disabled={currentBlocIndex === 0}
          className={`flex items-center px-4 py-2 rounded ${currentBlocIndex === 0 ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:bg-blue-50'}`}
        >
          <ChevronLeft className="mr-1" /> Précédent
        </button>

        <div className="flex items-center">
          <h2 className="text-xl font-semibold text-center">
            {currentBloc.title} (EV {currentBlocIndex + 1}/{blocs.length})
          </h2>
          {gammeValidee && (
            <span className="ml-2 text-green-500">
              <Check className="inline" /> Validée
            </span>
          )}
        </div>

        {isLastBloc && !gammeValidee ? (
          <button
            onClick={handleValiderGamme}
            disabled={validating}
            className={`flex items-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 ${validating ? 'opacity-75' : ''}`}
          >
            {validating ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Validation...
              </>
            ) : (
              <>
                <Check className="mr-1" /> Valider la gamme
              </>
            )}
          </button>
        ) : (
          <button
            onClick={handleNextBloc}
            disabled={currentBlocIndex === blocs.length - 1}
            className={`flex items-center px-4 py-2 rounded ${currentBlocIndex === blocs.length - 1 ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:bg-blue-50'}`}
          >
            Suivant <ChevronRight className="ml-1" />
          </button>
        )}
      </div>

      <div className="pt-24 px-4 overflow-x-auto">
        {/* Nouvelle section commentaires */}
<div className="mb-8 p-4 bg-blue-50 rounded-lg border">
  <h3 className="text-lg font-semibold mb-2">Commentaires</h3>
  
  {/* Conteneur des commentaires avec défilement */}
  <div className="space-y-2 mb-0 max-h-40 overflow-y-auto pr-2">
    {commentaires.map(commentaire => (
      <div key={commentaire.id} className="p-2 bg-white rounded border group relative">
        <p className="text-gray-700 text-sm whitespace-pre-wrap pr-8">
          {commentaire.texte}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Par {commentaire.auteur_username} le {new Date(commentaire.date_creation).toLocaleString()}
        </p>
        
        {/* Boutons d'action */}
        <div className="absolute top-1 right-1 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => sauvegarderEditionCommentaire(commentaire.id)}
            className="p-1 text-blue-500 hover:bg-blue-100 rounded"
            title="Modifier"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button 
            onClick={() => handleDeleteComment(commentaire.id)}
            className="p-1 text-red-500 hover:bg-red-100 rounded"
            title="Supprimer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    ))}

    {commentaires.length === 0 && (
      <p className="text-gray-500 italic text-sm">Aucun commentaire pour le moment</p>
    )}
  </div>
  
  {/* Formulaire d'ajout */}
  <div className="mt-4">
    <div className="flex space-x-2">
      <textarea
        value={nouveauCommentaire}
        onChange={(e) => setNouveauCommentaire(e.target.value)}
        className="w-full p-1 border rounded"
        rows="3"
        placeholder="Écrivez votre commentaire ici..."
      />
      <button
        onClick={ajouterCommentaire}
        className="h-fit px-3 py-2 mt-9 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Ajouter
      </button>
    </div>
  </div>
</div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md flex items-center">
            <X className="mr-2" size={18} />

        
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md flex items-center">
            <Check className="mr-2" size={18} />
            {success}
          </div>
        )}

        <div className="mb-4">
          <h3 className="text-lg font-medium">
            {gammeNom} {gammeValidee && <span className="text-green-500">(Validée)</span>}
          </h3>
        </div>

        <table className="w-full text-sm text-left border-collapse">
          <colgroup>
            {colonnes.map((name, idx) => (
              <col key={idx} className={name === "Commentaire (Résultats)" ? "w-[200px]" : ""} />
            ))}
          </colgroup>
          <thead>
            <tr className="bg-gray-00">
              {colonnes.map((name, idx) => (
                <th key={idx} className="border px-2 py-1">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentBloc.rows.map((row, rowIndex) => {
              const rowColor = row[0]?.color || '#FFFFFF';
              const isLigneVerte = rowColor.toUpperCase() === "#A9D08E";
              
              return (
                <tr key={rowIndex} style={{ backgroundColor: rowColor }}>
                  {row.map((cell, colIndex) => {
                    const isCommentCell = cell.field === "Commentaire (Résultats)";
                    const showInput = isCommentCell && isLigneVerte;

                    return (
                      <td key={colIndex} className="border px-2 py-1 text-xs">
                        {cell.type === 'checkbox' ? (
                          <input
                            type="checkbox"
                            checked={!!cell.value}
                            onChange={() => handleCheckboxChange(rowIndex, cell.field)}
                            className="mx-auto block w-5 h-5"
                          />
                        ) : showInput ? (
                          <input
                            type="text"
                            value={cell.value || ''}
                            onChange={(e) => handleCommentChange(rowIndex, e.target.value)}
                            className="w-full p-3"
                            style={{
                              border: 'none',
                              outline: 'none',
                              backgroundColor: 'inherit',
                            }}
                          />
                        ) : (
                          cell.value !== null ? String(cell.value) : ''
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VueSimplifiee;