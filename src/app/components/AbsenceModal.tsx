// Fichier: src/app/components/AbsenceModal.tsx
"use client";

import { RoleUtilisateur } from '@prisma/client';
import { useState, useEffect } from 'react';

// --- Types ---
interface SeanceProf {
  id: string;
  jour: string;
  heure_debut: string;
  heure_fin: string;
  salle: string | null;
  enseignement: {
    element: { nom: string };
    classe: { id: string, nom: string };
  };
}

interface Etudiant {
    id: string;
    nom: string;
    prenom: string;
}

interface AbsenceModalProps {
  seance: SeanceProf | null;
  onClose: () => void;
}

/**
 * Helper pour obtenir la date d'aujourd'hui au format YYYY-MM-DD
 */
function getTodayDateString(): string {
  const today = new Date();
  // Ajuster pour le fuseau horaire local
  const offset = today.getTimezoneOffset();
  const localDate = new Date(today.getTime() - (offset*60*1000));
  return localDate.toISOString().split('T')[0];
}


export default function AbsenceModal({ seance, onClose }: AbsenceModalProps) {
  const [etudiants, setEtudiants] = useState<Etudiant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // NOUVEAU: Gérer la date et les absences
  const [dateAbsence, setDateAbsence] = useState(getTodayDateString());
  const [absentIds, setAbsentIds] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Charger les étudiants quand le modal s'ouvre
  useEffect(() => {
    if (seance) {
      setLoading(true);
      setError(null);
      setAbsentIds(new Set()); // Réinitialiser les coches
      
      // Appeler notre nouvelle API
      fetch(`/api/prof/classes/${seance.enseignement.classe.id}/etudiants`)
        .then(res => {
          if (!res.ok) throw new Error('Échec du chargement des étudiants');
          return res.json();
        })
        .then(data => {
          setEtudiants(data);
        })
        .catch(err => {
          setError((err as Error).message);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [seance]); // Se déclenche à chaque changement de 'seance'

  // Gérer le cochage/décochage
  const handleToggleAbsence = (etudiantId: string) => {
    const newAbsences = new Set(absentIds);
    if (newAbsences.has(etudiantId)) {
      newAbsences.delete(etudiantId);
    } else {
      newAbsences.add(etudiantId);
    }
    setAbsentIds(newAbsences);
  };

  // Soumettre le formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seance) return;
    
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/prof/absences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seanceId: seance.id,
          dateAbsence: dateAbsence,
          etudiantIds: Array.from(absentIds), // Convertir le Set en Array
        }),
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Échec de l\'enregistrement');
      }

      onClose(); // Succès, fermer le modal

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!seance) return null;

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-4">Saisie des Absences</h2>
        <p className="text-lg text-gray-700 mb-1">
          Cours: <span className="font-semibold">{seance.enseignement.element.nom}</span>
        </p>
        <p className="text-md text-gray-600 mb-6">
          Classe: <span className="font-semibold">{seance.enseignement.classe.nom}</span>
        </p>

        <form onSubmit={handleSubmit}>
          {/* Sélecteur de date */}
          <div className="mb-4">
            <label htmlFor="date" className="block text-sm font-medium text-gray-700">
              Date de la séance
            </label>
            <input
              type="date"
              id="date"
              value={dateAbsence}
              onChange={(e) => setDateAbsence(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
              required
            />
          </div>

          {/* Liste des étudiants */}
          <div className="max-h-64 overflow-y-auto border p-4 rounded-md space-y-2">
            {loading && <p>Chargement de la liste des étudiants...</p>}
            {error && <p className="text-red-500">{error}</p>}
            
            {!loading && etudiants.length === 0 && (
                <p className="text-gray-500">Aucun étudiant n'est inscrit dans cette classe.</p>
            )}

            {etudiants.map(etudiant => (
              <div key={etudiant.id} className="flex items-center">
                <input
                  type="checkbox"
                  id={etudiant.id}
                  checked={absentIds.has(etudiant.id)}
                  onChange={() => handleToggleAbsence(etudiant.id)}
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
                <label htmlFor={etudiant.id} className="ml-3 block text-sm font-medium text-gray-900">
                  {etudiant.prenom} {etudiant.nom}
                </label>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-300"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}