-- CreateEnum
CREATE TYPE "RoleUtilisateur" AS ENUM ('ETUDIANT', 'PROFESSEUR', 'ADMIN');

-- CreateEnum
CREATE TYPE "JourSemaine" AS ENUM ('LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI', 'DIMANCHE');

-- CreateEnum
CREATE TYPE "TypeNote" AS ENUM ('CONTROLE', 'EXAMEN', 'TP', 'PROJET');

-- CreateEnum
CREATE TYPE "StatusAbsence" AS ENUM ('NON_JUSTIFIEE', 'EN_ATTENTE', 'JUSTIFIEE');

-- CreateEnum
CREATE TYPE "TypeDemande" AS ENUM ('ATTESTATION_SCOLARITE', 'RELEVE_NOTES', 'ATTESTATION_REUSSITE');

-- CreateEnum
CREATE TYPE "StatusDemande" AS ENUM ('EN_ATTENTE', 'ACCEPTEE', 'REJETEE');

-- CreateTable
CREATE TABLE "utilisateur" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "mot_de_passe_hash" TEXT NOT NULL,
    "role" "RoleUtilisateur" NOT NULL,
    "classe_id" TEXT,

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "filiere" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,

    CONSTRAINT "filiere_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "classe" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "filiere_id" TEXT NOT NULL,

    CONSTRAINT "classe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "module" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "filiere_id" TEXT NOT NULL,

    CONSTRAINT "module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "element_de_module" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "module_id" TEXT NOT NULL,

    CONSTRAINT "element_de_module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enseignement" (
    "id" TEXT NOT NULL,
    "professeur_id" TEXT NOT NULL,
    "element_id" TEXT NOT NULL,
    "classe_id" TEXT NOT NULL,

    CONSTRAINT "enseignement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seance" (
    "id" TEXT NOT NULL,
    "enseignement_id" TEXT NOT NULL,
    "jour" "JourSemaine" NOT NULL,
    "heure_debut" TEXT NOT NULL,
    "heure_fin" TEXT NOT NULL,
    "salle" TEXT,

    CONSTRAINT "seance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "note" (
    "id" TEXT NOT NULL,
    "valeur" DOUBLE PRECISION NOT NULL,
    "type" "TypeNote" NOT NULL,
    "etudiant_id" TEXT NOT NULL,
    "element_id" TEXT NOT NULL,
    "saisie_par_prof_id" TEXT NOT NULL,

    CONSTRAINT "note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "absence" (
    "id" TEXT NOT NULL,
    "etudiant_id" TEXT NOT NULL,
    "seance_id" TEXT NOT NULL,
    "date_absence" DATE NOT NULL,
    "status" "StatusAbsence" NOT NULL DEFAULT 'NON_JUSTIFIEE',
    "justificatif_url" TEXT,
    "saisie_par_prof_id" TEXT NOT NULL,

    CONSTRAINT "absence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demande_document" (
    "id" TEXT NOT NULL,
    "etudiant_id" TEXT NOT NULL,
    "type" "TypeDemande" NOT NULL,
    "status" "StatusDemande" NOT NULL DEFAULT 'EN_ATTENTE',
    "traitee_par_admin_id" TEXT,
    "generated_pdf_url" TEXT,
    "date_demande" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "demande_document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ressource_cours" (
    "id" TEXT NOT NULL,
    "nom_fichier" TEXT NOT NULL,
    "url_fichier" TEXT NOT NULL,
    "enseignement_id" TEXT NOT NULL,
    "uploader_par_prof_id" TEXT NOT NULL,
    "date_upload" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ressource_cours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "message" (
    "id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "est_lu" BOOLEAN NOT NULL DEFAULT false,
    "date_envoi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification" (
    "id" TEXT NOT NULL,
    "destinataire_id" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "lien" TEXT,
    "est_lue" BOOLEAN NOT NULL DEFAULT false,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- AddForeignKey
ALTER TABLE "utilisateur" ADD CONSTRAINT "utilisateur_classe_id_fkey" FOREIGN KEY ("classe_id") REFERENCES "classe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "classe" ADD CONSTRAINT "classe_filiere_id_fkey" FOREIGN KEY ("filiere_id") REFERENCES "filiere"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "module" ADD CONSTRAINT "module_filiere_id_fkey" FOREIGN KEY ("filiere_id") REFERENCES "filiere"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "element_de_module" ADD CONSTRAINT "element_de_module_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enseignement" ADD CONSTRAINT "enseignement_professeur_id_fkey" FOREIGN KEY ("professeur_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enseignement" ADD CONSTRAINT "enseignement_element_id_fkey" FOREIGN KEY ("element_id") REFERENCES "element_de_module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enseignement" ADD CONSTRAINT "enseignement_classe_id_fkey" FOREIGN KEY ("classe_id") REFERENCES "classe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seance" ADD CONSTRAINT "seance_enseignement_id_fkey" FOREIGN KEY ("enseignement_id") REFERENCES "enseignement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "note" ADD CONSTRAINT "note_etudiant_id_fkey" FOREIGN KEY ("etudiant_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "note" ADD CONSTRAINT "note_element_id_fkey" FOREIGN KEY ("element_id") REFERENCES "element_de_module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "note" ADD CONSTRAINT "note_saisie_par_prof_id_fkey" FOREIGN KEY ("saisie_par_prof_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence" ADD CONSTRAINT "absence_etudiant_id_fkey" FOREIGN KEY ("etudiant_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence" ADD CONSTRAINT "absence_seance_id_fkey" FOREIGN KEY ("seance_id") REFERENCES "seance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence" ADD CONSTRAINT "absence_saisie_par_prof_id_fkey" FOREIGN KEY ("saisie_par_prof_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demande_document" ADD CONSTRAINT "demande_document_etudiant_id_fkey" FOREIGN KEY ("etudiant_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ressource_cours" ADD CONSTRAINT "ressource_cours_enseignement_id_fkey" FOREIGN KEY ("enseignement_id") REFERENCES "enseignement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ressource_cours" ADD CONSTRAINT "ressource_cours_uploader_par_prof_id_fkey" FOREIGN KEY ("uploader_par_prof_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message" ADD CONSTRAINT "message_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message" ADD CONSTRAINT "message_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_destinataire_id_fkey" FOREIGN KEY ("destinataire_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
