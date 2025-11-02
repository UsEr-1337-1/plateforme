// Fichier: src/app/dashboard/ressources/page.tsx
"use client";

import { useState, useEffect } from 'react';

// --- Types ---
interface Ressource {
  id: string;
  nom_fichier: string;
  url_fichier: string;
  date_upload: string;
  enseignement: {
    element: { nom: string };
    professeur: { nom: string, prenom: string };
  };
}

export default function RessourcesPage() {
  const [ressources, setRessources] = useState<Ressource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadRessources() {
      setLoading(true);
      try {
        const res = await fetch('/api/etudiant/ressources');
        if (!res.ok) throw new Error('Échec du chargement des ressources');
        const data = await res.json();
        setRessources(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    loadRessources();
  }, []);


  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Ressources de Cours
      </h1>
      
      {ressources.length === 0 && (
         <p className="text-gray-500">Aucune ressource n'a été publiée pour votre classe pour l'instant.</p>
      )}

      {ressources.length > 0 && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Matière</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Professeur</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fichier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Lien</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {ressources.map((res) => (
                <tr key={res.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{res.enseignement.element.nom}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{res.enseignement.professeur.prenom} {res.enseignement.professeur.nom}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{res.nom_fichier}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(res.date_upload).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <a 
                      href={res.url_fichier} 
                      target="_blank" // Ouvre dans un nouvel onglet
                      rel="noopener noreferrer" 
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      Télécharger
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}