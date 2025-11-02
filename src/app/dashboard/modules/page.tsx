// Fichier: src/app/dashboard/modules/page.tsx

"use client";

import { useState, useEffect, FormEvent } from 'react';

// --- Définition des Types ---
interface Filiere {
  id: string;
  nom: string;
}

interface Module {
  id: string;
  nom: string;
  filiereId: string;
  filiere: { // Info incluse par l'API GET
    nom: string;
  };
}

interface ElementDeModule {
  id: string;
  nom: string;
  moduleId: string;
  module: { // Info incluse par l'API GET
    nom: string;
  };
}

export default function ModulesPage() {
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [elements, setElements] = useState<ElementDeModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // États pour les formulaires
  const [moduleNom, setModuleNom] = useState('');
  const [moduleFiliereId, setModuleFiliereId] = useState('');
  const [elementNom, setElementNom] = useState('');
  const [elementModuleId, setElementModuleId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  
  // --- Chargement des données ---
  const loadData = async () => {
    try {
      // Charger les filières (pour le formulaire), les modules, et les éléments
      const [resFilieres, resModules, resElements] = await Promise.all([
        fetch('/api/admin/filieres'),
        fetch('/api/admin/modules'),
        fetch('/api/admin/elements'),
      ]);
      if (!resFilieres.ok || !resModules.ok || !resElements.ok) {
        throw new Error('Échec du chargement des données');
      }
      const dataFilieres = await resFilieres.json();
      const dataModules = await resModules.json();
      const dataElements = await resElements.json();
      
      setFilieres(dataFilieres);
      setModules(dataModules);
      setElements(dataElements);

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

  const handleAddModule = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!moduleFiliereId) {
      setFormError('Veuillez sélectionner une filière.');
      return;
    }
    try {
      const res = await fetch('/api/admin/modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: moduleNom, filiereId: moduleFiliereId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Échec de la création');
      setModuleNom('');
      setModuleFiliereId('');
      loadData(); // Recharger tout
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  const handleAddElement = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!elementModuleId) {
      setFormError('Veuillez sélectionner un module.');
      return;
    }
    try {
      const res = await fetch('/api/admin/elements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: elementNom, moduleId: elementModuleId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Échec de la création');
      setElementNom('');
      setElementModuleId('');
      loadData(); // Recharger tout
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  // --- Rendu (HTML) ---

  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Gestion des Modules
      </h1>
      
      {formError && (
        <div className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-md">
          {formError}
        </div>
      )}

      {/* Grille de 2 colonnes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Colonne 1: Gestion des Modules */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Modules</h2>
          {/* Formulaire d'ajout de module */}
          <form onSubmit={handleAddModule} className="space-y-4 mb-4">
            <input 
              type="text" 
              value={moduleNom}
              onChange={(e) => setModuleNom(e.target.value)}
              placeholder="Nom du nouveau module"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" 
            />
            <select value={moduleFiliereId} onChange={(e) => setModuleFiliereId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
              <option value="">-- Sélectionner une filière --</option>
              {filieres.map((filiere) => (
                <option key={filiere.id} value={filiere.id}>{filiere.nom}</option>
              ))}
            </select>
            <button type="submit" className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
              Ajouter Module
            </button>
          </form>
          {/* Tableau des modules */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom Module</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Filière</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {modules.map((module) => (
                  <tr key={module.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{module.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{module.filiere.nom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Colonne 2: Gestion des Éléments de Module */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Éléments de Module</h2>
          {/* Formulaire d'ajout d'élément */}
          <form onSubmit={handleAddElement} className="space-y-4 mb-4">
            <input 
              type="text" 
              value={elementNom}
              onChange={(e) => setElementNom(e.target.value)}
              placeholder="Nom du nouvel élément"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" 
            />
            <select value={elementModuleId} onChange={(e) => setElementModuleId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
              <option value="">-- Sélectionner un module --</option>
              {modules.map((module) => (
                <option key={module.id} value={module.id}>{module.nom}</option>
              ))}
            </select>
            <button type="submit" className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
              Ajouter Élément
            </button>
          </form>
          {/* Tableau des éléments */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom Élément</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Module Parent</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {elements.map((element) => (
                  <tr key={element.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{element.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{element.module.nom}</td>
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