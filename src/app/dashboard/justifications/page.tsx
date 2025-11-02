// Fichier: src/app/dashboard/justifications/page.tsx

"use client"; // <-- LA CORRECTION EST ICI. CE DOIT ÊTRE LA LIGNE 1.

import { useState, useEffect } from 'react';
import { StatusAbsence } from '@prisma/client';

// --- Définition des Types ---
interface Absence {
  id: string;
  date_absence: string;
  status: StatusAbsence;
  justificatif_url: string | null;
  etudiant: {
    nom: string;
    prenom: string;
  };
  seance: {
    enseignement: {
      element: {
        nom: string; // Nom de la matière
      };
    };
  };
}

export default function JustificationsPage() {
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fonction pour charger les données
  async function loadAbsences() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/justifications'); // API GET
      if (!res.ok) throw new Error('Échec du chargement des justifications');
      const data = await res.json();
      setAbsences(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAbsences();
  }, []);

  // Fonction pour mettre à jour le statut
  const handleUpdateStatus = async (id: string, status: StatusAbsence) => {
    try {
      const res = await fetch(`/api/admin/justifications/${id}`, { // API PATCH
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: status }),
      });

      if (!res.ok) {
        throw new Error('Échec de la mise à jour');
      }
      
      const updatedAbsence = await res.json();
      // Mettre à jour l'état local pour rafraîchir l'UI
      setAbsences(absences.map(a => (a.id === id ? updatedAbsence : a)));

    } catch (err) {
      alert(`Erreur: ${(err as Error).message}`);
    }
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Justifications des Absences
      </h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cours</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Absence</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Justificatif</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {absences.map((absence) => (
              <tr key={absence.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {absence.etudiant.prenom} {absence.etudiant.nom}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {absence.seance.enseignement.element.nom}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(absence.date_absence).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {absence.justificatif_url ? (
                    <a href={absence.justificatif_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                      Voir Pièce
                    </a>
                  ) : (
                    <span className="text-gray-400">N/A</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {absence.status === 'EN_ATTENTE' && (
                    <>
                      <button 
                        onClick={() => handleUpdateStatus(absence.id, 'NON_JUSTIFIEE')}
                        className="text-red-600 hover:text-red-900 ml-4"
                      >
                        Rejeter
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(absence.id, 'JUSTIFIEE')}
                        className="text-green-600 hover:text-green-900 ml-4"
                      >
                        Justifier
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