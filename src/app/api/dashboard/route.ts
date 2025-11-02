// Fichier: src/app/api/dashboard/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';
const JWT_SECRET = process.env.JWT_SECRET || 'votre-super-secret-a-changer';

interface JwtPayload {
  userId: string;
  role: RoleUtilisateur;
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('authToken');
    if (!token) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 });
    }

    let payload: JwtPayload;
    try {
      payload = jwt.verify(token.value, JWT_SECRET) as JwtPayload;
    } catch (error) {
      return NextResponse.json({ message: 'Jeton invalide' }, { status: 401 });
    }

    const userId = payload.userId;

    // --- LOGIQUE DE RÔLE ---

    if (payload.role === RoleUtilisateur.ADMIN) {
      // 1. Données pour l'ADMIN (inchangé)
      const [
        demandesEnAttente, justificationsEnAttente, etudiantsCount,
        profsCount, filieresCount, classesCount
      ] = await prisma.$transaction([
        prisma.demandeDocument.count({ where: { status: 'EN_ATTENTE' } }),
        prisma.absence.count({ where: { status: 'EN_ATTENTE' } }),
        prisma.utilisateur.count({ where: { role: 'ETUDIANT' } }),
        prisma.utilisateur.count({ where: { role: 'PROFESSEUR' } }),
        prisma.filiere.count(),
        prisma.classe.count(),
      ]);

      return NextResponse.json({
        role: 'ADMIN',
        demandesEnAttente, justificationsEnAttente, etudiantsCount,
        profsCount, filieresCount, classesCount
      }, { status: 200 });
    }
    
    else if (payload.role === RoleUtilisateur.PROFESSEUR) {
      // 2. Données pour le PROFESSEUR (inchangé)
      const seances = await prisma.seance.findMany({
        where: { enseignement: { professeurId: userId } },
        include: {
          enseignement: {
            include: {
              element: { select: { nom: true } },
              classe: { select: { nom: true, id: true } },
            },
          },
        },
        orderBy: [{ jour: 'asc' }, { heure_debut: 'asc' }],
      });
      return NextResponse.json({ role: 'PROFESSEUR', seances }, { status: 200 });
    }

    else if (payload.role === RoleUtilisateur.ETUDIANT) {
      // 3. NOUVEAU: Données pour l'ETUDIANT
      
      // Récupérer la classe de l'étudiant
      const etudiant = await prisma.utilisateur.findUnique({
        where: { id: userId },
        select: { classeId: true }
      });
      
      if (!etudiant || !etudiant.classeId) {
          return NextResponse.json({ message: 'Étudiant non trouvé ou sans classe' }, { status: 404 });
      }
      
      const classeId = etudiant.classeId;

      // Exécuter toutes les requêtes en parallèle
      const [seances, notes, absences] = await prisma.$transaction([
        // Emploi du temps de sa classe
        prisma.seance.findMany({
          where: { enseignement: { classeId: classeId } },
          include: {
            enseignement: {
              include: {
                element: { select: { nom: true } },
                professeur: { select: { nom: true, prenom: true } }
              }
            }
          },
          orderBy: [{ jour: 'asc' }, { heure_debut: 'asc' }],
        }),
        // Ses notes
        prisma.note.findMany({
          where: { etudiantId: userId },
          include: {
            element: { select: { nom: true } }
          }
        }),
        // Ses absences
        prisma.absence.findMany({
          where: { etudiantId: userId },
          orderBy: { date_absence: 'desc' }
        })
      ]);

      return NextResponse.json({
        role: 'ETUDIANT',
        seances,
        notes,
        absences,
      }, { status: 200 });
    }

    return NextResponse.json({ message: 'Rôle non supporté' }, { status: 403 });

  } catch (error) {
    console.error('Erreur API Dashboard:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}