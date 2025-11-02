// Fichier: src/app/api/etudiant/demandes/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth'; // On utilise notre helper
import { TypeDemande, RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste des demandes de l'étudiant connecté
 */
export async function GET(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload || payload.role !== RoleUtilisateur.ETUDIANT) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const demandes = await prisma.demandeDocument.findMany({
      where: {
        etudiantId: payload.userId, // Filtrer par l'ID de l'étudiant
      },
      orderBy: {
        date_demande: 'desc',
      },
    });

    return NextResponse.json(demandes, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /etudiant/demandes:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer une nouvelle demande de document
 */
export async function POST(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload || payload.role !== RoleUtilisateur.ETUDIANT) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { type } = body;

    // Valider le type
    if (!type || !Object.values(TypeDemande).includes(type as TypeDemande)) {
       return NextResponse.json({ message: 'Type de document invalide' }, { status: 400 });
    }

    const newDemande = await prisma.demandeDocument.create({
      data: {
        etudiantId: payload.userId,
        type: type as TypeDemande,
        status: 'EN_ATTENTE', // Statut par défaut
      },
    });

    return NextResponse.json(newDemande, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /etudiant/demandes:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}