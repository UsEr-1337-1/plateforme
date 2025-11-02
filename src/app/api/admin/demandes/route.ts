// Fichier: src/app/api/admin/demandes/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as jwt from 'jsonwebtoken';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic'; // Forcer la route à être dynamique

const JWT_SECRET = process.env.JWT_SECRET || 'votre-super-secret-a-changer';

// Fonction simple pour vérifier si l'utilisateur est un Admin
async function isAdmin(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get('authToken');
  if (!token) return false;

  try {
    const payload = jwt.verify(token.value, JWT_SECRET) as { role: RoleUtilisateur };
    return payload.role === RoleUtilisateur.ADMIN;
  } catch (error) {
    return false;
  }
}

//
// VÉRIFIEZ BIEN CETTE LIGNE ! Pas de "default"
//
export async function GET(request: NextRequest) {
  try {
    // 1. Vérifier si l'utilisateur est un Admin
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    // 2. Récupérer toutes les demandes
    const demandes = await prisma.demandeDocument.findMany({
      include: {
        etudiant: {
          select: {
            nom: true,
            prenom: true,
            email: true,
          },
        },
      },
      orderBy: {
        date_demande: 'desc',
      },
    });

    // 3. Renvoyer les données
    return NextResponse.json(demandes, { status: 200 });

  } catch (error) {
    console.error('Erreur API /admin/demandes:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

// IMPORTANT: N'ajoutez PAS un 'export default' ici