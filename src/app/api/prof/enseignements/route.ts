// Fichier: src/app/api/prof/enseignements/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload, isProf } from '@/lib/auth'; // On utilise nos helpers

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste des enseignements (matière/classe)
 * uniquement pour le professeur connecté.
 */
export async function GET(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);

    // 1. Vérifier si l'utilisateur est un Professeur
    if (!payload || payload.role !== 'PROFESSEUR') {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }
    const professeurId = payload.userId;

    // 2. Récupérer les enseignements de ce prof
    const enseignements = await prisma.enseignement.findMany({
      where: {
        professeurId: professeurId,
      },
      include: {
        element: { // Infos de l'élément (matière)
          select: { id: true, nom: true },
        },
        classe: { // Infos de la classe
          select: { id: true, nom: true },
        },
      },
      orderBy: {
        classe: { nom: 'asc' },
      },
    });

    return NextResponse.json(enseignements, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /prof/enseignements:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}