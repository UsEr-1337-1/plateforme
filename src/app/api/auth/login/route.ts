// Fichier: src/app/api/auth/login/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { serialize } from 'cookie';

// Variable secrète pour signer le jeton
const JWT_SECRET = process.env.JWT_SECRET || 'votre-super-secret-a-changer';
const COOKIE_NAME = 'authToken';

//
// VÉRIFIEZ BIEN CETTE LIGNE ! Pas de "default"
//
export async function POST(req: NextRequest) {
  try {
    // 1. Récupérer les données du corps de la requête
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ message: 'Email et mot de passe requis' }, { status: 400 });
    }

    // 2. Trouver l'utilisateur dans la base de données
    const user = await prisma.utilisateur.findUnique({
      where: { email: email },
    });

    if (!user) {
      return NextResponse.json({ message: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // 3. Comparer le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.mot_de_passe_hash);

    if (!isPasswordValid) {
      return NextResponse.json({ message: 'Mot de passe incorrect' }, { status: 401 });
    }

    // 4. Créer le jeton (JWT)
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '1h' } // Le jeton expire dans 1 heure
    );

    // 5. Stocker le jeton dans un cookie sécurisé
    const cookie = serialize(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60, // 1 heure
      path: '/',
      sameSite: 'strict',
    });

    // 6. Renvoyer la réponse
    return NextResponse.json(
      { 
        message: 'Connexion réussie',
        user: { id: user.id, email: user.email, role: user.role } 
      },
      {
        status: 200,
        headers: { 'Set-Cookie': cookie },
      }
    );

  } catch (error) {
    console.error('Erreur de connexion:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}

// IMPORTANT: N'ajoutez PAS un 'export default' ici