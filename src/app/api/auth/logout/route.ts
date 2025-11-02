// Fichier: src/app/api/auth/logout/route.ts

import { NextResponse } from 'next/server';
import { serialize } from 'cookie';

const COOKIE_NAME = 'authToken';

export async function POST() {
  try {
    // 1. Créer un cookie "expiré" pour le détruire.
    // On met 'maxAge: -1' pour que le navigateur le supprime immédiatement.
    const cookie = serialize(COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: -1, // <-- Le point clé
      path: '/',
      sameSite: 'strict',
    });

    // 2. Renvoyer une réponse de succès avec le header pour supprimer le cookie
    return NextResponse.json(
      { message: 'Déconnexion réussie' },
      {
        status: 200,
        headers: { 'Set-Cookie': cookie },
      }
    );

  } catch (error) {
    console.error('Erreur de déconnexion:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}