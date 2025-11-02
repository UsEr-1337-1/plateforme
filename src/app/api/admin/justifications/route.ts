// Fichier: src/app/api/admin/justifications/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste des absences en attente de justification
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const absences = await prisma.absence.findMany({
      where: {
        status: 'EN_ATTENTE', // On ne récupère que celles en attente
      },
      include: {
        etudiant: { // Infos de l'étudiant
          select: { nom: true, prenom: true },
        },
        seance: { // Infos sur le cours manqué
          include: {
            enseignement: {
              include: {
                element: { select: { nom: true } }, // Nom de la matière
              },
            },
          },
        },
      },
      orderBy: { date_absence: 'desc' },
    });

    return NextResponse.json(absences, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/justifications:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}