import React from 'react';

const LoginButton = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="
        self-end 
        px-4 py-3 
        text-2xl font-bold 
        rounded-xl 
        border-4 border-white !important   /* Cadre toujours blanc */
        bg-transparent        /* Fond transparent par défaut */
        text-white            /* Texte blanc par défaut */
        hover:bg-white        /* Fond blanc au survol */
        hover:border-white 
        hover:text-black      /* Texte noir au survol */
        transition-colors duration-300
        focus:outline-none    /* Enlève le contour bleu au focus */
      "
    >
      Se connecter
    </button>
  );
};

export default LoginButton;