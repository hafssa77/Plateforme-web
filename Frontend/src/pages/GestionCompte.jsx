import React, { useState, useEffect } from 'react';
import UserForm from '../components/UserForm';
import AffectationTable from '../components/AffectationTable';
import { ACCESS_TOKEN } from '../constants';
import { useNavigate } from 'react-router-dom';
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome, FiSearch, FiUser, FiActivity, FiCircle, FiZap
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';

const GestionCompte = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });

  const [affectations, setAffectations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showPopup, setShowPopup] = useState({ 
    visible: false, 
    message: '', 
    isError: false 
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem(ACCESS_TOKEN);
        const response = await fetch('http://localhost:8000/admin_config/listprojet/', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) throw new Error("Erreur lors du chargement des projets");
        const data = await response.json();
        setProjects(data);
      } catch (err) {
        console.error('Erreur de chargement des projets:', err);
      }
    };

    fetchProjects();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  console.log("⏳ Tentative de création de compte avec :");
  console.log("FormData :", formData);
  console.log("Affectations :", affectations);

  if (!formData.username || !formData.email || !formData.password) {
    setShowPopup({
      visible: true,
      message: "❌ Tous les champs utilisateur sont obligatoires",
      isError: true
    });
    setTimeout(() => setShowPopup(prev => ({...prev, visible: false})), 3000);
    return;
  }

  if (affectations.length === 0) {
    setShowPopup({
      visible: true,
      message: "❌ Veuillez ajouter au moins une affectation projet/rôle",
      isError: true
    });
    setTimeout(() => setShowPopup(prev => ({...prev, visible: false})), 3000);
    return;
  }

  const token = localStorage.getItem(ACCESS_TOKEN);
  if (!token) {
    window.location.href = '/login';
    return;
  }

  try {
    const payload = {
      ...formData,
      affectations
    };

    console.log("📦 Payload envoyé au backend :", payload);

    const response = await fetch('http://127.0.0.1:8000/admin_config/create-user/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    console.log("📨 Réponse brute du backend :", response);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ Erreur renvoyée par le backend :", errorData);
      throw new Error(errorData.detail || "Erreur serveur");
    }

    const data = await response.json();
    console.log("✅ Réponse backend :", data);

    setShowPopup({
      visible: true,
      message: "✅ Compte créé avec succès",
      isError: false
    });

    setFormData({ username: '', email: '', password: '' });
    setAffectations([]);

  } catch (error) {
    console.error("💥 Erreur côté front :", error);
    setShowPopup({
      visible: true,
      message: `❌ ${error.message}`,
      isError: true
    });
  }

  setTimeout(() => setShowPopup(prev => ({...prev, visible: false})), 3000);
};

useEffect(() => {
  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem(ACCESS_TOKEN);
      const response = await fetch('http://localhost:8000/admin_config/listprojet/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("Erreur lors du chargement des projets");
      const data = await response.json();
      console.log("📊 Projets récupérés :", data);
      setProjects(data);
    } catch (err) {
      console.error('Erreur de chargement des projets:', err);
    }
  };

  fetchProjects();
}, []);


  const handleLogout = () => {
    localStorage.removeItem(ACCESS_TOKEN);
    localStorage.removeItem("refresh_token");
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
          <NavItem icon={<FiUserPlus />} label="Créer compte" path="/GestionCompte" active />
          <NavItem icon={<FiUsers />} label="Utilisateurs" path="/listeUser" />
          <NavItem icon={<FaCar />} label="Projets" path="/listeprojet" />
          <NavItem icon={<FiPlusCircle />} label="Nouveau projet" path="/CreerProjet" />
          <NavItem icon={<FaTools />} label="Configurations" path="/listconfig" />
        </nav>

        <div className="p-4 border-t">
                  <button onClick={handleLogout} className="flex items-center text-red-500 hover:text-red-600">
                    <FiLogOut className="mr-2" /> Déconnexion
                  </button>
                </div>
      </div>

      {/* Main Content - Centré verticalement et horizontalement */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          {showPopup.visible && (
            <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
              showPopup.isError ? 'bg-red-500' : 'bg-green-500'
            } text-white`}>
              {showPopup.message}
            </div>
          )}

          <div className="bg-white shadow-xl rounded-lg p-6 relative">
            <h2 className="text-2xl font-bold mb-6 text-center">Créer un compte utilisateur</h2>

            <UserForm formData={formData} handleChange={handleChange} />

            <div className="mt-4 max-h-[300px] overflow-y-auto border rounded-lg">
              <AffectationTable 
                affectations={affectations} 
                setAffectations={setAffectations} 
                projects={projects}
              />
            </div>

            <div className="mt-8 flex justify-center">
              <button
                onClick={handleSubmit}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Créer le compte
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestionCompte;