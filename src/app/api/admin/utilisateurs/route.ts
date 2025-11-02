// Fichier: src/app/api/admin/utilisateurs/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
import * as bcrypt from 'bcryptjs';
import { RoleUtilisateur } from '@prisma/client';

export const dynamic = 'force-dynamic';

/**
 * GET: Récupérer la liste de tous les utilisateurs
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const utilisateurs = await prisma.utilisateur.findMany({
      // On sélectionne les champs pour ne pas exposer le hash du mot de passe
      select: {
        id: true,
        email: true,
        nom: true,
        prenom: true,
        role: true,
        classe: { // On inclut la classe si c'est un étudiant
          select: {
            nom: true,
          },
        },
      },
      orderBy: { nom: 'asc' },
    });

    return NextResponse.json(utilisateurs, { status: 200 });

  } catch (error) {
    console.error('Erreur API GET /admin/utilisateurs:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

/**
 * POST: Créer un nouvel utilisateur
 */
export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { email, nom, prenom, password, role, classeId } = body;

    if (!email || !nom || !prenom || !password || !role) {
      return NextResponse.json({ message: 'Champs requis manquants' }, { status: 400 });
    }
    
    // Si le rôle est ETUDIANT, classeId est requis
    if (role === RoleUtilisateur.ETUDIANT && !classeId) {
        return NextResponse.json({ message: 'La classe est requise pour un étudiant' }, { status: 400 });
    }

    // Hasher le mot de passe
    const mot_de_passe_hash = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const newUser = await prisma.utilisateur.create({
      data: {
        email: email,
        nom: nom,
        prenom: prenom,
        mot_de_passe_hash: mot_de_passe_hash,
        role: role as RoleUtilisateur,
        // Se connecte à la classe seulement si classeId est fourni
        classeId: role === RoleUtilisateur.ETUDIANT ? classeId : null,
      },
    });

    // Ne pas renvoyer le hash du mot de passe
    const { mot_de_passe_hash: _, ...userWithoutHash } = newUser;
    return NextResponse.json(userWithoutHash, { status: 201 }); // 201 = Created

  } catch (error) {
    console.error('Erreur API POST /admin/utilisateurs:', error);
    // Gérer les emails dupliqués
    if ((error as any).code === 'P2002') {
         return NextResponse.json({ message: 'Cet email est déjà utilisé' }, { status: 409 }); // 409 = Conflict
    }
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}