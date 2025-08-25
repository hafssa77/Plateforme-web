import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, ChevronLeft, Check, X } from 'lucide-react';
import { ACCESS_TOKEN } from '../constants';

const GammeImporteValideur = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [gammes, setGammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [besoins, setBesoins] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [gammeSelectionnee, setGammeSelectionnee] = useState(null);

  useEffect(() => {
    fetchGammes();
  }, [id]);

  const fetchGammes = async () => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`http://localhost:8000/admin_config/projets/${id}/gammes/list/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setGammes(data);
      } else {
        setError("Erreur lors du chargement des gammes importées");
      }
    } catch (err) {
      setError("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  const handleValidation = (gammeId) => {
    navigate(`/newgamme/${gammeId}`);
  };

  const handleAfficherBesoins = async (gammeId) => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    try {
      const response = await fetch(`http://localhost:8000/admin_config/gamme/${gammeId}/besoins/list/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setBesoins(data);
        setGammeSelectionnee(gammeId);
        setShowModal(true);
      } else {
        alert("Erreur lors du chargement des besoins techniques");
      }
    } catch (error) {
      alert("Erreur réseau lors du chargement des besoins techniques");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-50 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-5xl bg-white rounded-xl shadow-md p-6 max-h-[90vh] overflow-y-auto">
        <header className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            <ChevronLeft className="w-5 h-5 mr-2" />
            Retour
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Gammes à valider</h1>
          <div className="w-5 h-5" />
        </header>

        {loading ? (
          <p className="text-gray-500 text-center">Chargement...</p>
        ) : error ? (
          <p className="text-red-500 text-center">{error}</p>
        ) : gammes.length === 0 ? (
          <p className="text-gray-500 text-center">Aucune gamme importée pour ce projet.</p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              {gammes.length} gamme{gammes.length !== 1 ? 's' : ''} importée{gammes.length !== 1 ? 's' : ''}
            </p>

            {gammes.map((gamme) => (
              <div
                key={gamme.id}
                className="p-4 border border-gray-200 rounded-lg shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <FileText className="text-blue-500 w-6 h-6" />
                    {String(gamme.est_validee) === 'true' ? (
                      <Check className="absolute -top-2 -right-2 text-green-500 bg-white rounded-full p-0.5" size={18} />
                    ) : (
                      <X className="absolute -top-2 -right-2 text-red-500 bg-white rounded-full p-0.5" size={18} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center">
                      <p 
                        className="text-sm font-medium text-blue-600 hover:underline cursor-pointer"
                        onClick={() => navigate(`/visualiser/${gamme.id}`)}
                      >
                        {gamme.nom_original}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500">
                      Importée le : {new Date(gamme.date_import).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">Projet : {gamme.projet_nom}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <button
                    onClick={() => handleValidation(gamme.id)}
                    className="text-sm text-green-600 hover:underline font-semibold"
                  >
                    Commencer la validation
                  </button>
                  <button
                    onClick={() => handleAfficherBesoins(gamme.id)}
                    className="text-sm text-blue-600 hover:underline font-semibold"
                  >
                    Besoins techniques
                  </button>
                </div> 
              </div>
            ))}
          </div>
        )}

        {/* Modal Besoins Techniques */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl relative">
              <h2 className="text-xl font-bold mb-4 text-center">Besoins techniques</h2>
              {besoins.length > 0 ? (
                <ul className="space-y-3 mb-4">
                  {besoins.map((besoin, index) => (
                    <li key={index} className="border p-3 rounded bg-gray-50">
                      <p><strong>Boîtiers :</strong> {besoin.boitiers}</p>
                      <p><strong>Piste :</strong> {besoin.piste}</p>
                      <p><strong>Nombre de jours :</strong> {besoin.nb_jours}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-center">Aucun besoin technique pour cette gamme.</p>
              )}
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-2 right-3 text-gray-500 hover:text-gray-800 text-2xl leading-none p-1"
              >
                ×
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GammeImporteValideur;
