// Fichier: src/app/api/etudiant/notes/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer toutes les notes de l'étudiant connecté,
 * groupées avec les infos du module.
 */
export async function GET(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload || payload.role !== RoleUtilisateur.ETUDIANT) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const notes = await prisma.note.findMany({
      where: {
        etudiantId: payload.userId,
      },
      include: {
        element: { // Inclure l'élément de module
          select: {
            nom: true,
            module: { // Inclure le module parent
              select: {
                nom: true,
              },
            },
          },
        },
      },
      orderBy: {
        element: { module: { nom: 'asc' } }, // Trier par nom de module
      },
    });

    return NextResponse.json(notes, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /etudiant/notes:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}