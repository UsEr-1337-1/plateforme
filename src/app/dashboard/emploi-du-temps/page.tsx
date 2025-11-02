// Fichier: src/app/dashboard/emploi-du-temps/page.tsx

"use client";

import { useState, useEffect, FormEvent } from 'react';
import { JourSemaine } from '@prisma/client';

// --- Définition des Types ---
interface Enseignement {
  id: string;
  professeur: { nom: string, prenom: string };
  element: { nom: string };
  classe: { nom: string };
}

interface Seance {
  id: string;
  jour: JourSemaine;
  heure_debut: string;
  heure_fin: string;
  salle: string | null;
  enseignement: Enseignement; // Type imbriqué
}

export default function EmploiDuTempsPage() {
  const [enseignements, setEnseignements] = useState<Enseignement[]>([]);
  const [seances, setSeances] = useState<Seance[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // États pour le formulaire
  const [enseignementId, setEnseignementId] = useState('');
  const [jour, setJour] = useState<JourSemaine>(JourSemaine.LUNDI);
  const [heureDebut, setHeureDebut] = useState('');
  const [heureFin, setHeureFin] = useState('');
  const [salle, setSalle] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  
  // --- Chargement des données ---
  const loadData = async () => {
    try {
      const [resEns, resSeances] = await Promise.all([
        fetch('/api/admin/enseignements'),
        fetch('/api/admin/seances'),
      ]);
      if (!resEns.ok || !resSeances.ok) {
        throw new Error('Échec du chargement des données');
      }
      
      const dataEns = await resEns.json();
      const dataSeances = await resSeances.json();

      setEnseignements(dataEns);
      setSeances(dataSeances);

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
    if (!enseignementId || !jour || !heureDebut || !heureFin) {
      setFormError('Veuillez remplir tous les champs (sauf salle).');
      return;
    }
    try {
      const res = await fetch('/api/admin/seances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enseignementId: enseignementId,
          jour: jour,
          heure_debut: heureDebut,
          heure_fin: heureFin,
          salle: salle || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Échec de la création');
      
      // Réinitialiser le formulaire et recharger les données
      setEnseignementId('');
      setJour(JourSemaine.LUNDI);
      setHeureDebut('');
      setHeureFin('');
      setSalle('');
      loadData(); 
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  // --- Rendu (HTML) ---

  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  // Obtenir la liste des jours de l'enum pour le <select>
  const joursSemaine = Object.values(JourSemaine);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Gestion de l'Emploi du Temps
      </h1>
      
      {/* Formulaire d'ajout de séance */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Nouvelle Séance</h2>
        {formError && (
          <div className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-md">
            {formError}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Sélecteur Enseignement */}
          <select value={enseignementId} onChange={(e) => setEnseignementId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 col-span-3">
            <option value="">-- Sélectionner un Cours (Prof - Matière - Classe) --</option>
            {enseignements.map((ens) => (
              <option key={ens.id} value={ens.id}>
                {ens.professeur.prenom} {ens.professeur.nom} - {ens.element.nom} - {ens.classe.nom}
              </option>
            ))}
          </select>
          
          {/* Sélecteur Jour */}
          <select value={jour} onChange={(e) => setJour(e.target.value as JourSemaine)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
            {joursSemaine.map((j) => (
              <option key={j} value={j}>{j}</option>
            ))}
          </select>
          
          {/* Heure Début */}
          <input type="time" value={heureDebut} onChange={(e) => setHeureDebut(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" />
          
          {/* Heure Fin */}
          <input type="time" value={heureFin} onChange={(e) => setHeureFin(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" />

           {/* Salle */}
          <input type="text" value={salle} onChange={(e) => setSalle(e.target.value)} placeholder="Salle (optionnel)" className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" />
          
          <button type="submit" className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 col-span-2">
            Ajouter la Séance
          </button>
        </div>
      </form>

      {/* Tableau des séances planifiées */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Emploi du Temps Actuel</h2>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jour</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Heures</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Matière</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Professeur</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salle</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {seances.map((seance) => (
              <tr key={seance.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{seance.jour}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{seance.heure_debut} - {seance.heure_fin}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{seance.enseignement.classe.nom}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{seance.enseignement.element.nom}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{seance.enseignement.professeur.prenom} {seance.enseignement.professeur.nom}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{seance.salle || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}