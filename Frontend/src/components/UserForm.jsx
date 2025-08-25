import React from 'react';

const UserForm = ({ formData, handleChange }) => {
  return (
    <form className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Nom d'utilisateur</label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          className="mt-1 block w-full border px-3 py-2 rounded"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="mt-1 block w-full border px-3 py-2 rounded"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Mot de passe initial</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          className="mt-1 block w-full border px-3 py-2 rounded"
        />
      </div>
    </form>
  );
};

export default UserForm;
