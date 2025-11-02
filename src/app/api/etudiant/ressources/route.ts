// Fichier: src/app/api/etudiant/ressources/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer les ressources de cours pour la classe de l'étudiant
 */
export async function GET(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload || payload.role !== RoleUtilisateur.ETUDIANT) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    // 1. Trouver la classe de l'étudiant
    const etudiant = await prisma.utilisateur.findUnique({
      where: { id: payload.userId },
      select: { classeId: true }
    });

    if (!etudiant || !etudiant.classeId) {
      return NextResponse.json({ message: 'Étudiant non trouvé ou sans classe' }, { status: 404 });
    }
    const classeId = etudiant.classeId;

    // 2. Trouver toutes les ressources postées pour les enseignements de cette classe
    const ressources = await prisma.ressourceCours.findMany({
      where: {
        enseignement: {
          classeId: classeId, // Filtrer par la classe de l'étudiant
        }
      },
      include: {
        enseignement: {
          include: {
            element: { select: { nom: true } }, // Nom de la matière
            professeur: { select: { nom: true, prenom: true } } // Nom du prof
          }
        }
      },
      orderBy: {
        date_upload: 'desc', // Les plus récents en premier
      }
    });

    return NextResponse.json(ressources, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /etudiant/ressources:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}