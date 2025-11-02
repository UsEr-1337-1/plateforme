// Fichier: src/app/api/etudiant/absences/[id]/justifier/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getJwtPayload } from '@/lib/auth';
import { RoleUtilisateur, StatusAbsence } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest
) {
  let absenceId: string | undefined;

  try {
    const payload = getJwtPayload(request);
    if (!payload || payload.role !== RoleUtilisateur.ETUDIANT) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }
    
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    absenceId = pathParts[pathParts.length - 2];

    if (!absenceId || absenceId.length < 10) {
       return NextResponse.json({ message: "ID d'absence invalide" }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get('justificatif') as File | null;
    if (!file) {
      return NextResponse.json({ message: 'Aucun fichier fourni' }, { status: 400 });
    }

    const absence = await prisma.absence.findFirst({
        where: { id: absenceId, etudiantId: payload.userId }
    });
    if (!absence) {
        return NextResponse.json({ message: 'Absence non trouvée' }, { status: 404 });
    }
    
    // 3. Sauvegarder le fichier
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const fileDir = path.join(process.cwd(), 'public', 'justificatifs');
    await fs.mkdir(fileDir, { recursive: true }); 
    const fileExtension = path.extname(file.name);
    const fileName = `justif_${payload.userId}_${absenceId}${fileExtension}`; 
    const filePath = path.join(fileDir, fileName);
    await fs.writeFile(filePath, fileBuffer);
    const fileUrl = `/justificatifs/${fileName}`;

    // 4. Mettre à jour l'absence (SANS assigner à une variable)
    await prisma.absence.update({
      where: { id: absenceId },
      data: {
        justificatif_url: fileUrl,
        status: StatusAbsence.EN_ATTENTE,
      },
    });

    //
    // --- CORRECTION : Renvoyer l'objet COMPLET ---
    //
    // On re-cherche l'absence (comme le fait l'API GET)
    // pour inclure 'seance' et 'enseignement'.
    //
    const updatedAbsenceComplex = await prisma.absence.findUnique({
      where: { id: absenceId },
      include: {
        seance: {
          include: {
            enseignement: {
              include: {
                element: { select: { nom: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(updatedAbsenceComplex, { status: 200 });

  } catch (error) {
    console.error(`Erreur API /etudiant/absences/${absenceId || 'ID_INCONNU'}/justifier:`, error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}