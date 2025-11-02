// Fichier: src/middleware.ts

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Assurez-vous que la fonction est bien exportée comme ceci :
export function middleware(request: NextRequest) {
  // 1. Récupérer le cookie
  const token = request.cookies.get('authToken');
  const { pathname } = request.nextUrl;

  // 2. Si l'utilisateur essaie d'aller au dashboard SANS token...
  if (pathname.startsWith('/dashboard') && !token) {
    // ...on le redirige vers le login.
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Si l'utilisateur va sur la page /login MAIS qu'il a déjà un token...
  if (pathname.startsWith('/login') && token) {
    // ...on le redirige vers le dashboard (il est déjà connecté !)
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // 4. Dans tous les autres cas, on le laisse passer.
  return NextResponse.next();
}

// 5. Assurez-vous que 'config' est bien un 'export const'
export const config = {
  matcher: [
    '/dashboard/:path*', // Protège le dashboard et toutes ses sous-pages
    '/login',             // Protège la page de login (pour la redirection)
  ],
};