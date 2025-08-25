import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ACCESS_TOKEN } from "../constants"; 

const EditConfigurationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem(ACCESS_TOKEN);
  const configFromState = location.state?.config;

  const [configData, setConfigData] = useState({
    Architecture: "",
    Procedure: "",
    Boitiers: "",
    Piste: "",
    Nombre_jours: 1, // Default value for number type
  });

  const [showPopup, setShowPopup] = useState({
    visible: false,
    message: '',
    isError: false
  });

  useEffect(() => {
    if (configFromState) {
      setConfigData({
        ...configFromState,
        Nombre_jours: Number(configFromState.Nombre_jours) || 1
      });
    } else {
      setShowPopup({
        visible: true,
        message: "⛔ Aucune configuration trouvée. Redirection vers la liste.",
        isError: true
      });
      setTimeout(() => {
        setShowPopup(prev => ({ ...prev, visible: false }));
        navigate("/listconfig");
      }, 3000);
    }
  }, [configFromState, navigate]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    // Convert to number if the input type is number
    setConfigData((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation before submission
    if (!configData.Architecture || !configData.Procedure || !configData.Boitiers || !configData.Piste || !configData.Nombre_jours) {
      setShowPopup({
        visible: true,
        message: "❌ Tous les champs sont obligatoires.",
        isError: true
      });
      setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
      return;
    }

    if (!token) {
      setShowPopup({
        visible: true,
        message: "⛔ Session expirée ou non authentifiée. Veuillez vous connecter.",
        isError: true
      });
      setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
      return;
    }

    setShowPopup({
      visible: true,
      message: "Modification en cours...",
      isError: false
    });

    try {
      await axios.put(
        `http://localhost:8000/admin_config/updateconfig/${configData.id}/`, // Use configData.id
        configData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setShowPopup({
        visible: true,
        message: "✅ Configuration modifiée avec succès !",
        isError: false
      });
      setTimeout(() => {
        setShowPopup(prev => ({ ...prev, visible: false }));
        navigate("/listconfig"); // Navigate back to the list after successful modification
      }, 2000); // Give user time to see success message
    } catch (error) {
      console.error("Erreur lors de la modification :", error);
      let errorMessage = "❌ Une erreur est survenue lors de la modification.";
      if (error.response && error.response.data && error.response.data.detail) {
        errorMessage = `❌ ${error.response.data.detail}`;
      } else if (error.message) {
        errorMessage = `❌ ${error.message}`;
      }
      setShowPopup({
        visible: true,
        message: errorMessage,
        isError: true
      });
      setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gray-50 p-4">
      {/* Popup de notification */}
      {showPopup.visible && (
        <div className={`absolute top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
          showPopup.isError ? 'bg-red-500' : 'bg-green-500'
        } text-white`}>
          {showPopup.message}
        </div>
      )}

  

      {/* Conteneur principal du formulaire */}
      <div className="mt-8 w-full max-w-4xl mx-auto">
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg sm:px-10">
          <form className="mb-0 space-y-6" onSubmit={handleSubmit}>
            <h2 className="text-3xl font-bold mb-6 text-center">
          Modifier la Configuration
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Mettez à jour les champs pour modifier cette configuration de besoin
        </p>
            {/* Section Informations Générales */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 border-b pb-2 mb-4">Informations Générales</h3>
              <div>
                <label htmlFor="Architecture" className="block text-sm font-medium text-gray-700">
                  Architecture
                </label>
                <div className="mt-1">
                  <input
                    id="Architecture"
                    name="Architecture"
                    type="text"
                    value={configData.Architecture}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nom de l'architecture"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="Procedure" className="block text-sm font-medium text-gray-700">
                  Procédure
                </label>
                <div className="mt-1">
                  <input
                    id="Procedure"
                    name="Procedure"
                    type="text"
                    value={configData.Procedure}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nom de la procédure"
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
                    value={configData.Boitiers}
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
                    value={configData.Piste}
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
                    value={configData.Nombre_jours}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Durée en jours"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center" >
              <button
                type="submit"
                     className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"              >
                Enregistrer les modifications
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditConfigurationPage;
