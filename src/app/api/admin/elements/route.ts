// Fichier: src/app/api/admin/elements/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste de tous les éléments (avec leur module)
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const elements = await prisma.elementDeModule.findMany({
      include: {
        module: { // Inclure les infos du module lié
          select: {
            nom: true,
          },
        },
      },
      orderBy: { nom: 'asc' },
    });

    return NextResponse.json(elements, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/elements:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer un nouvel élément de module
 */
export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { nom, moduleId } = body;

    if (!nom || !moduleId) {
      return NextResponse.json({ message: 'Le nom et le module sont requis' }, { status: 400 });
    }

    const newElement = await prisma.elementDeModule.create({
      data: {
        nom,
        moduleId,
      },
    });

    return NextResponse.json(newElement, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /admin/elements:', error);
     if ((error as any).code === 'P2002') { // P2002 est le code d'erreur Prisma pour "unique constraint failed"
         return NextResponse.json({ message: 'Cet élément existe déjà' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}