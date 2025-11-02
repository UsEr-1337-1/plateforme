// Fichier: src/app/dashboard/demandes/page.tsx

"use client";

import { useState, useEffect } from 'react';

// (L'interface DemandeAvecEtudiant ne change pas)
export interface DemandeAvecEtudiant {
  id: string;
  type: string;
  status: string;
  date_demande: string;
  generated_pdf_url: string | null; // On ajoute le lien PDF
  etudiant: {
    nom: string;
    prenom: string;
    email: string;
  };
}

export default function DemandesPage() {
  const [demandes, setDemandes] = useState<DemandeAvecEtudiant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fonction pour charger les données
  async function loadDemandes() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/demandes');
      if (!res.ok) throw new Error('Échec du chargement des demandes');
      const data = await res.json();
      setDemandes(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDemandes();
  }, []);

  // Fonction générique pour mettre à jour le statut
  const handleUpdateStatus = async (id: string, status: 'ACCEPTEE' | 'REJETEE') => {
    try {
      const res = await fetch(`/api/admin/demandes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: status }),
      });

      if (!res.ok) {
        throw new Error('Échec de la mise à jour');
      }

      const updatedDemande = await res.json();

      // Mettre à jour la liste des demandes dans l'état local
      // pour que l'UI se rafraîchisse sans recharger la page
      setDemandes(demandes.map(d => (d.id === id ? updatedDemande : d)));

    } catch (err) {
      alert(`Erreur: ${(err as Error).message}`);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Gestion des Demandes de Documents
      </h1>
      
      {loading && <p>Chargement...</p>}
      {error && <p className="text-red-600">Erreur: {error}</p>}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Étudiant</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type / Lien</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {demandes.map((demande) => (
              <tr key={demande.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{demande.etudiant.prenom} {demande.etudiant.nom}</div>
                  <div className="text-sm text-gray-500">{demande.etudiant.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {demande.type}
                  {/* Si la demande est acceptée et qu'un PDF existe, afficher le lien */}
                  {demande.generated_pdf_url && (
                    <a href={demande.generated_pdf_url} target="_blank" rel="noopener noreferrer" className="block text-xs text-indigo-600 hover:underline">
                      Voir PDF
                    </a>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(demande.date_demande).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    demande.status === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' : 
                    demande.status === 'ACCEPTEE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {demande.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {demande.status === 'EN_ATTENTE' && (
                    <>
                      <button 
                        onClick={() => handleUpdateStatus(demande.id, 'REJETEE')}
                        className="text-red-600 hover:text-red-900 ml-4"
                      >
                        Rejeter
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(demande.id, 'ACCEPTEE')}
                        className="text-indigo-600 hover:text-indigo-900 ml-4"
                      >
                        Approuver
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}