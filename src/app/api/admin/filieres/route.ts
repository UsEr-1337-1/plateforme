// Fichier: src/app/api/admin/filieres/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste de toutes les filières
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const filieres = await prisma.filiere.findMany({
      orderBy: { nom: 'asc' },
    });

    return NextResponse.json(filieres, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/filieres:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer une nouvelle filière
 */
export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { nom } = body;

    if (!nom) {
      return NextResponse.json({ message: 'Le nom est requis' }, { status: 400 });
    }

    const newFiliere = await prisma.filiere.create({
      data: { nom },
    });

    return NextResponse.json(newFiliere, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /admin/filieres:', error);
    if ((error as any).code === 'P2002') {
         return NextResponse.json({ message: 'Cette filière existe déjà' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}