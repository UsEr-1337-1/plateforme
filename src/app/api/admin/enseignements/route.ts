// Fichier: src/app/api/admin/enseignements/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste de tous les enseignements
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const enseignements = await prisma.enseignement.findMany({
      include: {
        professeur: { // Infos du prof
          select: { nom: true, prenom: true },
        },
        element: { // Infos de l'élément
          select: { nom: true },
        },
        classe: { // Infos de la classe
          select: { nom: true },
        },
      },
      orderBy: { classe: { nom: 'asc' } },
    });

    return NextResponse.json(enseignements, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/enseignements:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer un nouvel enseignement (assigner un prof)
 */
export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { professeurId, elementId, classeId } = body;

    if (!professeurId || !elementId || !classeId) {
      return NextResponse.json({ message: 'Tous les champs sont requis' }, { status: 400 });
    }

    // Vérifier que l'utilisateur est bien un professeur
    const prof = await prisma.utilisateur.findUnique({
      where: { id: professeurId },
    });
    if (!prof || prof.role !== RoleUtilisateur.PROFESSEUR) {
      return NextResponse.json({ message: 'L\'utilisateur sélectionné n\'est pas un professeur' }, { status: 400 });
    }

    const newEnseignement = await prisma.enseignement.create({
      data: {
        professeurId,
        elementId,
        classeId,
      },
    });

    return NextResponse.json(newEnseignement, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /admin/enseignements:', error);
    if ((error as any).code === 'P2002') { // Gérer les doublons
         return NextResponse.json({ message: 'Cette assignation existe déjà' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}