// Fichier: src/app/api/prof/ressources/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';
import { RoleUtilisateur } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const payload = getJwtPayload(request);
    if (!payload || payload.role !== RoleUtilisateur.PROFESSEUR) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    // 1. Récupérer les données du formulaire (FormData)
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const enseignementId = formData.get('enseignementId') as string | null;

    if (!file || !enseignementId) {
      return NextResponse.json({ message: 'Fichier ou ID d\'enseignement manquant' }, { status: 400 });
    }

    // 2. Sauvegarder le fichier sur le serveur
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    
    // Créer le dossier s'il n'existe pas
    const fileDir = path.join(process.cwd(), 'public', 'ressources_cours');
    await fs.mkdir(fileDir, { recursive: true }); 
    
    // Créer un nom de fichier unique (ex: 123456789-mon_cours.pdf)
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
    const filePath = path.join(fileDir, fileName);
    
    await fs.writeFile(filePath, fileBuffer);
    
    const fileUrl = `/ressources_cours/${fileName}`; // Lien public

    // 3. Mettre à jour la base de données
    const newRessource = await prisma.ressourceCours.create({
      data: {
        nom_fichier: file.name, // On garde le nom original pour l'affichage
        url_fichier: fileUrl,  // Le lien unique pour y accéder
        enseignementId: enseignementId,
        uploaderParProfId: payload.userId,
      },
    });

    return NextResponse.json(newRessource, { status: 201 });

  } catch (error) {
    console.error(`Erreur API POST /prof/ressources:`, error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}