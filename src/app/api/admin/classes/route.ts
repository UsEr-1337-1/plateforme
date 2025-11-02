// Fichier: src/app/api/admin/classes/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
import { RoleUtilisateur } from '@prisma/client'; // Vous pouvez avoir besoin de cet import

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste de toutes les classes
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const classes = await prisma.classe.findMany({
      orderBy: { nom: 'asc' },
    });

    return NextResponse.json(classes, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/classes:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer une nouvelle classe
 */
export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { nom, filiereId } = body;

    if (!nom || !filiereId) {
      return NextResponse.json({ message: 'Le nom et la filière sont requis' }, { status: 400 });
    }

    const newClasse = await prisma.classe.create({
      data: {
        nom,
        filiereId,
      },
    });

    return NextResponse.json(newClasse, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /admin/classes:', error);
    if ((error as any).code === 'P2002') {
         return NextResponse.json({ message: 'Cette classe existe déjà' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}