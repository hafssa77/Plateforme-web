import React, { useEffect, useState } from "react";
import axios from "axios";
import { ACCESS_TOKEN } from "../constants";
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';

const ListeConfiguration = () => {
  const [configurations, setConfigurations] = useState([]);
  const [showPopup, setShowPopup] = useState({
    visible: false,
    message: '',
    isError: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchConfigurations = async () => {
      try {
        const token = localStorage.getItem(ACCESS_TOKEN);
        if (!token) {
          setShowPopup({
            visible: true,
            message: "⛔ Aucun token d'accès trouvé. Veuillez vous connecter.",
            isError: true
          });
          setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
          return;
        }

        const response = await axios.get("http://localhost:8000/admin_config/listconfig/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setConfigurations(response.data);
      } catch (err) {
        console.error("Erreur lors du chargement des configurations :", err);
        setShowPopup({
          visible: true,
          message: "❌ Erreur lors du chargement des configurations.",
          isError: true
        });
        setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
      }
    };

    fetchConfigurations();
  }, []);

  const handleAddConfiguration = () => {
    navigate('/createconfig');
  };

  const handleEditConfiguration = (config) => {
    navigate(`/modifconfig/`, { state: { config: config } });
  };

  const handleDeleteConfiguration = async (configId) => {
    setShowPopup({
      visible: true,
      message: "Suppression en cours...",
      isError: false
    });

    try {
      const token = localStorage.getItem(ACCESS_TOKEN);
      if (!token) {
        setShowPopup({
          visible: true,
          message: "⛔ Non authentifié. Impossible de supprimer.",
          isError: true
        });
        setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
        return;
      }

      await axios.delete(`http://localhost:8000/admin_config/deleteconfig/${configId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setConfigurations(prevConfigs => prevConfigs.filter(config => config.id !== configId));
      setShowPopup({
        visible: true,
        message: "✅ Configuration supprimée avec succès !",
        isError: false
      });
    } catch (err) {
      console.error("Erreur lors de la suppression de la configuration :", err);
      let errorMessage = "❌ Échec de la suppression de la configuration.";
      if (err.response && err.response.data && err.response.data.detail) {
        errorMessage = `❌ ${err.response.data.detail}`;
      } else if (err.message) {
        errorMessage = `❌ ${err.message}`;
      }
      setShowPopup({
        visible: true,
        message: errorMessage,
        isError: true
      });
    } finally {
      setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false }))), 3000;
    }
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
          <NavItem icon={<FaCar />} label="Projets" path="/listeprojet" />
          <NavItem icon={<FiPlusCircle />} label="Nouveau projet" path="/CreerProjet" />
          <NavItem icon={<FaTools />} label="Configurations" path="/listconfig" active />
        </nav>

        <div className="p-4 border-t">
          <button onClick={handleLogout} className="flex items-center text-red-500 hover:text-red-600">
            <FiLogOut className="mr-2" /> Déconnexion
          </button>
        </div>
      </div>

      {/* Main Content - Centré */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-4">
        <div className="w-full max-w-6xl bg-white shadow-xl rounded-lg p-6 relative">
          {/* Popup de notification */}
          {showPopup.visible && (
            <div className={`absolute top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
              showPopup.isError ? 'bg-red-500' : 'bg-green-500'
            } text-white`}>
              {showPopup.message}
            </div>
          )}

          {/* Header section with title and add button */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Liste des configurations créées</h2>
            <button
              onClick={handleAddConfiguration}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
            >
              <FaPlus className="mr-2" />
              Ajouter une configuration
            </button>
          </div>

          {/* Table container with scrolling for overflow */}
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto border rounded-lg">
            <table className="min-w-full text-sm text-center border">
              {/* Table Header */}
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="px-4 py-3 border w-1/6">Procédure</th>
                  <th className="px-4 py-3 border w-1/6">Fonction</th>
                  <th className="px-4 py-3 border w-1/6">Boîtiers</th>
                  <th className="px-4 py-3 border w-1/6">Piste</th>
                  <th className="px-4 py-3 border w-1/6">Nombre de jours</th>
                  <th className="px-4 py-3 border w-1/6">Action</th>
                </tr>
              </thead>
              {/* Table Body */}
              <tbody>
                {configurations.length > 0 ? (
                  configurations.map((config) => (
                    <tr key={config.id} className="hover:bg-gray-50">
                      <td className="border px-4 py-3 align-middle">{config.Architecture}</td>
                      <td className="border px-4 py-3 align-middle">{config.Procedure}</td>
                      <td className="border px-4 py-3 align-middle">{config.Boitiers}</td>
                      <td className="border px-4 py-3 align-middle">{config.Piste}</td>
                      <td className="border px-4 py-3 align-middle">{config.Nombre_jours}</td>
                      <td className="border px-4 py-3 align-middle">
                        <div className="flex justify-center space-x-4">
                          <button
                            onClick={() => handleEditConfiguration(config)}
                            className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100"
                            title="Modifier"
                          >
                            <FaEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteConfiguration(config.id)}
                            className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-100"
                            title="Supprimer"
                          >
                            <FaTrash size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-4 py-3 text-center text-gray-500">
                      Aucune configuration disponible.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListeConfiguration;