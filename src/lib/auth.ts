// Fichier: src/lib/auth.ts

import { NextRequest } from 'next/server';
import * as jwt from 'jsonwebtoken';
import { RoleUtilisateur } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'votre-super-secret-a-changer';

export interface JwtPayload {
  userId: string;
  role: RoleUtilisateur;
}

/**
 * Lit le jeton et renvoie son contenu (payload)
 */
export function getJwtPayload(request: NextRequest): JwtPayload | null {
  const token = request.cookies.get('authToken');
  if (!token) return null;

  try {
    const payload = jwt.verify(token.value, JWT_SECRET) as JwtPayload;
    return payload;
  } catch (error) {
    return null;
  }
}

/**
 * Vérifie si l'utilisateur de la requête est un Admin.
 */
export async function isAdmin(request: NextRequest): Promise<boolean> {
  const payload = getJwtPayload(request);
  return payload?.role === RoleUtilisateur.ADMIN;
}

/**
 * NOUVEAU: Vérifie si l'utilisateur est un Professeur.
 */
export async function isProf(request: NextRequest): Promise<boolean> {
  const payload = getJwtPayload(request);
  return payload?.role === RoleUtilisateur.PROFESSEUR;
}