import React from 'react';
import backgroundImage from '../assets/background.jpg';
import LoginButton from '../components/LoginButton';
import WelcomeContent from '../components/WelcomeContent';
import { useNavigate } from 'react-router-dom';

const Hello = () => {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/login");
  };

  return (
    <main
      className="relative w-screen h-screen overflow-hidden text-white font-sans"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Bouton en haut à droite */}
      <div className="absolute top-20 right-20 z-30">
        <LoginButton onClick={handleLogin} />
      </div>

      {/* Contenu centré */}
      <div className="relative z-20 flex flex-col justify-center items-center h-full w-full px-4 text-center">
        <div className="max-w-2xl w-full">
          <WelcomeContent />
        </div>
      </div>
    </main>
  );
};

export default Hello;
