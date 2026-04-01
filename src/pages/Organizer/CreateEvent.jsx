import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const CreateEvent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const editEvent = location.state?.event || location.state?.editEvent;

  return (
    <div className="p-8 lg:p-10 min-h-full flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <div className="w-16 h-16 bg-blue-50 text-[#0088FF] flex items-center justify-center rounded-2xl mx-auto mb-6">
          {editEvent ? (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          ) : (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          )}
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          {editEvent ? `Modifier l'événement : ${editEvent.name}` : "Créer un nouvel événement"}
        </h1>
        <p className="text-gray-500 mb-8">Le constructeur du formulaire d'événement est en cours de développement. Il se débloquera bientôt !</p>
        <button 
          onClick={() => navigate(-1)}
          className="px-6 py-2.5 bg-[#0088FF] text-white font-medium rounded-xl hover:bg-[#0077EE] transition-colors shadow-sm shadow-[#0088FF]/20"
        >
          Retourner au tableau
        </button>
      </div>
    </div>
  );
};

export default CreateEvent;
