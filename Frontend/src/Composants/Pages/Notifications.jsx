import React from 'react';

export default function Notifications() {
  // Données fictives basées à 100% sur ta maquette Figma
  const notificationsMock = [
    { id: 1, titre: "Devoir de mathématiques", description: "Un nouveau devoir a été publié pour la classe.", temps: "il y a 10 min", type: "devoir" },
    { id: 2, titre: "Publication des notes", description: "Les notes du 1er trimestre sont disponibles.", temps: "il y a 30 min", type: "note" },
    { id: 3, titre: "Réunion des enseignants", description: "Réunion prévue le vendredi à 15h en salle de conférence.", temps: "il y a 2 h", type: "reunion" },
    { id: 4, titre: "Absences non justifiées", description: "Bourby est absent depuis 2 jours.", temps: "il y a 3 h", type: "alerte" },
    { id: 5, titre: "Sortie pédagogique", description: "Sortie prévue le 30/10/2030. Autorisation obligatoire.", temps: "il y a 1 jour", type: "info" }
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          🔔 Notifications récentes
        </h1>

        <div className="space-y-4">
          {notificationsMock.map((notif) => (
            <div 
              key={notif.id} 
              className="p-4 rounded-lg border border-gray-100 bg-white hover:bg-gray-50 transition-all flex justify-between items-start shadow-sm"
            >
              <div>
                <h3 className="font-semibold text-gray-800 text-base">{notif.titre}</h3>
                <p className="text-sm text-gray-600 mt-1">{notif.description}</p>
              </div>
              <span className="text-xs text-gray-400 font-medium whitespace-nowrap ml-4">
                {notif.temps}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}