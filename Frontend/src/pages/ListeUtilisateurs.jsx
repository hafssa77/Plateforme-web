import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import {
  FiUsers, FiFolder, FiSettings, FiBarChart2, FiUserPlus, FiPlusCircle,
  FiPieChart, FiLogOut, FiHome
} from 'react-icons/fi';
import { FaCar, FaTools } from 'react-icons/fa';
import logo from '../assets/logo bleu.png';

const ListeUtilisateurs = () => {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUtilisateurs = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('http://127.0.0.1:8000/admin_config/listuser/', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) { 
          throw new Error('Échec de la récupération des utilisateurs');
        }

        const data = await response.json();
        console.log('Données reçues:', data);

        const utilisateursAvecSelection = data.map(user => ({
          ...user,
          selectedProjet: user.affectations.length > 0 ? user.affectations[0].projet_info?.id || '' : '',
        }));

        setUtilisateurs(utilisateursAvecSelection);
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    };

    fetchUtilisateurs();
  }, []);

  const handleProjetChange = (index, newProjetId) => {
    const nouveauxUtilisateurs = [...utilisateurs];
    nouveauxUtilisateurs[index].selectedProjet = newProjetId;
    setUtilisateurs(nouveauxUtilisateurs);
  };

  const getRoleForProjet = (user, projetId) => {
    const affectation = user.affectations.find(a => 
      a.projet_info?.id === projetId || a.projet === projetId
    );
    return affectation ? affectation.role : '-';
  };

  const handleSupprimer = async (index) => {
    const userToDelete = utilisateurs[index];

    if (window.confirm(`Supprimer l'utilisateur ${userToDelete.username} ?`)) {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`http://127.0.0.1:8000/admin_config/deleteuser/${userToDelete.id}/`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Erreur lors de la suppression");
        }

        const nouveauxUtilisateurs = utilisateurs.filter((_, i) => i !== index);
        setUtilisateurs(nouveauxUtilisateurs);

        alert("✅ Utilisateur supprimé avec succès");
      } catch (error) {
        console.error("Erreur de suppression :", error);
        alert("❌ Échec de la suppression");
      }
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

      {/* Main Content - Centré */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-4">
        <div className="w-full max-w-6xl bg-white shadow-xl rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Liste des utilisateurs</h2>
            <button
              onClick={() => navigate('/GestionCompte')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
            >
              <FaPlus className="mr-2" />
              Ajouter un compte
            </button>
          </div>
          {error && <div className="text-red-600 text-center mb-4">{error}</div>}

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto border rounded-lg">
            <table className="min-w-full text-sm text-center border">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="px-4 py-3 border w-1/5">Nom d'utilisateur</th>
                  <th className="px-4 py-3 border w-1/5">Email</th>
                  <th className="px-4 py-3 border w-1/5">Projet</th>
                  <th className="px-4 py-3 border w-1/5">Rôle</th>
                  <th className="px-4 py-3 border w-1/5">Action</th>
                </tr>
              </thead>
              <tbody>
                {utilisateurs.map((user, index) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="border px-4 py-3 align-middle">{user.username}</td>
                    <td className="border px-4 py-3 align-middle">{user.email}</td>
                    <td className="border px-4 py-3 align-middle">
                      <select
                        value={user.selectedProjet}
                        onChange={(e) => handleProjetChange(index, e.target.value)}
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {user.affectations.map((affectation, i) => (
                          <option 
                            key={i} 
                            value={affectation.projet_info?.id || affectation.projet}
                          >
                            {affectation.projet_info?.nom || affectation.projet}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border px-4 py-3 align-middle">
                      <div className="px-3 py-2 bg-gray-100 rounded-md">
                        {getRoleForProjet(user, user.selectedProjet)}
                      </div>
                    </td>
                    <td className="border px-4 py-3 align-middle">
                      <div className="flex justify-center space-x-4">
                        <button
                          onClick={() => navigate('/ModifUser', { state: { user: user } })}
                          className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100"
                          title="Modifier"
                        >
                          <FaEdit size={18} />
                        </button>
                        <button
                          onClick={() => handleSupprimer(index)}
                          className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-100"
                          title="Supprimer"
                        >
                          <FaTrash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListeUtilisateurs;