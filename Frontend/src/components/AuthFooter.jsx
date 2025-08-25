import React from 'react';
import { Link } from 'react-router-dom';

const AuthFooter = () => {
  return (
    <div className="mt-8 text-center text-sm text-gray-800">
      <div className="border-t border-gray-200 pt-6">
        <p>
          Vous n'avez pas de compte ?{' '}
          <Link to="/ContactAdmin" className="font-medium text-blue-600 hover:text-blue-500">
            Contacter votre admin 
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthFooter;