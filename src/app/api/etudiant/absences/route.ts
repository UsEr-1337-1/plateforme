// Fichier: src/app/api/etudiant/absences/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste des absences de l'étudiant connecté
 */
export async function GET(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload || payload.role !== RoleUtilisateur.ETUDIANT) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const absences = await prisma.absence.findMany({
      where: {
        etudiantId: payload.userId, // Filtrer par l'ID de l'étudiant
      },
      include: {
        seance: {
          include: {
            enseignement: {
              include: {
                element: { select: { nom: true } }, // Nom de la matière
              },
            },
          },
        },
      },
      orderBy: {
        date_absence: 'desc',
      },
    });

    return NextResponse.json(absences, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /etudiant/absences:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}