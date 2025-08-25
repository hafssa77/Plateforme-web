import React, { useState } from 'react';
import axios from 'axios';
import { REFRESH_TOKEN, ACCESS_TOKEN } from "../constants";
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';
import { useNavigate } from 'react-router-dom';

const CreateConfiguration = () => {
  const [formData, setFormData] = useState({
    Architecture: '',
    Procedure: '',
    Boitiers: '',
    Piste: '',
    Nombre_jours: ''
  });

  const [showPopup, setShowPopup] = useState({
    visible: false,
    message: '',
    isError: false
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.Architecture || !formData.Procedure || !formData.Boitiers || !formData.Piste || !formData.Nombre_jours) {
      setShowPopup({
        visible: true,
        message: "❌ Tous les champs sont obligatoires.",
        isError: true
      });
      setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
      return;
    }

    try {
      const token = localStorage.getItem(ACCESS_TOKEN);
      if (!token) {
        setShowPopup({
          visible: true,
          message: "⛔ Session expirée ou non authentifiée. Veuillez vous connecter.",
          isError: true
        });
        setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
        return;
      }

      const response = await axios.post('http://localhost:8000/admin_config/createconfig/', formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setShowPopup({
        visible: true,
        message: '✅ Configuration ajoutée avec succès !',
        isError: false
      });
      setFormData({
        Architecture: '',
        Procedure: '',
        Boitiers: '',
        Piste: '',
        Nombre_jours: ''
      });

    } catch (err) {
      console.error("Erreur lors de l'enregistrement de la configuration:", err);
      let errorMessage = '❌ Erreur lors de l\'enregistrement.';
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
      setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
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
        <div className="w-full max-w-4xl">
          {/* Popup de notification */}
          {showPopup.visible && (
            <div className={`absolute top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
              showPopup.isError ? 'bg-red-500' : 'bg-green-500'
            } text-white`}>
              {showPopup.message}
            </div>
          )}

          {/* Conteneur principal du formulaire */}
          
          <div className="mt-8 w-full">
            <div className="bg-white py-4 px-6 shadow-lg rounded-lg sm:px-10">
              <form className="mb-0 space-y-6" onSubmit={handleSubmit}>
                <h2 className="text-3xl font-bold mb-6 text-center">
              Créer une Configuration
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Remplissez les champs pour définir une nouvelle configuration de besoin
            </p>
                {/* Section Informations Générales */}
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold text-gray-800 border-b pb-2 mb-4">Informations Générales</h3>
                  <div>
                    <label htmlFor="Architecture" className="block text-sm font-medium text-gray-700">
                      Procédure
                    </label>
                    <div className="mt-1">
                      <input
                        id="Architecture"
                        name="Architecture"
                        type="text"
                        value={formData.Architecture}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Nom de la procédure"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="Procedure" className="block text-sm font-medium text-gray-700">
                      Fonction
                    </label>
                    <div className="mt-1">
                      <input
                        id="Procedure"
                        name="Procedure"
                        type="text"
                        value={formData.Procedure}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Nom de la fonction"
                      />
                    </div>
                  </div>
                </div>

                {/* Section Besoin Technique */}
                <div className="pt-6 space-y-6">
                  <h3 className="text-xl font-semibold text-gray-800 border-b pb-2 mb-4">Besoin Technique</h3>
                  <div>
                    <label htmlFor="Boitiers" className="block text-sm font-medium text-gray-700">
                      Boîtiers
                    </label>
                    <div className="mt-1">
                      <input
                        id="Boitiers"
                        name="Boitiers"
                        type="text"
                        value={formData.Boitiers}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Type de boîtiers"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="Piste" className="block text-sm font-medium text-gray-700">
                      Piste
                    </label>
                    <div className="mt-1">
                      <input
                        id="Piste"
                        name="Piste"
                        type="text"
                        value={formData.Piste}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Numéro de piste"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="Nombre_jours" className="block text-sm font-medium text-gray-700">
                      Nombre de jours
                    </label>
                    <div className="mt-1">
                      <input
                        id="Nombre_jours"
                        name="Nombre_jours"
                        type="number"
                        value={formData.Nombre_jours}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Durée en jours"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-center">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Créer la configuration
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateConfiguration;