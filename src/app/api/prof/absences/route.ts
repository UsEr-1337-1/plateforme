// Fichier: src/app/api/prof/absences/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';
import { StatusAbsence } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);

    // 1. Vérifier si l'utilisateur est un Professeur
    if (!payload || payload.role !== 'PROFESSEUR') {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }
    const professeurId = payload.userId;

    // 2. Récupérer les données envoyées
    const body = await request.json();
    const { seanceId, dateAbsence, etudiantIds } = body;

    if (!seanceId || !dateAbsence || !etudiantIds) {
      return NextResponse.json({ message: 'Données manquantes' }, { status: 400 });
    }

    // 3. Préparer les données pour la création multiple
    const dataToCreate = (etudiantIds as string[]).map((etudiantId) => ({
      etudiantId,
      seanceId,
      // Prisma field name is snake_case in schema: `date_absence`
      date_absence: new Date(dateAbsence),
      status: StatusAbsence.NON_JUSTIFIEE,
      saisieParProfId: professeurId,
    }));

    // 4. Insérer toutes les absences en une seule transaction
    const result = await prisma.absence.createMany({
      data: dataToCreate, // L'erreur va disparaître
      skipDuplicates: true,
    });

    return NextResponse.json({ message: `${result.count} absence(s) enregistrée(s)` }, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /prof/absences:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}
