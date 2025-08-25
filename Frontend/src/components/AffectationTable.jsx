import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';

const AffectationTable = ({ affectations, setAffectations }) => {
  const [projets, setProjets] = useState([]);

  useEffect(() => {
    const fetchProjets = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('http://localhost:8000/admin_config/listprojet/', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error('Erreur lors du chargement des projets');

        const data = await response.json();
        setProjets(data);
      } catch (error) {
        console.error('Erreur fetch projets:', error);
      }
    };

    fetchProjets();
  }, []);

  const handleAddRow = () => {
    setAffectations([...affectations, { projet: '', role: '' }]);
  };

  const handleRemoveRow = (index) => {
    const updated = affectations.filter((_, i) => i !== index);
    setAffectations(updated);
  };

  const handleChange = (index, field, value) => {
    const updated = [...affectations];
    updated[index][field] = value;
    setAffectations(updated);
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-lg">Affectation Projet / Rôle</h3>
        <button
          onClick={handleAddRow}
          className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
        >
          <Plus size={18} /> Ajouter une ligne
        </button>
      </div>

      <table className="w-full border border-gray-300">
        <thead className="bg-gray-100 text-left">
          <tr>
            <th className="p-2 border">Projet</th>
            <th className="p-2 border">Rôle</th>
            <th className="p-2 border">Action</th>
          </tr>
        </thead>
        <tbody>
          {affectations.map((row, index) => (
            <tr key={index} className="border-t">
              <td className="p-2 border">
                <select
                  value={row.projet}
                  onChange={(e) => handleChange(index, 'projet', e.target.value)}
                  className="w-full border px-2 py-1 rounded"
                >
                  <option value="">-- Choisir --</option>
                  {projets.map((projet) => (
                    <option key={projet.id} value={projet.id}>
                     {projet.nomProjet}
                    </option>

                  ))}
                </select>
              </td>
              <td className="p-2 border">
                <select
                  value={row.role}
                  onChange={(e) => handleChange(index, 'role', e.target.value)}
                  className="w-full border px-2 py-1 rounded"
                >
                  <option value="">-- Choisir --</option>
                  <option value="ADMIN">Administrateur</option>
                  <option value="PPL">PPL</option>
                  <option value="VALIDEUR">Valideur</option>
                  <option value="CONSULTANT">Consultant</option>
                </select>
              </td>
              <td className="p-2 border text-center">
                <button onClick={() => handleRemoveRow(index)} className="text-red-600 hover:text-red-800">
                  <X size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AffectationTable;
