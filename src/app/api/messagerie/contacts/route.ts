// Fichier: src/app/api/messagerie/contacts/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';

//
// --- CORRECTION 1: Définir le type pour un contact ---
//
interface Contact {
  id: string;
  nom: string;
  prenom: string;
  role: RoleUtilisateur;
}

export async function GET(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 });
    }

    //
    // --- CORRECTION 2: Appliquer le type à la variable ---
    //
    let contacts: Contact[] = [];

    if (payload.role === RoleUtilisateur.ETUDIANT) {
      // --- Pour un étudiant: Trouver ses professeurs ---
      const etudiant = await prisma.utilisateur.findUnique({
        where: { id: payload.userId },
        select: { classeId: true }
      });
      if (!etudiant || !etudiant.classeId) return NextResponse.json([]);

      const enseignements = await prisma.enseignement.findMany({
        where: { classeId: etudiant.classeId },
        select: { professeurId: true }
      });
      
      const profIds = [...new Set(enseignements.map(e => e.professeurId))];

      contacts = await prisma.utilisateur.findMany({
        where: { id: { in: profIds } },
        select: { id: true, nom: true, prenom: true, role: true }
      });

    } else if (payload.role === RoleUtilisateur.PROFESSEUR) {
      // --- Pour un professeur: Trouver ses étudiants ---
      const enseignements = await prisma.enseignement.findMany({
        where: { professeurId: payload.userId },
        select: { classeId: true }
      });

      const classeIds = [...new Set(enseignements.map(e => e.classeId))];

      contacts = await prisma.utilisateur.findMany({
        where: {
          classeId: { in: classeIds },
          role: RoleUtilisateur.ETUDIANT
        },
        select: { id: true, nom: true, prenom: true, role: true },
        orderBy: { nom: 'asc' }
      });
    }

    return NextResponse.json(contacts, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /messagerie/contacts:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}