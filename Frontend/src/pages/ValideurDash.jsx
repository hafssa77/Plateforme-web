import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ACCESS_TOKEN } from '../constants';
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';

const ValideurDashboard = () => {
  const [projets, setProjets] = useState([]);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchValideurData = async () => {
      const token = localStorage.getItem(ACCESS_TOKEN);
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await fetch('http://localhost:8000/admin_config/valideurdash/', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUsername(data.Valideur_user);
          setProjets(data.projets_assignes);
          console.log('Projets assignés :', data.projets_assignes);
        } else if (response.status === 403) {
          navigate('/unauthorized');
        } else {
          setError('Erreur inconnue');
        }
      } catch (err) {
        console.error(err);
        setError('Erreur de connexion au serveur');
      }
    };

    fetchValideurData();
  }, [navigate]);

  const handleProjetClick = (id) => {
    navigate(`/GammeImporteValideur/${id}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
  };

  const NavItem = ({ icon, label, path, active }) => (
    <button onClick={() => navigate(path)}
      className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${active ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}>
      <span className="text-lg mr-3">{icon}</span>
      {label}
    </button>
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-blue-50 to-gray-50">
      {/* Sidebar standardisée */}
      <div className="w-64 h-full bg-white shadow-sm z-10 flex flex-col">
        <div className="flex flex-col items-center justify-center py-4 space-y-2">
          <img src={logo} alt="Logo" className="w-40 h-30 object-contain" />
          <h1 className="text-xl font-bold text-blue-800">Espace Valideur</h1>
        </div>

        <nav className="flex-1 space-y-1 mt-6 px-2">
          <NavItem icon={<FiHome />} label="Tableau de bord" path="/valideurdash" active />
          
        </nav>

        <div className="p-4 border-t">
          <button onClick={handleLogout} className="flex items-center text-red-500 hover:text-red-600">
            <FiLogOut className="mr-2" /> Déconnexion
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex-1 overflow-y-auto p-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-6">Bienvenue, {username}</h1>
        {error ? (
          <p className="text-red-500 text-lg">{error}</p>
        ) : (
          <div className="bg-white p-8 rounded-2xl shadow-xl">
            <h2 className="text-2xl font-semibold mb-6 text-blue-800 border-b pb-2">
              📁 Projets à valider ({projets.length})
            </h2>
            {projets.length === 0 ? (
              <p className="text-gray-500 text-lg">Aucun projet ne nécessite votre validation.</p>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projets.map((projet) => (
                  <li
                    key={projet.id}
                    onClick={() => handleProjetClick(projet.id)}
                    className="cursor-pointer bg-gradient-to-br from-white via-blue-50 to-white border border-blue-200 p-6 rounded-2xl shadow-md hover:shadow-xl transform hover:-translate-y-1 transition duration-300"
                    title={`Valider le projet ${projet.nomProjet}`}
                  >
                    <h3 className="text-lg font-bold text-blue-900 mb-4">
                      🔷 <span className="text-sm text-gray-500">ID : {projet.id}</span><br />
                      📌 {projet.nomProjet}
                    </h3>

                    <div className="space-y-2">
                      <div>
                        <span className="font-medium text-gray-600">🔧 Architectures :</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {projet.architectures.map((arch, index) => (
                            <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                              {arch}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="font-medium text-gray-600">⚡ Motorisations :</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {projet.motorisations.map((mot, index) => (
                            <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                              {mot}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="font-medium text-gray-600">🚗 Nombre de véhicules :</span>
                        <span className="ml-2 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm">
                          {projet.nombreVehicules}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ValideurDashboard;