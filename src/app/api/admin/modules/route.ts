// Fichier: src/app/api/admin/modules/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste de tous les modules (avec leur filière)
 */
//
// VÉRIFIEZ BIEN CETTE LIGNE : 'export' est requis
//
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const modules = await prisma.module.findMany({
      include: {
        filiere: { // Inclure les infos de la filière liée
          select: {
            nom: true,
          },
        },
      },
      orderBy: { nom: 'asc' },
    });

    return NextResponse.json(modules, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/modules:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer un nouveau module
 */
//
// VÉRIFIEZ BIEN CETTE LIGNE : 'export' est requis
//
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

    const newModule = await prisma.module.create({
      data: {
        nom,
        filiereId,
      },
    });

    return NextResponse.json(newModule, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /admin/modules:', error);
    if ((error as any).code === 'P2002') {
         return NextResponse.json({ message: 'Ce module existe déjà' }, { status: 409 });
    }
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

// IMPORTANT: N'ajoutez PAS un 'export default' ici