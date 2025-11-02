// Fichier: src/app/components/Sidebar.tsx
"use client";

import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { RoleUtilisateur } from '@prisma/client';
import React from 'react';

// --- Icônes ---
const IconMaison = () => <span>🏠</span>;
const IconDocument = () => <span>📄</span>;
const IconAbsence = () => <span>⚠️</span>;
const IconUtilisateurs = () => <span>🧑‍💼</span>;
const IconStructure = () => <span>🏛️</span>;
const IconModules = () => <span>📚</span>;
const IconAssignations = () => <span>🔗</span>;
const IconCalendrier = () => <span>📅</span>;
const IconLogout = () => <span>🚪</span>;
const IconNotes = () => <span>🎓</span>;
const IconRessources = () => <span>📁</span>;
const IconMessages = () => <span>✉️</span>;


// --- Listes de liens ---

const adminLinks: NavLink[] = [
  { href: '/dashboard', label: 'Tableau de Bord', icon: IconMaison },
  { href: '/dashboard/demandes', label: 'Demandes Docs', icon: IconDocument },
  { href: '/dashboard/justifications', label: 'Justifications', icon: IconAbsence },
  { href: '/dashboard/utilisateurs', label: 'Utilisateurs', icon: IconUtilisateurs },
  { href: '/dashboard/fillieres', label: 'Filières & Classes', icon: IconStructure },
  { href: '/dashboard/modules', label: 'Modules & Éléments', icon: IconModules },
  { href: '/dashboard/enseignements', label: 'Assignations Profs', icon: IconAssignations },
  { href: '/dashboard/emploi-du-temps', label: 'Emploi du Temps', icon: IconCalendrier },
];

const profLinks: NavLink[] = [
  { href: '/dashboard', label: 'Mon Emploi du Temps', icon: IconCalendrier },
  { href: '/dashboard/notes', label: 'Saisie des Notes', icon: IconNotes },
  { href: '/dashboard/mes-ressources', label: 'Mes Ressources', icon: IconRessources },
  { href: '/dashboard/messagerie', label: 'Messagerie', icon: IconMessages },
];


// NOUVEAU: Liens pour l'ÉTUDIANT
const etudiantLinks: NavLink[] = [
  { href: '/dashboard', label: 'Tableau de Bord', icon: IconMaison },
  { href: '/dashboard/mes-demandes', label: 'Mes Demandes', icon: IconDocument }, // <-- AJOUTEZ CETTE LIGNE
  { href: '/dashboard/mes-notes', label: 'Mes Notes', icon: IconNotes },
  { href: '/dashboard/mes-absences', label: 'Mes Absences', icon: IconAbsence },
  { href: '/dashboard/ressources', label: 'Ressources de Cours', icon: IconRessources },
  { href: '/dashboard/messagerie', label: 'Messagerie', icon: IconMessages },
];

// --- Interface ---
interface NavLink {
  href: string;
  label: string;
  icon: () => React.JSX.Element;
}

// --- Composant Sidebar ---
export default function Sidebar({ role }: { role: RoleUtilisateur | null }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  let navLinks: NavLink[] = [];
  let title = "Plateforme";

  if (role === RoleUtilisateur.ADMIN) {
    navLinks = adminLinks;
    title = "Plateforme Admin";
  } else if (role === RoleUtilisateur.PROFESSEUR) {
    navLinks = profLinks;
    title = "Espace Professeur";
  } else if (role === RoleUtilisateur.ETUDIANT) { // <-- AJOUTÉ
    navLinks = etudiantLinks;
    title = "Espace Étudiant";
  }

  return (
    <div className="flex flex-col h-screen p-3 w-64 bg-gray-900 text-white shadow-lg">
      <div className="flex items-center mb-5 p-2">
        <span className="text-xl font-bold">{title}</span>
      </div>
      
      <nav className="flex-1 space-y-2 overflow-y-auto">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link 
              key={link.label} 
              href={link.href}
              className={`flex items-center p-2 rounded-lg hover:bg-gray-700 transition-colors ${isActive ? 'bg-indigo-600' : ''}`}
            >
              <link.icon />
              <span className="ml-3">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-2 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center p-2 w-full rounded-lg text-red-400 hover:bg-red-700 hover:text-white transition-colors"
        >
          <IconLogout />
          <span className="ml-3">Se déconnecter</span>
        </button>
      </div>
    </div>
  );
}