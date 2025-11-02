// Fichier: src/app/api/prof/notes/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth'; // On a besoin du payload
import { TypeNote } from '@prisma/client';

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
    const { elementId, notesToSave } = body;

    // notesToSave est un tableau: [{ etudiantId, valeur, type }]
    if (!elementId || !notesToSave || !Array.isArray(notesToSave) || notesToSave.length === 0) {
      return NextResponse.json({ message: 'Données manquantes' }, { status: 400 });
    }

    // 3. Préparer les données pour la création multiple
    const dataToCreate = (notesToSave as any[]).map(note => ({
      valeur: parseFloat(note.valeur),
      type: note.type as TypeNote,
      etudiantId: note.etudiantId,
      elementId: elementId,
      saisieParProfId: professeurId,
    }));

    // 4. Insérer toutes les notes en une seule transaction
    const result = await prisma.note.createMany({
      data: dataToCreate,
      skipDuplicates: true, // Évite les erreurs si une note existe déjà (facultatif)
    });

    return NextResponse.json({ message: `${result.count} note(s) enregistrée(s)` }, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /prof/notes:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}