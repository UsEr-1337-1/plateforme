// Fichier: src/app/dashboard/notes/page.tsx

"use client";

import { useState, useEffect } from 'react';
import { TypeNote } from '@prisma/client'; // Importer l'enum

// --- Définition des Types ---
interface Enseignement {
  id: string;
  element: { id: string, nom: string };
  classe: { id: string, nom: string };
}

interface Etudiant {
  id: string;
  nom: string;
  prenom: string;
}

// Type pour l'état de nos notes (clé = etudiantId)
type NoteState = {
  valeur: string;
  type: TypeNote;
}

// Obtenir la liste des types de note depuis l'enum
const typesDeNote = Object.values(TypeNote);

export default function NotesPage() {
  const [enseignements, setEnseignements] = useState<Enseignement[]>([]);
  const [etudiants, setEtudiants] = useState<Etudiant[]>([]);
  const [selectedEnsId, setSelectedEnsId] = useState<string>('');
  
  // NOUVEAU: État pour gérer les notes
  const [notes, setNotes] = useState<Map<string, NoteState>>(new Map());
  const [isSaving, setIsSaving] = useState(false);

  const [loadingEns, setLoadingEns] = useState(true);
  const [loadingEtudiants, setLoadingEtudiants] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Étape 1: Charger les cours du prof (inchangé)
  useEffect(() => {
    async function loadEnseignements() {
      try {
        const res = await fetch('/api/prof/enseignements');
        if (!res.ok) throw new Error('Échec du chargement des cours');
        const data = await res.json();
        setEnseignements(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoadingEns(false);
      }
    }
    loadEnseignements();
  }, []);

  // Étape 2: Charger les étudiants quand un cours est sélectionné
  const handleCoursChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const ensId = event.target.value;
    setSelectedEnsId(ensId);
    setNotes(new Map()); // Réinitialiser les notes à chaque changement de classe

    if (!ensId) {
      setEtudiants([]);
      return;
    }
    const selected = enseignements.find(e => e.id === ensId);
    if (!selected) return;

    setLoadingEtudiants(true);
    try {
      const res = await fetch(`/api/prof/classes/${selected.classe.id}/etudiants`);
      if (!res.ok) throw new Error('Échec du chargement des étudiants');
      const data = await res.json();
      setEtudiants(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingEtudiants(false);
    }
  };

  // NOUVEAU: Gérer les changements dans les inputs
  const handleNoteChange = (etudiantId: string, field: 'valeur' | 'type', value: string) => {
    const newNotes = new Map(notes);
    const noteActuelle = newNotes.get(etudiantId) || { valeur: '', type: TypeNote.CONTROLE };
    
    if (field === 'valeur') {
      noteActuelle.valeur = value;
    } else {
      noteActuelle.type = value as TypeNote;
    }
    
    newNotes.set(etudiantId, noteActuelle);
    setNotes(newNotes);
  };

  // NOUVEAU: Enregistrer les notes
  const handleSaveNotes = async () => {
    if (!selectedEnsId) return;
    
    const selectedElementId = enseignements.find(e => e.id === selectedEnsId)?.element.id;
    if (!selectedElementId) return;

    setIsSaving(true);
    setError(null);

    // Préparer les données: ne garder que les étudiants qui ont une note
    const notesToSave = Array.from(notes.entries())
      .filter(([id, note]) => note.valeur.trim() !== '') // Ne pas envoyer les notes vides
      .map(([etudiantId, note]) => ({
        etudiantId: etudiantId,
        valeur: note.valeur,
        type: note.type,
      }));

    if (notesToSave.length === 0) {
      setError("Aucune note n'a été saisie.");
      setIsSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/prof/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          elementId: selectedElementId,
          notesToSave: notesToSave,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Échec de l\'enregistrement');
      }

      alert('Notes enregistrées avec succès !');
      setNotes(new Map()); // Réinitialiser le formulaire

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  // --- Rendu (HTML) ---

  if (loadingEns) return <p>Chargement de vos cours...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Saisie des Notes
      </h1>
      
      {error && (
        <div className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-md">
          {error}
        </div>
      )}

      {/* Sélecteur de cours (inchangé) */}
      <div className="mb-6 max-w-lg">
        <label htmlFor="coursSelect" className="block text-sm font-medium text-gray-700 mb-2">
          Sélectionner un cours (Matière / Classe)
        </label>
        <select 
          id="coursSelect"
          value={selectedEnsId}
          onChange={handleCoursChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
        >
          <option value="">-- Choisir un cours --</option>
          {enseignements.map((ens) => (
            <option key={ens.id} value={ens.id}>
              {ens.element.nom} - (Classe: {ens.classe.nom})
            </option>
          ))}
        </select>
      </div>

      {/* Tableau des étudiants (MAINTENANT INTERACTIF) */}
      {loadingEtudiants && <p>Chargement des étudiants...</p>}
      
      {!loadingEtudiants && etudiants.length > 0 && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type de Note</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Note / 20</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {etudiants.map((etudiant) => (
                <tr key={etudiant.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {etudiant.prenom} {etudiant.nom}
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={notes.get(etudiant.id)?.type || TypeNote.CONTROLE}
                      onChange={(e) => handleNoteChange(etudiant.id, 'type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    >
                      {typesDeNote.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.25"
                      value={notes.get(etudiant.id)?.valeur || ''}
                      onChange={(e) => handleNoteChange(etudiant.id, 'valeur', e.target.value)}
                      placeholder="Saisir note..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 bg-gray-50 text-right">
             <button
                onClick={handleSaveNotes}
                disabled={isSaving}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
             >
                {isSaving ? 'Enregistrement...' : 'Enregistrer les notes'}
             </button>
          </div>
        </div>
      )}
    </div>
  );
}