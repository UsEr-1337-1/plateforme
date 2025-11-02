// Fichier: src/app/dashboard/mes-notes/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { Note, TypeNote } from '@prisma/client';

// --- Types ---
// Ce que l'API renvoie
interface NoteApi extends Note {
  element: {
    nom: string;
    module: {
      nom: string;
    };
  };
}

// La structure de données que nous allons construire
type GroupedNotes = {
  [moduleNom: string]: {
    notes: NoteApi[];
    moyenne: number;
  };
};

/**
 * Helper: Calcule la moyenne d'un tableau de notes
 */
function calculerMoyenne(notes: NoteApi[]): number {
  if (notes.length === 0) return 0;
  const sum = notes.reduce((acc, note) => acc + note.valeur, 0);
  return parseFloat((sum / notes.length).toFixed(2));
}

export default function MesNotesPage() {
  const [groupedNotes, setGroupedNotes] = useState<GroupedNotes>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadNotes() {
      setLoading(true);
      try {
        const res = await fetch('/api/etudiant/notes');
        if (!res.ok) throw new Error('Échec du chargement des notes');
        const data: NoteApi[] = await res.json();

        // --- Logique de regroupement ---
        const grouped: GroupedNotes = data.reduce((acc, note) => {
          const moduleNom = note.element.module.nom;
          
          // Si le module n'est pas encore dans notre accumulateur
          if (!acc[moduleNom]) {
            acc[moduleNom] = {
              notes: [],
              moyenne: 0,
            };
          }
          
          // Ajouter la note
          acc[moduleNom].notes.push(note);
          return acc;
        }, {} as GroupedNotes);

        // Calculer les moyennes
        for (const moduleNom in grouped) {
          grouped[moduleNom].moyenne = calculerMoyenne(grouped[moduleNom].notes);
        }
        
        setGroupedNotes(grouped);
        // --- Fin de la logique ---

      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }

    loadNotes();
  }, []);


  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Mes Notes Détaillées
      </h1>

      {Object.keys(groupedNotes).length === 0 && (
        <p className="text-gray-500">Aucune note n'a été saisie pour vous pour l'instant.</p>
      )}

      {/* Boucle sur chaque module */}
      <div className="space-y-8">
        {Object.entries(groupedNotes).map(([moduleNom, data]) => (
          <div key={moduleNom} className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* En-tête du Module */}
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">{moduleNom}</h2>
              <div className="text-right">
                <span className="text-sm text-gray-500 block">Moyenne Module</span>
                <span className="text-2xl font-bold text-indigo-600">{data.moyenne.toFixed(2)}/20</span>
              </div>
            </div>
            
            {/* Tableau des notes pour ce module */}
            <table className="min-w-full">
              <tbody className="divide-y divide-gray-200">
                {data.notes.map(note => (
                  <tr key={note.id}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{note.element.nom}</p>
                      <p className="text-xs text-gray-500">{note.type}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-lg font-semibold text-gray-700">{note.valeur.toFixed(2)}/20</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}