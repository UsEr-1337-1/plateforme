// Fichier: src/app/dashboard/mes-ressources/page.tsx
"use client";

import { useState, useEffect, FormEvent } from 'react';

// --- Types ---
interface Enseignement {
  id: string;
  element: { id: string, nom: string };
  classe: { id: string, nom: string };
}

export default function MesRessourcesPage() {
  const [enseignements, setEnseignements] = useState<Enseignement[]>([]);
  const [selectedEnsId, setSelectedEnsId] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Étape 1: Charger les cours (enseignements) du prof
  useEffect(() => {
    async function loadEnseignements() {
      setLoading(true);
      try {
        // On réutilise l'API de la page "Notes"
        const res = await fetch('/api/prof/enseignements'); 
        if (!res.ok) throw new Error('Échec du chargement des cours');
        const data = await res.json();
        setEnseignements(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    loadEnseignements();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  // Étape 2: Soumettre le formulaire
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!file || !selectedEnsId) {
      setError("Veuillez sélectionner un cours et un fichier.");
      return;
    }
    
    setIsUploading(true);

    // On utilise FormData pour envoyer le fichier
    const formData = new FormData();
    formData.append('file', file);
    formData.append('enseignementId', selectedEnsId);

    try {
      const res = await fetch('/api/prof/ressources', {
        method: 'POST',
        body: formData, // Pas de 'Content-Type'
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Échec de l\'upload');
      }

      setMessage(`Fichier "${data.nom_fichier}" uploadé avec succès !`);
      // Réinitialiser
      setFile(null);
      setSelectedEnsId('');
      // (Idéalement, on devrait aussi vider l'input type="file" ici)

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  // --- Rendu (HTML) ---

  if (loading) return <p>Chargement de vos cours...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Gestion de Mes Ressources
      </h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8 space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800">Uploader un nouveau fichier</h2>

        {error && <p className="p-3 text-sm text-red-800 bg-red-100 rounded-md">{error}</p>}
        {message && <p className="p-3 text-sm text-green-800 bg-green-100 rounded-md">{message}</p>}

        {/* Sélecteur de cours */}
        <div>
          <label htmlFor="coursSelect" className="block text-sm font-medium text-gray-700">
            1. Sélectionner un cours (Matière / Classe)
          </label>
          <select 
            id="coursSelect"
            value={selectedEnsId}
            onChange={(e) => setSelectedEnsId(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
            required
          >
            <option value="">-- Choisir un cours --</option>
            {enseignements.map((ens) => (
              <option key={ens.id} value={ens.id}>
                {ens.element.nom} - (Classe: {ens.classe.nom})
              </option>
            ))}
          </select>
        </div>

        {/* Sélecteur de fichier */}
        <div>
          <label htmlFor="fileUpload" className="block text-sm font-medium text-gray-700">
            2. Sélectionner un fichier
          </label>
          <input 
            type="file" 
            id="fileUpload"
            onChange={handleFileChange} 
            className="mt-1 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none" 
            required
          />
        </div>
        
        {/* Bouton de soumission */}
        <div>
          <button
            type="submit"
            disabled={isUploading || !file || !selectedEnsId}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
          >
            {isUploading ? 'Upload en cours...' : 'Uploader le fichier'}
          </button>
        </div>
      </form>

      {/* TODO: On pourrait ajouter ici un tableau qui liste les ressources déjà uploadées */}
    </div>
  );
}