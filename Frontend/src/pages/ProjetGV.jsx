import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { FileText, ChevronRight } from 'lucide-react';
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';

const Gestionprojet = () => {
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProjet, setSelectedProjet] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjets = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('http://127.0.0.1:8000/admin_config/listprojet/', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Échec de la récupération des projets');
        }

        const data = await response.json();
        setProjets(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProjets();
  }, []);

  const handleValidation = (projetId) => {
    navigate(`/GammeImporteValideur/${projetId}`);
  };

  const handleSupprimer = async (id) => {
    const projetToDelete = projets.find(p => p.id === id);

    if (window.confirm(`Supprimer le projet ${projetToDelete.nomProjet} ?`)) {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`http://127.0.0.1:8000/admin_config/deleteprojet/${id}/`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Erreur lors de la suppression");
        }

        setProjets(projets.filter(p => p.id !== id));
        alert("✅ Projet supprimé avec succès");
      } catch (error) {
        console.error("Erreur de suppression :", error);
        alert("❌ Échec de la suppression");
      }
    }
  };

  const formatList = (items) => {
    if (!items || items.length === 0) return '-';
    return items.join(', ');
  };

  const openProjetDetail = (projet) => {
    setSelectedProjet(projet);
  };

  const closeProjetDetail = () => {
    setSelectedProjet(null);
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
      {/* Sidebar */}
      <div className="w-64 h-full bg-white shadow-sm z-10 flex flex-col">
        <div className="flex flex-col items-center justify-center py-4 space-y-2">
          <img src={logo} alt="Logo" className="w-40 h-30 object-contain" />
          <h1 className="text-xl font-bold text-blue-800">Espace Administrateur</h1>
        </div>

        <nav className="flex-1 space-y-1 mt-6 px-2">
          <NavItem icon={<FiHome />} label="Accueil" path="/AdminDash" />
          <NavItem icon={<FiUserPlus />} label="Créer compte" path="/GestionCompte" />
          <NavItem icon={<FiUsers />} label="Utilisateurs" path="/listeUser" />
          <NavItem icon={<FaCar />} label="Projets" path="/listeprojet" active />
          <NavItem icon={<FiPlusCircle />} label="Nouveau projet" path="/CreerProjet" />
          <NavItem icon={<FaTools />} label="Configurations" path="/listeconfig" />
        </nav>

        <div className="p-4 border-t">
          <button onClick={handleLogout} className="flex items-center text-red-500 hover:text-red-600">
            <FiLogOut className="mr-2" /> Déconnexion
          </button>
        </div>
      </div>

      {/* Main Content - Centré */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-4">
        {!selectedProjet && (
          <div className="w-full max-w-6xl bg-white shadow-xl rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Liste des projets</h2>
              <button
                onClick={() => navigate('/CreerProjet')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
              >
                <FaPlus className="mr-2" />
                Ajouter un projet
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : error ? (
              <div className="text-red-600 text-center mb-4">{error}</div>
            ) : projets.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Aucun projet disponible. Cliquez sur "Ajouter un projet" pour commencer.
              </div>
            ) : (
              <div className="space-y-4">
                {projets.map((projet) => (
                  <div
                    key={projet.id}
                    className="p-4 border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div 
                        className="flex items-center space-x-4 cursor-pointer"
                        onClick={() => openProjetDetail(projet)}
                      >
                        <div className="bg-blue-100 p-3 rounded-full">
                          <FileText className="text-blue-600 w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg text-gray-800">{projet.nomProjet}</h3>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 mt-1">
                            <span>Véhicules: {projet.nombreVehicules}</span>
                            <span>Architectures: {formatList(projet.architectures)}</span>
                            <span>Motorisations: {formatList(projet.motorisations)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => navigate(`/ImportGamme/${projet.id}`)}
                          className="flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
                        >
                          <span>Gestion Gamme</span>
                          <ChevronRight className="ml-2 w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleValidation(projet.id)}
                          className="flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                        >
                          <span>Validation</span>
                          <ChevronRight className="ml-2 w-4 h-4" />
                        </button>

                        <div className="flex space-x-2 ml-4">
                          <button
                            onClick={() => navigate('/Modifprojet', { state: { projet } })}
                            className="text-gray-600 hover:text-blue-600 p-2 rounded-full hover:bg-gray-100"
                            title="Modifier"
                          >
                            <FaEdit size={16} />
                          </button>
                          <button
                            onClick={() => handleSupprimer(projet.id)}
                            className="text-gray-600 hover:text-red-600 p-2 rounded-full hover:bg-gray-100"
                            title="Supprimer"
                          >
                            <FaTrash size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Gestionprojet;