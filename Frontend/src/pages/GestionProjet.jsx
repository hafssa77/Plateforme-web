import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';
import { MultiSelect } from 'primereact/multiselect';

const architecturesOptions = ['Archi 1', 'Archi 2', 'Archi 3', 'Archi 4', 'Archi 5'];
const motorisationOptions = ['MHEV', 'PHEV','ICE', 'BEV', 'HEV', 'FSEV'];

const CreerProjet = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nomProjet: '',
    architectures: [],
    motorisations: [],
    nombreVehicules: '',
    ppls: [],
    valideurs: [],
    consultants: [],
  });

  const [utilisateurs, setUtilisateurs] = useState([]);

  useEffect(() => {
    const fetchUtilisateurs = async () => {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://127.0.0.1:8000/admin_config/listuser/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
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

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem('access_token');
    const response = await fetch('http://localhost:8000/admin_config/createproject/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();
    if (response.ok) {
      alert("✅ Projet créé !");
      setFormData({
        nomProjet: '',
        architectures: [],
        motorisations: [],
        nombreVehicules: '',
        ppls: [],
        valideurs: [],
        consultants: [],
      });
    } else {
      alert(`❌ Erreur: ${data.detail}`);
    }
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
          <NavItem icon={<FiPlusCircle />} label="Nouveau projet" path="/CreerProjet" active />
          <NavItem icon={<FaTools />} label="Configurations" path="/listconfig" />
          
        </nav>

        <div className="p-4 border-t">
          <button onClick={handleLogout} className="flex items-center text-red-500 hover:text-red-600">
            <FiLogOut className="mr-2" /> Déconnexion
          </button>
        </div>
      </div>

      {/* Main Content - Centré */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-4">
        <div className="w-full max-w-4xl bg-white rounded-lg shadow-md p-6">
          <h2 className="text-3xl font-bold mb-6 text-center">Créer un Projet</h2>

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
              {/* PPL */}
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

              {/* Valideur */}
              <div className="p-4 border rounded-md shadow-sm bg-white">
                <p className="font-bold text-blue-800 mb-2">VALIDEURS</p>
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

              {/* Consultant */}
              <div className="p-4 border rounded-md shadow-sm bg-white">
                <p className="font-bold text-blue-800 mb-2">CONSULTANTS</p>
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

          <div className="flex justify-center">
            <button
              onClick={handleSubmit}
              className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-3 rounded-md transition duration-300"
            >
              Créer Projet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreerProjet;