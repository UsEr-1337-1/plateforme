// Fichier: src/app/api/admin/justifications/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
import { StatusAbsence } from '@prisma/client';

export const dynamic = 'force-dynamic';

/**
 * PATCH: Mettre à jour le statut d'une absence (JUSTIFIEE ou REJETEE)
 */
export async function PATCH(
  request: NextRequest
) {
  let absenceId: string | undefined;

  try {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    absenceId = pathParts[pathParts.length - 1];

    if (!absenceId || absenceId.length < 10) {
       return NextResponse.json({ message: "ID d'absence invalide" }, { status: 400 });
    }
    
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }
    
    const body = await request.json();
    const { status } = body; // Attendu: 'JUSTIFIEE' ou 'NON_JUSTIFIEE'

    if (!status || (status !== 'JUSTIFIEE' && status !== 'NON_JUSTIFIEE')) {
      return NextResponse.json({ message: 'Statut invalide. Doit être JUSTIFIEE ou NON_JUSTIFIEE.' }, { status: 400 });
    }

    const updatedAbsence = await prisma.absence.update({
      where: { id: absenceId },
      data: {
        status: status as StatusAbsence,
      },
      // Nous incluons les mêmes données que l'API GET pour la réponse
      include: {
        etudiant: { select: { nom: true, prenom: true } },
        seance: {
          include: {
            enseignement: {
              include: {
                element: { select: { nom: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(updatedAbsence, { status: 200 });

  } catch (error) {
    console.error(`Erreur API /admin/justifications/${absenceId || 'ID_INCONNU'}:`, error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}