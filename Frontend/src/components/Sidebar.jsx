import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiHome, FiUserPlus, FiUsers, FiPlusCircle,
  FiLogOut, FiSettings
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';
import { ACCESS_TOKEN } from '../constants';

const SidebarAdmin = ({ activePath }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem(ACCESS_TOKEN);
    localStorage.removeItem("refresh_token");
    navigate('/login');
  };

  const NavItem = ({ icon, label, path }) => (
    <button
      onClick={() => navigate(path)}
      className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${
        activePath === path ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <span className="text-lg mr-3">{icon}</span>
      {label}
    </button>
  );

  return (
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
        <NavItem icon={<FaTools />} label="Configurations" path="/listconfig" />
      </nav>

      <div className="px-2 pb-6">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <FiLogOut className="mr-3" />
          Déconnexion
        </button>
      </div>
    </div>
  );
};

export default SidebarAdmin;
