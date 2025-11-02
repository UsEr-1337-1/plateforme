// Fichier: src/app/dashboard/layout.tsx

import Sidebar from '@/app/components/Sidebar';
import { cookies } from 'next/headers';
import * as jwt from 'jsonwebtoken';
import { RoleUtilisateur } from '@prisma/client';
import { redirect } from 'next/navigation';

interface JwtPayload {
  role: RoleUtilisateur;
}

const JWT_SECRET = process.env.JWT_SECRET || 'votre-super-secret-a-changer';

/**
 * Fonction helper pour lire le rôle - MAINTENANT ASYNCHRONE
 */
//
// --- CORRECTION 1: Ajouter 'async' et 'Promise' ---
//
async function getUserRole(): Promise<RoleUtilisateur | null> {
  //
  // --- CORRECTION 2: Ajouter 'await' ---
  //
  const cookieStore = await cookies(); // Doit être "await"
  const token = cookieStore.get('authToken');
  
  if (!token) return null;

  try {
    const payload = jwt.verify(token.value, JWT_SECRET) as JwtPayload;
    return payload.role;
  } catch (error) {
    return null;
  }
}

//
// --- CORRECTION 3: Le layout DOIT être 'async' maintenant ---
//
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  //
  // --- CORRECTION 4: Ajouter 'await' ---
  //
  const role = await getUserRole(); // Doit "await" la fonction helper

  if (!role) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar role={role} />

      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
}