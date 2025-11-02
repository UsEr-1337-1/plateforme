// Fichier: src/app/dashboard/utilisateurs/page.tsx

"use client"; // Nécessaire pour les hooks (useState, useEffect) et les formulaires

import { useState, useEffect, FormEvent } from 'react';
import { RoleUtilisateur } from '@prisma/client'; // Importer l'enum

// --- Définition des Types ---

// Type pour une classe (vient de l'API classes)
interface Classe {
  id: string;
  nom: string;
}

// Type pour un utilisateur (vient de l'API utilisateurs)
interface Utilisateur {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: RoleUtilisateur;
  classe?: { // La classe est optionnelle
    nom: string;
  };
}

// --- Composant Principal ---

export default function UtilisateursPage() {
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // État pour le formulaire d'ajout
  const [showModal, setShowModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  
  // État pour les champs du formulaire
  const [email, setEmail] = useState('');
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<RoleUtilisateur>(RoleUtilisateur.ETUDIANT);
  const [classeId, setClasseId] = useState('');

  // --- Fonctions de chargement des données ---

  // Charger tous les utilisateurs
  async function loadUtilisateurs() {
    try {
      const res = await fetch('/api/admin/utilisateurs');
      if (!res.ok) throw new Error('Échec du chargement des utilisateurs');
      const data = await res.json();
      setUtilisateurs(data);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  // Charger toutes les classes
  async function loadClasses() {
    try {
      const res = await fetch('/api/admin/classes');
      if (!res.ok) throw new Error('Échec du chargement des classes');
      const data = await res.json();
      setClasses(data);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  // Chargement initial
  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      await Promise.all([loadUtilisateurs(), loadClasses()]);
      setLoading(false);
    }
    loadInitialData();
  }, []);

  // --- Fonctions du Formulaire ---

  const resetForm = () => {
    setEmail('');
    setPrenom('');
    setNom('');
    setPassword('');
    setRole(RoleUtilisateur.ETUDIANT);
    setClasseId('');
    setFormError(null);
  };

  const handleOpenModal = () => {
    resetForm();
    setShowModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (role === RoleUtilisateur.ETUDIANT && !classeId) {
      setFormError('Veuillez sélectionner une classe pour etudiant.');
      return;
    }

    try {
      const res = await fetch('/api/admin/utilisateurs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          prenom,
          nom,
          password,
          role,
          classeId: role === RoleUtilisateur.ETUDIANT ? classeId : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Échec de la création');
      }

      // Succès !
      setShowModal(false); // Fermer le modal
      loadUtilisateurs(); // Recharger la liste des utilisateurs

    } catch (err) {
      setFormError((err as Error).message);
    }
  };


  // --- Rendu (HTML) ---

  if (loading) return <p>Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur: {error}</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Gestion des Utilisateurs
        </h1>
        <button
          onClick={handleOpenModal}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700"
        >
          + Ajouter un utilisateur
        </button>
      </div>

      {/* Tableau des utilisateurs */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rôle</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {utilisateurs.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.prenom} {user.nom}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.classe?.nom || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal d'ajout d'utilisateur */}
      {showModal && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Nouvel Utilisateur</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 text-sm text-red-800 bg-red-100 rounded-md">
                  {formError}
                </div>
              )}
              
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" />
              <input type="text" placeholder="Prénom" value={prenom} onChange={(e) => setPrenom(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" />
              <input type="text" placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" />
              <input type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" />
              
              <select value={role} onChange={(e) => setRole(e.target.value as RoleUtilisateur)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
                <option value={RoleUtilisateur.ETUDIANT}>Étudiant</option>
                <option value={RoleUtilisateur.PROFESSEUR}>Professeur</option>
                <option value={RoleUtilisateur.ADMIN}>Admin</option>
              </select>

              {/* Afficher le sélecteur de classe SEULEMENT si le rôle est ETUDIANT */}
              {role === RoleUtilisateur.ETUDIANT && (
                <select value={classeId} onChange={(e) => setClasseId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900">
                  <option value="">-- Sélectionner une classe --</option>
                  {classes.map((classe) => (
                    <option key={classe.id} value={classe.id}>{classe.nom}</option>
                  ))}
                </select>
              )}

              <div className="flex justify-end space-x-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400">
                  Annuler
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}