import React from 'react';

// BIEN AJOUTER "export default" ici :
export default function RoleCard({ role, icon, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
        selected
          ? 'bg-blue-50 border-blue-500 text-blue-600 shadow-sm ring-1 ring-blue-500'
          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
      }`}
    >
      <span className="text-2xl mb-1">{icon}</span>
      <span className="text-xs font-semibold tracking-tight">{role}</span>
    </button>
  );
}