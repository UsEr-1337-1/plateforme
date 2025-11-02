// Fichier: src/app/dashboard/enseignements/page.tsx

"use client";

import { useState, useEffect, FormEvent } from 'react';
import { RoleUtilisateur } from '@prisma/client';

// --- Définition des Types ---
interface Professeur {
  id: string;
  nom: string;
  prenom: string;
  role: RoleUtilisateur;
}

interface ElementDeModule {
  id: string;
  nom: string;
}

interface Classe {
  id: string;
  nom: string;
}

interface Enseignement {
  id: string;
  professeur: { nom: string, prenom: string };
  element: { nom: string };
  classe: { nom: string };
}

export default function EnseignementsPage() {
  const [professeurs, setProfesseurs] = useState<Professeur[]>([]);
  const [elements, setElements] = useState<ElementDeModule[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [enseignements, setEnseignements] = useState<Enseignement[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // États pour le formulaire
  const [professeurId, setProfesseurId] = useState('');
  const [elementId, setElementId] = useState('');
  const [classeId, setClasseId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  
  // --- Chargement des données ---
  const loadData = async () => {
    try {
      const [resUsers, resElements, resClasses, resEnseignements] = await Promise.all([
        fetch('/api/admin/utilisateurs'), // Récupère tous les utilisateurs
        fetch('/api/admin/elements'),
        fetch('/api/admin/classes'),
        fetch('/api/admin/enseignements'),
      ]);
      if (!resUsers.ok || !resElements.ok || !resClasses.ok || !resEnseignements.ok) {
        throw new Error('Échec du chargement des données');
      }
      
      const allUsers = await resUsers.json();
      const dataElements = await resElements.json();
      const dataClasses = await resClasses.json();
      const dataEnseignements = await resEnseignements.json();

      // On filtre pour ne garder que les professeurs
      setProfesseurs(allUsers.filter((user: Professeur) => user.role === RoleUtilisateur.PROFESSEUR));
      setElements(dataElements);
      setClasses(dataClasses);
      setEnseignements(dataEnseignements);

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Gestion du formulaire ---
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!professeurId || !elementId || !classeId) {
      setFormError('Veuillez remplir tous les champs.');
      return;
    }
    try {
      const res = await fetch('/api/admin/enseignements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ professeurId, elementId, classeId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Échec de la création');
      
      // Réinitialiser le formulaire et recharger les données
      setProfesseurId('');
      setElementId('');
      setClasseId('');
      loadData(); 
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
        Assignations des Professeurs
      </h1>
      
      {/* Formulaire d'assignation */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Nouvelle Assignation</h2>
        {formError && (
          <div className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-md">
            {formError}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Sélecteur Professeur */}
          <select value={professeurId} onChange={(e) => setProfesseurId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
            <option value="">-- Sélectionner un Professeur --</option>
            {professeurs.map((prof) => (
              <option key={prof.id} value={prof.id}>{prof.prenom} {prof.nom}</option>
            ))}
          </select>
          
          {/* Sélecteur Élément */}
          <select value={elementId} onChange={(e) => setElementId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
            <option value="">-- Sélectionner un Élément --</option>
            {elements.map((el) => (
              <option key={el.id} value={el.id}>{el.nom}</option>
            ))}
          </select>
          
          {/* Sélecteur Classe */}
          <select value={classeId} onChange={(e) => setClasseId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
            <option value="">-- Sélectionner une Classe --</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>{cls.nom}</option>
            ))}
          </select>
          
          <button type="submit" className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
            Assigner
          </button>
        </div>
      </form>

      {/* Tableau des assignations existantes */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Assignations Actuelles</h2>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Professeur</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élément de Module</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {enseignements.map((ens) => (
              <tr key={ens.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{ens.professeur.prenom} {ens.professeur.nom}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{ens.element.nom}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{ens.classe.nom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}