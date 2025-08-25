import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { ACCESS_TOKEN } from '../constants';

const BesoinTech = () => {
  const { gammeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [gamme, setGamme] = useState({ id: null, nom: '' });
  const [error, setError] = useState('');
  const [besoins, setBesoins] = useState({
    boitiers: '',
    piste: '',
    nb_jours: ''
  });
  const [configInfo, setConfigInfo] = useState({
    archi: '',
    proc: ''
  });

  useEffect(() => {
    if (location.state?.besoins) {
      setBesoins({
        boitiers: location.state.besoins.boitiers || '',
        piste: location.state.besoins.piste || '',
        nb_jours: location.state.besoins.nb_jours || ''
      });
    }
    
    if (location.state?.archi && location.state?.proc) {
      setConfigInfo({
        archi: location.state.archi,
        proc: location.state.proc
      });
    }

    const token = localStorage.getItem(ACCESS_TOKEN);
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchGamme = async () => {
      try {
        const res = await fetch(`http://localhost:8000/admin_config/gamme/${gammeId}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) throw new Error("Erreur lors du chargement de la gamme");

        const data = await res.json();
        setGamme({ id: data.id, nom: data.nom });
      } catch (err) {
        setError("Erreur de chargement: " + err.message);
      }
    };

    fetchGamme();
  }, [gammeId, navigate, location.state]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBesoins(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!gamme.id) {
      alert("Aucune gamme sélectionnée");
      return;
    }

    const { boitiers, piste, nb_jours } = besoins;
    if (!boitiers || !piste || !nb_jours) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    const token = localStorage.getItem(ACCESS_TOKEN);
    try {
      const response = await fetch(`http://localhost:8000/admin_config/gamme/${gammeId}/besoins/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ boitiers, piste, nb_jours })
      });

      if (response.ok) {
        alert("Besoins enregistrés avec succès");
        navigate(-1);
      } else {
        const errorData = await response.json();
        alert(`Erreur: ${errorData.detail || "Échec de l'enregistrement"}`);
      }
    } catch (err) {
      alert("Erreur réseau ou serveur");
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-md border border-gray-200 max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-blue-600 hover:text-blue-800"
            >
              <ChevronLeft className="w-5 h-5 mr-1" />
              Retour
            </button>
            <h2 className="text-2xl font-bold text-gray-900 ml-4">
              Définir les besoins techniques
            </h2>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-500">Gamme choisie :</p>
            <p className="font-medium text-gray-800">{gamme.nom}</p>
            
            {configInfo.archi && (
              <>
                <p className="text-sm text-gray-500 mt-2">Configuration :</p>
                <p className="text-sm text-gray-800">
                  Architecture: {configInfo.archi} | Procédure: {configInfo.proc}
                </p>
              </>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="boitiers" className="block text-sm font-medium text-gray-700 mb-1">
                  Boîtiers
                </label>
                <input
                  type="text"
                  id="boitiers"
                  name="boitiers"
                  value={besoins.boitiers}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                  placeholder="Type de boîtiers"
                  required
                />
              </div>

              <div>
                <label htmlFor="piste" className="block text-sm font-medium text-gray-700 mb-1">
                  Piste
                </label>
                <input
                  type="text"
                  id="piste"
                  name="piste"
                  value={besoins.piste}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                  placeholder="Numéro de piste"
                  required
                />
              </div>

              <div>
                <label htmlFor="nb_jours" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre de jours
                </label>
                <input
                  type="number"
                  id="nb_jours"
                  name="nb_jours"
                  value={besoins.nb_jours}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                  placeholder="Durée en jours"
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="flex justify-center mt-6">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Enregistrer les besoins
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-md">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BesoinTech;