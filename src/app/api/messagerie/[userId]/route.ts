// Fichier: src/app/api/messagerie/[userId]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest
  // L'argument 'context' a été supprimé
) {
  let otherUserId: string | undefined;

  try {
    const payload = getJwtPayload(request);
    if (!payload) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 });
    }
    const myId = payload.userId;
    
    //
    // --- CORRECTION : Analyser l'ID depuis l'URL ---
    //
    const url = new URL(request.url);
    // L'URL est: /api/messagerie/ID_DE_L_AUTRE_USER
    const pathParts = url.pathname.split('/');
    otherUserId = pathParts[pathParts.length - 1]; // Prend le dernier segment

    if (!otherUserId || otherUserId.length < 10) {
       return NextResponse.json({ message: "ID d'utilisateur invalide" }, { status: 400 });
    }

    // Récupérer les messages entre les 2 utilisateurs
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          // Messages envoyés par moi à l'autre
          { senderId: myId, recipientId: otherUserId },
          // Messages envoyés par l'autre à moi
          { senderId: otherUserId, recipientId: myId }
        ]
      },
      orderBy: {
        date_envoi: 'asc' // Le plus ancien en premier
      },
      include: {
        sender: { select: { nom: true, prenom: true } }
      }
    });

    return NextResponse.json(messages, { status: 200 });

  } catch (error) {
    console.error(`Erreur API GET /messagerie/${otherUserId || 'ID_INCONNU'}:`, error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}