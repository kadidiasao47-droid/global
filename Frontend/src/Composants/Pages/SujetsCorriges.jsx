import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { epreuvesService } from '../../api/api';
import Sidebar from '../Sidebar';

export default function SujetsCorriges() {
  const { utilisateur } = useAuth();
  const [epreuves, setEpreuves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('Tous');
  const [error, setError] = useState('');

  useEffect(() => {
    const charger = async () => {
      try {
        const reponse = await epreuvesService.getEpreuves();
        setEpreuves(reponse.data);
      } catch (err) {
        setError("Impossible de charger les épreuves.");
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  const handleTelecharger = async (id, titre) => {
    try {
      const reponse = await epreuvesService.telechargerEpreuve(id);
      const url = window.URL.createObjectURL(new Blob([reponse.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${titre}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Impossible de télécharger cette épreuve.");
    }
  };

  const epreuvesFiltrees = epreuves.filter((e) => {
    const correspondRecherche =
      e.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.matiere_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.professeur_nom?.toLowerCase().includes(searchTerm.toLowerCase());
    const correspondType =
      selectedType === 'Tous' ||
      (selectedType === 'National' && e.est_nationale) ||
      (selectedType === 'Épreuve' && !e.est_nationale);
    return correspondRecherche && correspondType;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar role={utilisateur?.role} nom={`${utilisateur?.prenom} ${utilisateur?.nom}`} />

      <div className="flex-1 p-6 md:p-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">📚 Bibliothèque d'Épreuves</h1>
          <p className="text-sm text-gray-500 mt-1">
            Consultez et téléchargez les épreuves mises à disposition.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200">
            {error}
          </div>
        )}

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
          <input
            type="text"
            placeholder="🔍 Rechercher par titre, matière, auteur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-72 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
            {['Tous', 'Épreuve', 'National'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  selectedType === type
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Chargement...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-sm font-bold text-gray-700 bg-gray-50/70">
                    <th className="p-4">Titre</th>
                    <th className="p-4">Classe</th>
                    <th className="p-4">Matière</th>
                    <th className="p-4">Auteur</th>
                    <th className="p-4">Année</th>
                    <th className="p-4 text-center">Type</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                  {epreuvesFiltrees.length > 0 ? (
                    epreuvesFiltrees.map((epreuve) => (
                      <tr key={epreuve.id} className="hover:bg-gray-50/40 transition-colors">
                        <td className="p-4 font-semibold text-gray-950">{epreuve.titre}</td>
                        <td className="p-4">
                          <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                            {epreuve.classe_nom}
                          </span>
                        </td>
                        <td className="p-4 text-gray-600">{epreuve.matiere_nom}</td>
                        <td className="p-4 text-gray-600">{epreuve.professeur_nom}</td>
                        <td className="p-4 text-gray-500">{epreuve.annee}</td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                            epreuve.est_nationale
                              ? 'bg-purple-50 text-purple-700 border border-purple-100'
                              : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {epreuve.est_nationale ? 'National' : epreuve.type}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleTelecharger(epreuve.id, epreuve.titre)}
                            className="text-blue-600 hover:text-blue-800 font-semibold text-xs bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition-colors"
                          >
                            📥 Télécharger
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="p-8 text-center text-gray-400 italic">
                        Aucun document ne correspond à vos critères.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}