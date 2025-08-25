import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ACCESS_TOKEN } from "../constants";
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome, FiSearch, FiUser, FiActivity, FiCircle, FiZap
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';

const AdminDash = () => {
  const [stats, setStats] = useState({
    projects: 0,
    activeUsers: 0,
    configurations: 0,
    kpis: 0,
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  

  const decodeToken = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.username || '';
    } catch {
      return '';
    }
  };

  useEffect(() => {
    const token = localStorage.getItem(ACCESS_TOKEN);

    if (token) {
      setUsername(decodeToken(token));
    }

    const fetchAdminData = async () => {
      try {
        const resMessage = await fetch("http://localhost:8000/admin_config/admindash/", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` }
        });

        if (resMessage.ok) {
          const dataMsg = await resMessage.json();
          setMessage(dataMsg.message);
        } else {
          setMessage("Accès non autorisé");
        }

        const resStats = await fetch("http://localhost:8000/admin_config/stats/", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` }
        });

        if (resStats.ok) {
          const dataStats = await resStats.json();
          setStats({
            projects: dataStats.projects || 0,
            activeUsers: dataStats.active_users || 0,
            configurations: dataStats.configurations || 0,
            kpis: dataStats.kpis || 0,
            recentActivities: dataStats.recent_activities || []
          });
        }
      } catch (error) {
        console.error("Erreur :", error);
        setMessage("Erreur de connexion au serveur");
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem(ACCESS_TOKEN);
    localStorage.removeItem("refresh_token");
    navigate('/login');
  };

  const StatCard = ({ icon, value, label, trend, onClick }) => (
    <div onClick={onClick}
      className="cursor-pointer bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div className="text-3xl p-3 rounded-full bg-blue-50 text-blue-600">{icon}</div>
        {trend !== undefined && (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${trend > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {trend > 0 ? `↑ ${trend}%` : `↓ ${Math.abs(trend)}%`}
          </span>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        <p className="text-sm text-gray-500 mt-1">{label}</p>
      </div>
    </div>
  );

  const NavItem = ({ icon, label, path, active }) => (
    <button onClick={() => navigate(path)}
      className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${active ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}>
      <span className="text-lg mr-3">{icon}</span>
      {label}
    </button>
  );

  const ActivityItem = ({ icon, title, time, description }) => (
    <div className="flex py-3 border-b border-gray-100 last:border-0">
      <div className="text-blue-500 text-xl mr-4 mt-1">{icon}</div>
      <div className="flex-1">
        <div className="flex justify-between">
          <h4 className="font-medium text-gray-800">{title}</h4>
          <span className="text-xs text-gray-500">{time}</span>
        </div>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-blue-50 to-gray-50">

      {/* Sidebar */}
      <div className="w-64 h-full bg-white shadow-sm z-10 flex flex-col">
        <div className="flex flex-col items-center justify-center py-4 space-y-2">
  <img src={logo}  alt="Logo" className="w-40 h-30 object-contain" />
  <h1 className="text-xl font-bold text-blue-800">Espace Administrateur</h1>
</div>


        <nav className="flex-1 space-y-1 mt-6 px-2">
          <NavItem icon={<FiHome />} label="Accueil" path="/AdminDash" active />
          <NavItem icon={<FiUserPlus />} label="Créer compte" path="/GestionCompte" />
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

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Tableau de bord</h1>
            
            <p className="text-sm text-gray-500 mt-1">{message}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input type="text"
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                placeholder="Rechercher..." />
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <FiUser />
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
  <StatCard
    icon={<FiFolder />}
    label={<span className="text-xl font-bold text-black">Projets</span>}
    trend={5.2}
    onClick={() => navigate('/listeprojet')}
  />
  <StatCard
    icon={<FiUsers />}
    label={<span className="text-xl font-bold text-black">Utilisateurs</span>}
    trend={12.7}
    onClick={() => navigate('/listeUser')}
  />
  <StatCard
    icon={<FiSettings />}
    label={<span className="text-xl font-bold text-black">Configurations</span>}
    trend={-2.4}
    onClick={() => navigate('/listconfig')}
  />
  <StatCard
    icon={<FiBarChart2 />}
    label={<span className="text-xl font-bold text-black">KPI générés</span>}
    trend={8.1}
    onClick={() => navigate('/stats')}
  />
</div>


        {/* Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FiActivity className="mr-2 text-blue-500" />
              Activités récentes
            </h2>
            <div className="divide-y divide-gray-100">
              {stats.recentActivities.map((activity, index) => (
                <ActivityItem
                  key={index}
                  icon={<FiCircle />}
                  title={activity.title}
                  time={activity.time}
                  description={activity.description}
                />
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FiZap className="mr-2 text-blue-500" />
              Actions rapides
            </h2>
            <div className="space-y-3">
              <button onClick={() => navigate('/CreerProjet')} className="w-full flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <span className="text-blue-600">Nouveau projet</span>
                <FiPlusCircle className="text-blue-400" />
              </button>
              <button onClick={() => navigate('/createconfig')} className="w-full flex items-center justify-between p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                <span className="text-green-600">Nouvelle configuration</span>
                <FiPlusCircle className="text-green-400" />
              </button>
              <button onClick={() => navigate('/GestionCompte')} className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
                <span className="text-purple-600">Ajouter utilisateur</span>
                <FiUserPlus className="text-purple-400" />
              </button>
              <button onClick={() => navigate('/gestionprojet')} className="w-full flex items-center justify-between p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors">
                <span className="text-orange-600">Gérer les projets</span>
                <FiSettings className="text-orange-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDash;
