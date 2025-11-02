// Fichier: src/app/api/messagerie/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 });
    }
    const myId = payload.userId;

    // 1. Récupérer les données
    const body = await request.json();
    const { recipientId, contenu } = body;

    if (!recipientId || !contenu) {
      return NextResponse.json({ message: 'Destinataire ou contenu manquant' }, { status: 400 });
    }

    // 2. Créer le message
    const newMessage = await prisma.message.create({
      data: {
        senderId: myId,
        recipientId: recipientId,
        contenu: contenu,
      },
      include: { // Renvoyer le message avec les infos du sender
        sender: { select: { nom: true, prenom: true } }
      }
    });

    return NextResponse.json(newMessage, { status: 201 });

  } catch (error) {
    console.error('Erreur API POST /messagerie:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}