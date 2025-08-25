import React from 'react';
import LoginForm from '../components/LoginForm';
import AuthFooter from '../components/AuthFooter';
import backgroundImage from '../assets/background.jpg';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ACCESS_TOKEN } from '../constants';
import { jwtDecode } from 'jwt-decode';

const LoginPage = () => {
  const navigate = useNavigate();

  const handleLoginSuccess = async (accessToken) => {
    localStorage.setItem(ACCESS_TOKEN, accessToken);

    try {
  const decoded = jwtDecode(accessToken);

  // Redirection pour les admins
  if (decoded.is_superuser) {
    navigate('/AdminDash');
    return;
  }

  // Vérification du rôle PPL
  const pplResponse = await fetch('http://localhost:8000/admin_config/ppldash/', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (pplResponse.ok) {
    navigate('/ppldash');
    return;
  }

  // Vérification du rôle valideur
  const valideurResponse = await fetch('http://localhost:8000/admin_config/valideurdash/', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (valideurResponse.ok) {
    navigate('/valideurdash');
    return;
  }

  // Si aucun rôle spécifique
  navigate('/EspaceUser');

} catch (err) {
  console.error('Erreur lors du décodage ou de la redirection :', err);
  navigate('/EspaceUser');
}

  };

  return (
    <div
      className="relative w-screen h-screen overflow-hidden text-white font-sans flex items-center justify-center"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="relative z-10 w-full max-w-md px-3">
        <div
          className="absolute inset-0 mx-auto w-[92%] h-[98%] bg-white/25 backdrop-blur-md rounded-xl shadow-md z-0"
          style={{ top: '7px', left: '2px' }}
        ></div>

        <div className="relative z-10 w-full bg-black/10 backdrop-blur-md p-10 rounded-xl shadow-lg">
          <div className="flex justify-end mb-4">
            <button
              onClick={() => navigate('/hello')}
              className="absolute top-3 right-3 bg-white text-black hover:text-white hover:bg-blue-600 p-2 aspect-square-full outline-none focus:outline-none ring-0 transition-colors"
              aria-label="Fermer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <h1 className="text-center text-3xl font-bold text-white mb-6">Connexion</h1>

          <LoginForm onLoginSuccess={handleLoginSuccess} />

          <AuthFooter />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;