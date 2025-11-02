// Fichier: src/app/api/prof/classes/[classeId]/etudiants/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isProf } from '@/lib/auth'; // On utilise notre helper

export const dynamic = 'force-dynamic';

//
// VÉRIFIEZ BIEN CETTE LIGNE : 'export' est requis
// Et nous n'utilisons plus 'context'
//
export async function GET(
  request: NextRequest
) {
  let classeId: string | undefined;

  try {
    // --- NOUVELLE FAÇON D'OBTENIR L'ID ---
    const url = new URL(request.url);
    // L'URL est: /api/prof/classes/ID_CLASSE/etudiants
    const pathParts = url.pathname.split('/');
    classeId = pathParts[pathParts.length - 2]; // On prend l'avant-dernier segment

    if (!classeId || classeId.length < 10) {
       return NextResponse.json({ message: "ID de classe invalide" }, { status: 400 });
    }

    // 1. Vérifier si l'utilisateur est un Professeur
    if (!(await isProf(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    // 2. Récupérer les étudiants de cette classe
    const etudiants = await prisma.utilisateur.findMany({
      where: {
        classeId: classeId, // Utiliser l'ID parsé
        role: 'ETUDIANT', // S'assurer qu'on ne prend que les étudiants
      },
      select: { // On ne renvoie que ce qui est nécessaire
        id: true,
        nom: true,
        prenom: true,
      },
      orderBy: {
        nom: 'asc',
      },
    });

    return NextResponse.json(etudiants, { status: 200 });

  } catch (error) {
    console.error(`Erreur API /prof/classes/${classeId || 'ID_INCONNU'}/etudiants:`, error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}