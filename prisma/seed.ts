// Fichier: prisma/seed.ts

import 'dotenv/config'; // <-- LA CORRECTION EST ICI !
import { PrismaClient, RoleUtilisateur } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

// Initialiser le client Prisma
const prisma = new PrismaClient();

async function main() {
  console.log('Début du seeding...');

  // 1. Hasher le mot de passe
  const password = await bcrypt.hash('admin123', 10);

  // 2. Créer l'utilisateur Admin
  const adminUser = await prisma.utilisateur.create({
    data: {
      email: 'admin@plateforme.com',
      nom: 'Admin',
      prenom: 'Super',
      mot_de_passe_hash: password,
      role: RoleUtilisateur.ADMIN,
      // Pas de classeId, car c'est un admin
    },
  });

  console.log('Utilisateur Admin créé avec succès:');
  console.log(adminUser);
  console.log('Seeding terminé.');
}

// Exécuter la fonction main
main()
  .catch((e) => {
    console.error('Erreur pendant le seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    // Fermer la connexion à la base de données
    console.log('Déconnexion de Prisma...');
    await prisma.$disconnect();
  });