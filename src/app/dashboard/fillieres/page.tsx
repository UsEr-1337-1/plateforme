// Fichier: src/app/dashboard/filieres/page.tsx

"use client";

import { useState, useEffect, FormEvent } from 'react';

// --- Définition des Types ---
interface Filiere {
  id: string;
  nom: string;
}

interface Classe {
  id: string;
  nom: string;
  filiereId: string;
}

// Interface pour la classe avec le nom de la filière (plus facile à afficher)
interface ClasseAvecFiliere extends Classe {
  filiereNom: string;
}

export default function FilieresPage() {
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // États pour les formulaires
  const [filiereNom, setFiliereNom] = useState('');
  const [classeNom, setClasseNom] = useState('');
  const [classeFiliereId, setClasseFiliereId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  
  // --- Chargement des données ---
  const loadData = async () => {
    try {
      const [resFilieres, resClasses] = await Promise.all([
        fetch('/api/admin/filieres'),
        fetch('/api/admin/classes'),
      ]);
      if (!resFilieres.ok || !resClasses.ok) {
        throw new Error('Échec du chargement des données');
      }
      const dataFilieres = await resFilieres.json();
      const dataClasses = await resClasses.json();
      setFilieres(dataFilieres);
      setClasses(dataClasses);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Gestion des formulaires ---

  const handleAddFiliere = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const res = await fetch('/api/admin/filieres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: filiereNom }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Échec de la création');
      setFiliereNom('');
      loadData(); // Recharger tout
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  const handleAddClasse = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!classeFiliereId) {
      setFormError('Veuillez sélectionner une filière.');
      return;
    }
    try {
      const res = await fetch('/api/admin/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: classeNom, filiereId: classeFiliereId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Échec de la création');
      setClasseNom('');
      setClasseFiliereId('');
      loadData(); // Recharger tout
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  // --- Rendu (HTML) ---

  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  // Enrichir les classes avec le nom de la filière pour l'affichage
  const classesAvecFiliere: ClasseAvecFiliere[] = classes.map(classe => ({
    ...classe,
    filiereNom: filieres.find(f => f.id === classe.filiereId)?.nom || 'Inconnue',
  }));

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Gestion des Filières et Classes
      </h1>
      
      {formError && (
        <div className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-md">
          {formError}
        </div>
      )}

      {/* Grille de 2 colonnes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Colonne 1: Gestion des Filières */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Filières</h2>
          {/* Formulaire d'ajout de filière */}
          <form onSubmit={handleAddFiliere} className="flex mb-4">
            <input 
              type="text" 
              value={filiereNom}
              onChange={(e) => setFiliereNom(e.target.value)}
              placeholder="Nom de la nouvelle filière"
              required
              className="flex-grow px-3 py-2 border border-gray-300 rounded-l-md text-gray-900" 
            />
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-r-md hover:bg-indigo-700">
              Ajouter
            </button>
          </form>
          {/* Tableau des filières */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th></tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filieres.map((filiere) => (
                  <tr key={filiere.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{filiere.nom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Colonne 2: Gestion des Classes */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Classes</h2>
          {/* Formulaire d'ajout de classe */}
          <form onSubmit={handleAddClasse} className="space-y-4 mb-4">
            <input 
              type="text" 
              value={classeNom}
              onChange={(e) => setClasseNom(e.target.value)}
              placeholder="Nom de la nouvelle classe"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" 
            />
            <select value={classeFiliereId} onChange={(e) => setClasseFiliereId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
              <option value="">-- Sélectionner une filière --</option>
              {filieres.map((filiere) => (
                <option key={filiere.id} value={filiere.id}>{filiere.nom}</option>
              ))}
            </select>
            <button type="submit" className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
              Ajouter Classe
            </button>
          </form>
          {/* Tableau des classes */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom Classe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Filière</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {classesAvecFiliere.map((classe) => (
                  <tr key={classe.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{classe.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{classe.filiereNom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}