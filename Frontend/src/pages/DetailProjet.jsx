import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Settings, Users, FileText, BarChart2 } from 'lucide-react';
import { ACCESS_TOKEN } from '../constants';

const DetailProjet = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [projet, setProjet] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjet = async () => {
      const token = localStorage.getItem(ACCESS_TOKEN);
      console.log('Token récupéré:', token);

      if (!token) {
        console.warn('Pas de token, redirection vers /login');
        navigate('/login');
        return;
      }

      try {
        console.log(`Fetching projet ID: ${id}`);
        const response = await fetch(`http://localhost:8000/admin_config/detail/${id}/`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Données projet récupérées:', data);

          setProjet({
            id: data.id,
            nom: data.nomProjet,
            statut: "Actif",
            dateAssignation: data.dateAssignation || "N/A",
            motorisations: data.motorisations || [],
            architectures: data.architectures || [],
            nombreVehicules: data.nombreVehicules,
            membres: {
              ppl: data.ppl || [],
              valideurs: data.valideurs || [],
              consultants: data.consultants || [],
            }
          });
        } else {
          console.error('Erreur lors de la récupération du projet');
          setError('Erreur lors de la récupération du projet');
        }
      } catch (err) {
        console.error('Erreur de connexion:', err);
        setError('Erreur de connexion au serveur');
      }
    };

    fetchProjet();
  }, [id, navigate]);

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  if (!projet) {
    return <p>Chargement...</p>;
  }

  return (
    <div className="fixed inset-0 bg-gray-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-md overflow-hidden w-full max-w-4xl">
        <div className="px-8 py-6 flex justify-between items-center border-b">
          <button
            onClick={() => {
              console.log('Retour en arrière');
              navigate(-1);
            }}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Retour
          </button>
          <h1 className="text-2xl font-bold text-gray-900">À propos du projet</h1>
          <Settings className="w-5 h-5 text-gray-400" />
        </div>

        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="inline-block bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full mb-2">
                ID: {projet.id}
              </span>
              <h2 className="text-3xl font-bold text-gray-900">{projet.nom}</h2>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                projet.statut === "Actif"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {projet.statut}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Membres */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-500" />
                Membres affectés
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Valideurs :</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {projet.membres.valideurs.map((valideur, index) => (
                      <li key={index} className="text-gray-900">{valideur}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Consultants :</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {projet.membres.consultants.map((consultant, index) => (
                      <li key={index} className="text-gray-900">{consultant}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Détails techniques */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-500" />
                Détails techniques
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Date d'assignation :</h4>
                  <p className="text-gray-900">{projet.dateAssignation}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Motorisations :</h4>
                  <div className="flex flex-wrap gap-2">
                    {projet.motorisations.map((motor, index) => (
                      <span
                        key={index}
                        className="bg-green-50 text-green-700 px-2.5 py-1 rounded-full text-xs"
                      >
                        {motor}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Architectures :</h4>
                  <div className="flex flex-wrap gap-2">
                    {projet.architectures.map((archi, index) => (
                      <span
                        key={index}
                        className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full text-xs"
                      >
                        {archi}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Nombre de véhicules :</h4>
                  <p className="text-gray-900">{projet.nombreVehicules}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer avec bouton d'accès */}
        <div className="bg-gray-50 px-8 py-4 flex justify-between items-center">
          <div className="flex items-center text-sm text-gray-500">
            <BarChart2 className="w-4 h-4 mr-2" />
            <span>Dernière mise à jour: 15/04/2025</span>
          </div>
          <button
            onClick={() => {
              console.log(`Redirection vers /ImportGamme/${id}`);
              navigate(`/ImportGamme/${id}`);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Accéder au projet
          </button>
        </div>
      </div>
    </div>
  );
}; 

export default DetailProjet;
