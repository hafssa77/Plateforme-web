import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MultiSelect } from 'primereact/multiselect';

const architecturesOptions = ['Archi 1', 'Archi 2', 'Archi 3', 'Archi 4', 'Archi 5'];
const motorisationOptions = ['MHEV', 'PHEV', 'ICE', 'BEV', 'HEV', 'FSEV'];

const ModifierProjet = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const projetToEdit = location.state?.projet;

  const [utilisateurs, setUtilisateurs] = useState([]);

  const [formData, setFormData] = useState({
    nomProjet: projetToEdit?.nomProjet || '',
    architectures: projetToEdit?.architectures || [],
    motorisations: projetToEdit?.motorisations || [],
    nombreVehicules: projetToEdit?.nombreVehicules || '',
    ppls: projetToEdit?.ppls || [],
    valideurs: projetToEdit?.valideurs || [],
    consultants: projetToEdit?.consultants || [],
  });

  const [popup, setPopup] = useState({ visible: false, message: '', isError: false });

  useEffect(() => {
    const fetchUtilisateurs = async () => {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/admin_config/listuser/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const formattedUsers = data.map(user => ({ label: user.username, value: user.username }));
      setUtilisateurs(formattedUsers);
    };

    fetchUtilisateurs();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://127.0.0.1:8000/admin_config/modifprojet/${projetToEdit.id}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("Erreur de mise à jour");

      setPopup({ visible: true, message: '✅ Projet modifié avec succès', isError: false });
      setTimeout(() => navigate('/listeProjet'), 3000);
    } catch (error) {
      console.error(error);
      setPopup({ visible: true, message: '❌ Échec de la mise à jour', isError: true });
      setTimeout(() => setPopup({ visible: false }), 3000);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-50 p-4 overflow-y-auto">
      <div className="w-full max-w-5xl bg-white shadow-lg rounded-lg p-8">
        {popup.visible && (
          <div className={`mb-4 p-4 rounded ${popup.isError ? 'bg-red-500' : 'bg-green-500'} text-white text-center`}>
            {popup.message}
          </div>
        )}
        <h2 className="text-3xl font-bold mb-6 text-center">Modifier le Projet</h2>

        {/* Section Projet */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-4">Détails du projet</h3>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              name="nomProjet"
              value={formData.nomProjet}
              onChange={handleChange}
              placeholder="Nom du projet"
              className="border px-4 py-2 rounded-md w-full"
            />

            <input
              type="number"
              name="nombreVehicules"
              value={formData.nombreVehicules}
              onChange={handleChange}
              placeholder="Nombre de véhicules"
              className="border px-4 py-2 rounded-md w-full"
            />

            <div>
              <p className="font-bold text-blue-800 mb-2">Architecture</p>
              <select
                multiple
                value={formData.architectures}
                onChange={(e) =>
                  setFormData({ ...formData, architectures: Array.from(e.target.selectedOptions, o => o.value) })
                }
                className="border px-4 py-2 rounded-md w-full h-32"
              >
                {architecturesOptions.map((opt, i) => (
                  <option key={i} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <p className="font-bold text-blue-800 mb-2">Motorisation</p>
              <select
                multiple
                value={formData.motorisations}
                onChange={(e) =>
                  setFormData({ ...formData, motorisations: Array.from(e.target.selectedOptions, o => o.value) })
                }
                className="border px-4 py-2 rounded-md w-full h-32"
              >
                {motorisationOptions.map((opt, i) => (
                  <option key={i} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section Collaborateurs */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-4">Collaborateurs</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 border rounded-md shadow-sm bg-white">
              <p className="font-bold text-blue-800 mb-2">PPL</p>
              <MultiSelect
                value={formData.ppls}
                onChange={(e) => setFormData({ ...formData, ppls: e.value })}
                options={utilisateurs}
                display="chip"
                placeholder="Sélectionner PPL(s)"
                maxSelectedLabels={3}
                className="w-full"
              />
            </div>

            <div className="p-4 border rounded-md shadow-sm bg-white">
              <p className="font-bold text-blue-800 mb-2">Valideurs</p>
              <MultiSelect
                value={formData.valideurs}
                onChange={(e) => setFormData({ ...formData, valideurs: e.value })}
                options={utilisateurs}
                display="chip"
                placeholder="Sélectionner Valideur(s)"
                maxSelectedLabels={3}
                className="w-full"
              />
            </div>

            <div className="p-4 border rounded-md shadow-sm bg-white">
              <p className="font-bold text-blue-800 mb-2">Consultants</p>
              <MultiSelect
                value={formData.consultants}
                onChange={(e) => setFormData({ ...formData, consultants: e.value })}
                options={utilisateurs}
                display="chip"
                placeholder="Sélectionner Consultant(s)"
                maxSelectedLabels={3}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Boutons */}
        <div className="flex justify-center mt-6 gap-4">
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Enregistrer les modifications
          </button>
          <button
            onClick={() => navigate('/listeProjet')}
            className="bg-gray-400 text-white px-6 py-3 rounded-lg hover:bg-gray-500"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModifierProjet;
