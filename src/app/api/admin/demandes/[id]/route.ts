// Fichier: src/app/api/admin/demandes/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as jwt from 'jsonwebtoken';
import { RoleUtilisateur, StatusDemande } from '@prisma/client';

// Imports pour la génération de PDF
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';
const JWT_SECRET = process.env.JWT_SECRET || 'votre-super-secret-a-changer';

// --- Fonction d'aide pour l'Admin (inchangée) ---
async function isAdmin(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get('authToken');
  if (!token) return false;
  try {
    const payload = jwt.verify(token.value, JWT_SECRET) as { role: RoleUtilisateur };
    return payload.role === RoleUtilisateur.ADMIN;
  } catch (error) {
    return false;
  }
}

// --- Fonction de Générateur de PDF (inchangée) ---
async function generatePdf(demande: any): Promise<string> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 400]);
  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSize = 18;
  const etudiantNom = `${demande.etudiant.prenom} ${demande.etudiant.nom}`;

  page.drawText('ATTESTATION DE SCOLARITE', {
    x: 50,
    y: height - 50,
    size: 24,
    font: font,
    color: rgb(0, 0.53, 0.71),
  });
  page.drawText(`Nous certifions que l'étudiant(e):`, {
    x: 50,
    y: height - 120,
    size: fontSize,
  });
  page.drawText(etudiantNom, {
    x: 70,
    y: height - 150,
    size: fontSize,
    font: font,
  });
  page.drawText(`est régulièrement inscrit(e) à notre établissement.`, {
    x: 50,
    y: height - 180,
    size: fontSize,
  });

  const pdfBytes = await pdfDoc.save();
  const pdfDir = path.join(process.cwd(), 'public', 'pdfs');
  // S'assurer que le dossier existe (au cas où)
  await fs.mkdir(pdfDir, { recursive: true });
  const pdfFileName = `attestation_${demande.etudiantId}_${demande.id}.pdf`;
  const pdfPath = path.join(pdfDir, pdfFileName);
  
  await fs.writeFile(pdfPath, pdfBytes);
  return `/pdfs/${pdfFileName}`;
}

// --- Fonction PATCH (corrigée à la fin) ---
export async function PATCH(
  request: NextRequest
) {
  let demandeId: string | undefined; 

  try {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    demandeId = pathParts[pathParts.length - 1];

    if (!demandeId || demandeId.length < 10) {
       return NextResponse.json({ message: "ID de demande invalide" }, { status: 400 });
    }
    
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }
    
    const body = await request.json();
    const { status } = body; 

    if (!status || (status !== 'ACCEPTEE' && status !== 'REJETEE')) {
      return NextResponse.json({ message: 'Statut invalide' }, { status: 400 });
    }

    let generated_pdf_url: string | null = null;

    if (status === 'ACCEPTEE') {
      const demande = await prisma.demandeDocument.findUnique({
        where: { id: demandeId },
        include: { etudiant: { select: { nom: true, prenom: true } } },
      });

      if (!demande) {
        return NextResponse.json({ message: 'Demande non trouvée' }, { status: 404 });
      }
      
      console.log(`Génération d'un VRAI PDF pour la demande ${demandeId}`);
      generated_pdf_url = await generatePdf(demande);
    }

    // 5. Mettre à jour la DB
    await prisma.demandeDocument.update({
      where: { id: demandeId },
      data: {
        status: status as StatusDemande,
        generated_pdf_url: generated_pdf_url,
      },
    });

    //
    // --- CORRECTION : Renvoyer la demande COMPLÈTE ---
    //
    // Nous devons re-chercher la demande pour inclure les infos de l'étudiant,
    // exactement comme le fait l'API GET.
    //
    const demandeComplete = await prisma.demandeDocument.findUnique({
      where: { id: demandeId },
      include: {
        etudiant: {
          select: {
            nom: true,
            prenom: true,
            email: true, // L'UI utilise aussi l'email
          },
        },
      },
    });

    return NextResponse.json(demandeComplete, { status: 200 });
    // --- FIN DE LA CORRECTION ---

  } catch (error) {
    console.error(`Erreur API /admin/demandes/${demandeId || 'ID_INCONNU'}:`, error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}