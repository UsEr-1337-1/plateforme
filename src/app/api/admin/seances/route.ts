// Fichier: src/app/api/admin/seances/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
import { JourSemaine } from '@prisma/client'; // Importer l'enum des jours

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste de toutes les séances
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const seances = await prisma.seance.findMany({
      include: {
        enseignement: { // On fait une inclusion imbriquée
          include: {
            professeur: { select: { nom: true, prenom: true } },
            element: { select: { nom: true } },
            classe: { select: { nom: true } },
          },
        },
      },
      orderBy: [ // Trier par jour, puis par heure
        { jour: 'asc' },
        { heure_debut: 'asc' },
      ],
    });

    return NextResponse.json(seances, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/seances:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer une nouvelle séance
 */
export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { enseignementId, jour, heure_debut, heure_fin, salle } = body;

    if (!enseignementId || !jour || !heure_debut || !heure_fin) {
      return NextResponse.json({ message: 'Tous les champs (sauf salle) sont requis' }, { status: 400 });
    }

    // Valider que le jour est bien une valeur de l'enum
    if (!Object.values(JourSemaine).includes(jour as JourSemaine)) {
         return NextResponse.json({ message: 'Jour invalide' }, { status: 400 });
    }

    const newSeance = await prisma.seance.create({
      data: {
        enseignementId,
        jour: jour as JourSemaine,
        heure_debut,
        heure_fin,
        salle,
      },
    });

    return NextResponse.json(newSeance, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /admin/seances:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}