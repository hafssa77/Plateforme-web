import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, ChevronLeft, Trash2, BarChart } from 'lucide-react';
import { ACCESS_TOKEN } from '../constants';

const GammeImporte = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [gammes, setGammes] = useState([]);
  const [architectures, setArchitectures] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generatingKpi, setGeneratingKpi] = useState(null);
  const [generatingPlm, setGeneratingPlm] = useState(null);


  useEffect(() => {
    fetchGammes();
    fetchConfigs();
  }, [id]);

  const fetchGammes = async () => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      const response = await fetch(`http://localhost:8000/admin_config/projets/${id}/gammes/list/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        const enrichedGammes = data.map(gamme => ({
          ...gamme,
          selectedArchi: '',
          selectedProc: '',
        }));
        setGammes(enrichedGammes);
      }
    } catch (err) {
      console.error("Erreur chargement gammes");
    }
  };

  const fetchConfigs = async () => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    try {
      const res = await fetch(`http://localhost:8000/admin_config/listconfig/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const archs = [...new Set(data.map((item) => item.Architecture))];
        const procs = [...new Set(data.map((item) => item.Procedure))];
        setArchitectures(archs.map((nom, index) => ({ id: index + 1, nom })));
        setProcedures(procs.map((nom, index) => ({ id: index + 1, nom })));
      }
    } catch (err) {
      console.error("Erreur chargement des configurations");
    }
  };

  const handleAcceder = async (gammeId, archiId, procId) => {
    if (!archiId || !procId) {
      alert("Veuillez sélectionner une procédure et une fonction");
      return;
    }

    setLoading(true);
    const token = localStorage.getItem(ACCESS_TOKEN);
    
    try {
      const response = await fetch(`http://localhost:8000/admin_config/listconfig/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.ok) {
        const configs = await response.json();
        const selectedArchi = architectures.find(a => a.id == archiId)?.nom;
        const selectedProc = procedures.find(p => p.id == procId)?.nom;
        
        const config = configs.find(c => 
          c.Architecture === selectedArchi && 
          c.Procedure === selectedProc
        );

        navigate(`/BesoinTech/${gammeId}`, {
          state: {
            besoins: config ? {
              boitiers: config.Boitiers,
              piste: config.Piste,
              nb_jours: config.Nombre_jours
            } : null,
            archi: selectedArchi,
            proc: selectedProc
          }
        });
      }
    } catch (err) {
      console.error("Erreur lors de la récupération des configurations", err);
      navigate(`/BesoinTech/${gammeId}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (gammeId) => {
  const token = localStorage.getItem(ACCESS_TOKEN);
  if (!token) {
    navigate('/login');
    return;
  }

  if (!window.confirm("Voulez-vous vraiment supprimer cette gamme ?")) {
    return;
  }

  try {
    const response = await fetch(`http://localhost:8000/deletegamme/${gammeId}/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.ok) {
      setGammes(prev => prev.filter(g => g.id !== gammeId));
      alert("Gamme supprimée avec succès.");
    } else {
      alert("Erreur lors de la suppression de la gamme.");
    }
  } catch (error) {
    console.error("Erreur suppression gamme:", error);
    alert("Erreur réseau ou serveur lors de la suppression.");
  }
};


  const handleKpi = async (gammeId) => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    setGeneratingKpi(gammeId);
    try {
      const response = await fetch(`http://localhost:8000/admin_config/kpi/${gammeId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `kpi_gamme_${gammeId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      } else {
        alert("Erreur lors de la génération du fichier KPI.");
      }
    } catch (error) {
      console.error("Erreur KPI :", error);
    } finally {
      setGeneratingKpi(null);
    }
  };
  const handleGeneratePlm = async (gammeId) => {
  const token = localStorage.getItem(ACCESS_TOKEN);
  setGeneratingPlm(gammeId);
  try {
    const response = await fetch(`http://localhost:8000/admin_config/generer-plm/`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fichier_id: gammeId })
    });

    if (response.ok) {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/vnd.ms-excel')) {
        const contentDisposition = response.headers.get('content-disposition');
        let filename = `gamme_resultat_${gammeId}.xlsm`;
        
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="(.+)"/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }

        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        
        window.URL.revokeObjectURL(downloadUrl);
        a.remove();
      } else {
        const errorData = await response.json();
        alert("Erreur lors de la génération: " + (errorData.error || 'Inconnue'));
      }
    } else {
      try {
        const errorData = await response.json();
        alert("Erreur: " + (errorData.error || response.statusText));
      } catch {
        alert("Erreur: " + response.statusText);
      }
    }
  } catch (error) {
    console.error("Erreur PLM :", error);
    alert("Erreur réseau lors de la génération");
  } finally {
    setGeneratingPlm(null);
  }
};


  return (
    <div className="fixed inset-0 bg-gray-50 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-5xl bg-white rounded-xl shadow-md p-6 max-h-[90vh] overflow-y-auto">
        <header className="flex items-center justify-between mb-6">
          <button onClick={() => navigate(-1)} className="flex items-center text-blue-600 hover:text-blue-800">
            <ChevronLeft className="w-5 h-5 mr-2" /> Retour
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Gammes importées</h1>
          <div className="w-5 h-5" />
        </header>

        <div className="space-y-4">
          {gammes.map((gamme) => (
            <div key={gamme.id} className="p-4 border border-gray-200 rounded-lg shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-4">
                <FileText className="text-blue-500 w-6 h-6" />
                <div>
                  <p className="text-sm font-medium text-blue-600 hover:underline cursor-pointer"
                    onClick={() => navigate(`/visualiser/${gamme.id}`)}>
                    {gamme.nom_original}
                  </p>
                  <p className="text-xs text-gray-500">
                    Importée le: {new Date(gamme.date_import).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">Projet: {gamme.projet_nom}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 items-center">
                <select
                  value={gamme.selectedArchi}
                  onChange={(e) => setGammes(prev => prev.map(g => 
                    g.id === gamme.id ? {...g, selectedArchi: e.target.value} : g
                  ))}
                  className="border rounded p-1 text-sm"
                >
                  <option value="">Procédure</option>
                  {architectures.map((archi) => (
                    <option key={archi.id} value={archi.id}>{archi.nom}</option>
                  ))}
                </select>

                <select
                  value={gamme.selectedProc}
                  onChange={(e) => setGammes(prev => prev.map(g => 
                    g.id === gamme.id ? {...g, selectedProc: e.target.value} : g
                  ))}
                  className="border rounded p-1 text-sm"
                >
                  <option value="">Fonction</option>
                  {procedures.map((proc) => (
                    <option key={proc.id} value={proc.id}>{proc.nom}</option>
                  ))}
                </select>

                <button
                  onClick={() => handleAcceder(gamme.id, gamme.selectedArchi, gamme.selectedProc)}
                  className="text-sm text-blue-600 hover:underline"
                  disabled={loading}
                >
                  {loading ? 'Chargement...' : 'Accéder'}
                </button>

                <button
                  onClick={() => handleDelete(gamme.id)}
                  className="text-sm text-red-500 hover:underline flex items-center"
                >
                  <Trash2 className="w-4 h-4 mr-1" /> 
                </button>

                <button
                  onClick={() => handleKpi(gamme.id)}
                  className="text-sm text-green-600 hover:underline flex items-center"
                  disabled={generatingKpi === gamme.id}
                >
                  <BarChart className="w-4 h-4 mr-1" />
                  {generatingKpi === gamme.id ? "Génération..." : "KPI"}
                </button>
                <button
  onClick={() => handleGeneratePlm(gamme.id)}
  className="text-sm text-blue-900 hover:underline flex items-center"
>
  PLM
</button>

              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GammeImporte;
