import React, { useState, useEffect } from 'react';
import UserForm from '../components/UserForm';
import AffectationTable from '../components/AffectationTable';
import { useNavigate, useLocation } from 'react-router-dom';
import { ACCESS_TOKEN } from '../constants';
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';

const ModifierUtilisateur = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userToEdit = location.state?.user;

  useEffect(() => {
    if (!userToEdit) {
      navigate('/listeUser');
    }
  }, [userToEdit, navigate]);

  const [formData, setFormData] = useState({
    username: userToEdit?.username || '',
    email: userToEdit?.email || '',
    password: '',
  });

  const [affectations, setAffectations] = useState(
    userToEdit?.affectations?.map(aff => ({
      projet: aff.projet_info?.id || aff.projet,
      role: aff.role
    })) || []
  );

  const [projects, setProjects] = useState([]);
  const [showPopup, setShowPopup] = useState({ 
    visible: false, 
    message: '', 
    isError: false 
  });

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

    if (!formData.username || !formData.email) {
      setShowPopup({
        visible: true,
        message: "❌ Le nom d'utilisateur et l'email sont obligatoires",
        isError: true
      });
      setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false })), 3000);
      return;
    }

    try {
      const token = localStorage.getItem(ACCESS_TOKEN);
      if (!token) {
        navigate('/login');
        return;
      }

      const requestData = {
        username: formData.username,
        email: formData.email,
        affectations: affectations.map(aff => ({
          projet: aff.projet,
          role: aff.role
        }))
      };

      if (formData.password.trim()) {
        requestData.password = formData.password;
      }

      const response = await fetch(`http://localhost:8000/admin_config/modifuser/${userToEdit.id}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        let errorMessage = "Erreur serveur";
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || errorData.message || JSON.stringify(errorData);
        } catch (e) {
          console.error("Erreur lors de la lecture de la réponse:", e);
        }
        throw new Error(errorMessage);
      }

      const responseData = await response.json();

      setShowPopup({
        visible: true,
        message: "✅ Utilisateur mis à jour avec succès",
        isError: false
      });

      // Redirection après 2 secondes
      setTimeout(() => navigate('/listeUser'), 2000);

    } catch (error) {
      console.error("Erreur lors de la mise à jour:", error);
      setShowPopup({
        visible: true,
        message: `❌ ${error.message}`,
        isError: true
      });
    }

    setTimeout(() => setShowPopup(prev => ({ ...prev, visible: false }))), 3000;
  };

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
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 h-full bg-white shadow-sm z-10 flex flex-col">
        <div className="flex flex-col items-center justify-center py-4 space-y-2">
          <img src={logo} alt="Logo" className="w-40 h-30 object-contain" />
          <h1 className="text-xl font-bold text-blue-800">Espace Administrateur</h1>
        </div>

        <nav className="flex-1 space-y-1 mt-6 px-2">
          <NavItem icon={<FiHome />} label="Accueil" path="/AdminDash" />
          <NavItem icon={<FiUserPlus />} label="Créer compte" path="/GestionCompte" />
          <NavItem icon={<FiUsers />} label="Utilisateurs" path="/listeUser" active />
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

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-4">
        <div className="w-full max-w-4xl bg-white shadow-xl rounded-lg p-6">
          {showPopup.visible && (
            <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
              showPopup.isError ? 'bg-red-500' : 'bg-green-500'
            } text-white`}>
              {showPopup.message}
            </div>
          )}

          <h2 className="text-2xl font-bold mb-6 text-center">Modifier l'utilisateur</h2>

          <UserForm 
            formData={formData} 
            handleChange={handleChange} 
            isEditMode={true}
          />

          <div className="mt-4 max-h-[300px] overflow-y-auto border rounded-lg">
            <AffectationTable 
              affectations={affectations} 
              setAffectations={setAffectations} 
              projects={projects}
            />
          </div>

          <div className="mt-8 flex justify-center gap-4">
            <button
              onClick={handleSubmit}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Enregistrer
            </button>
            <button
              onClick={() => navigate('/listeUser')}
              className="bg-gray-300 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModifierUtilisateur;