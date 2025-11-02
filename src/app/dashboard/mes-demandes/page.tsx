// Fichier: src/app/dashboard/mes-demandes/page.tsx

"use client";

import { useState, useEffect, FormEvent } from 'react';
import { DemandeDocument, TypeDemande, StatusDemande } from '@prisma/client';

// Obtenir la liste des types de demande depuis l'enum
const typesDeDemande = Object.values(TypeDemande);

export default function MesDemandesPage() {
  const [demandes, setDemandes] = useState<DemandeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // État pour le formulaire
  const [typeDemande, setTypeDemande] = useState<TypeDemande>(TypeDemande.ATTESTATION_SCOLARITE);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Chargement des données ---
  async function loadDemandes() {
    setLoading(true);
    try {
      const res = await fetch('/api/etudiant/demandes');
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

  // --- Gestion du formulaire ---
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch('/api/etudiant/demandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: typeDemande }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Échec de la soumission');
      }
      
      setMessage('Votre demande a été soumise avec succès.');
      loadDemandes(); // Recharger la liste
      
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Rendu (HTML) ---

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Mes Demandes de Documents
      </h1>

      {/* Formulaire de nouvelle demande */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Nouvelle Demande</h2>
        
        {error && <p className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-md">{error}</p>}
        {message && <p className="p-3 mb-4 text-sm text-green-800 bg-green-100 rounded-md">{message}</p>}

        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1">
            <label htmlFor="typeSelect" className="block text-sm font-medium text-gray-700">
              Type de document
            </label>
            <select
              id="typeSelect"
              value={typeDemande}
              onChange={(e) => setTypeDemande(e.target.value as TypeDemande)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
            >
              {typesDeDemande.map(type => (
                <option key={type} value={type}>{type.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
          >
            {isSubmitting ? 'Soumission...' : 'Soumettre la demande'}
          </button>
        </div>
      </form>

      {/* Tableau de suivi */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Historique de mes demandes</h2>
      {loading && <p>Chargement de l'historique...</p>}
      {!loading && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Document</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {demandes.map((demande) => (
                <tr key={demande.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{demande.type.replace(/_/g, ' ')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(demande.date_demande).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      demande.status === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' : 
                      demande.status === 'ACCEPTEE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {demande.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {demande.status === 'ACCEPTEE' && demande.generated_pdf_url ? (
                      <a href={demande.generated_pdf_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                        Télécharger
                      </a>
                    ) : (
                      '--'
                    )}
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