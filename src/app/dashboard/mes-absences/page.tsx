// Fichier: src/app/dashboard/mes-absences/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { StatusAbsence } from '@prisma/client';

// --- Types ---
interface Absence {
  id: string;
  date_absence: string;
  status: StatusAbsence;
  justificatif_url: string | null;
  seance: {
    enseignement: {
      element: {
        nom: string; // Nom de la matière
      };
    };
  };
}

// Composant pour le formulaire d'upload
function UploadForm({ absence, onJustificatifSubmitted }: { absence: Absence, onJustificatifSubmitted: (updatedAbsence: Absence) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Veuillez sélectionner un fichier.");
      return;
    }
    
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append('justificatif', file);

    try {
      const res = await fetch(`/api/etudiant/absences/${absence.id}/justifier`, {
        method: 'POST',
        body: formData, // Pas de 'Content-Type', le navigateur le gère
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Échec de l\'envoi');
      }
      
      // Succès! Mettre à jour l'UI parent
      onJustificatifSubmitted(data);

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-2 p-3 bg-gray-50 rounded-md border">
      <label className="block text-sm font-medium text-gray-700">
        Soumettre un justificatif (PDF, JPG...):
      </label>
      <input 
        type="file" 
        onChange={handleFileChange} 
        className="mt-1 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none" 
        required
      />
      <button 
        type="submit" 
        disabled={isSubmitting}
        className="mt-2 px-3 py-1 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
      >
        {isSubmitting ? 'Envoi...' : 'Envoyer'}
      </button>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </form>
  );
}


export default function MesAbsencesPage() {
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadAbsences() {
    setLoading(true);
    try {
      const res = await fetch('/api/etudiant/absences');
      if (!res.ok) throw new Error('Échec du chargement des absences');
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

  // Callback pour mettre à jour une absence dans la liste
  const handleUpdateAbsence = (updatedAbsence: Absence) => {
    setAbsences(absences.map(a => a.id === updatedAbsence.id ? updatedAbsence : a));
  };


  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Mes Absences
      </h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cours</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Justificatif</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {absences.map((absence) => (
              <tr key={absence.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {new Date(absence.date_absence).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {absence.seance.enseignement.element.nom}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    absence.status === 'JUSTIFIEE' ? 'bg-green-100 text-green-800' :
                    absence.status === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {absence.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {absence.status === 'NON_JUSTIFIEE' && (
                    <UploadForm absence={absence} onJustificatifSubmitted={handleUpdateAbsence} />
                  )}
                  {absence.status === 'EN_ATTENTE' && (
                    <span className="text-yellow-700 text-xs">En attente de validation</span>
                  )}
                  {absence.status === 'JUSTIFIEE' && (
                    <span className="text-green-700 text-xs">Approuvé</span>
                  )}
                  {/* Lien pour voir le justificatif soumis */}
                  {absence.justificatif_url && absence.status !== 'NON_JUSTIFIEE' && (
                     <a href={absence.justificatif_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline text-xs block mt-1">
                      Voir ma pièce
                    </a>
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