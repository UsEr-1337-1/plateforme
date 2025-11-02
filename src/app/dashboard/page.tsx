// Fichier: src/app/dashboard/page.tsx

"use client"; 

import { useState, useEffect } from 'react';
import { JourSemaine, Note, Absence, TypeNote } from '@prisma/client';
import AbsenceModal from '@/app/components/AbsenceModal';

// --- Types Admin ---
interface AdminData {
  role: 'ADMIN';
  demandesEnAttente: number;
  justificationsEnAttente: number;
  etudiantsCount: number;
  profsCount: number;
  filieresCount: number;
  classesCount: number;
}
function StatWidget({ title, value, colorClass }: { title: string, value: number, colorClass: string }) {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
      <p className={`text-4xl font-bold ${colorClass} mt-2`}>
        {value}
      </p>
    </div>
  );
}
function AdminDashboard({ data }: { data: AdminData }) {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Tableau de Bord (Admin)</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatWidget title="Demandes Docs" value={data.demandesEnAttente} colorClass="text-indigo-600" />
        <StatWidget title="Justifications" value={data.justificationsEnAttente} colorClass="text-amber-600" />
        <StatWidget title="Étudiants" value={data.etudiantsCount} colorClass="text-blue-600" />
        <StatWidget title="Professeurs" value={data.profsCount} colorClass="text-purple-600" />
        <StatWidget title="Filières" value={data.filieresCount} colorClass="text-teal-600" />
        <StatWidget title="Classes" value={data.classesCount} colorClass="text-green-600" />
      </div>
    </div>
  );
}

// --- Types Prof ---
interface SeanceProf {
  id: string;
  jour: JourSemaine;
  heure_debut: string;
  heure_fin: string;
  salle: string | null;
  enseignement: {
    element: { nom: string };
    classe: { id: string, nom: string };
  };
}
interface ProfData {
  role: 'PROFESSEUR';
  seances: SeanceProf[];
}
function ProfDashboard({ data, onSeanceClick }: { data: ProfData, onSeanceClick: (seance: SeanceProf) => void }) {
  const joursDeCours = Object.values(JourSemaine).filter(jour => 
    data.seances.some(s => s.jour === jour)
  );
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Mon Emploi du Temps</h1>
      <div className="flex flex-col md:flex-row gap-2">
        {data.seances.length === 0 && (<p className="text-gray-600">Vous n'avez aucune séance planifiée.</p>)}
        {joursDeCours.map(jour => {
          const seancesDuJour = data.seances.filter(s => s.jour === jour).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
          return (
            <div key={jour} className="flex-1 min-w-0">
              <div className="text-center font-bold text-lg text-gray-700 p-2 bg-gray-100 rounded-t-lg">{jour}</div>
              <div className="bg-white rounded-b-lg shadow-md p-2 space-y-2 min-h-[10rem]">
                {seancesDuJour.map(seance => (
                  <div 
                    key={seance.id}
                    onClick={() => onSeanceClick(seance)}
                    className="p-3 bg-indigo-100 border-l-4 border-indigo-500 rounded-lg cursor-pointer hover:shadow-lg transition-shadow"
                  >
                    <div className="font-semibold text-indigo-800">{seance.enseignement.element.nom}</div>
                    <div className="text-sm text-gray-500">{seance.heure_debut} - {seance.heure_fin}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


//
// --- NOUVEAU: Types & Composant Étudiant ---
//
interface SeanceEtudiant {
  id: string;
  jour: JourSemaine;
  heure_debut: string;
  heure_fin: string;
  salle: string | null;
  enseignement: {
    element: { nom: string };
    professeur: { nom: string, prenom: string };
  };
}
interface NoteEtudiant extends Note {
  element: { nom: string };
}
interface EtudiantData {
  role: 'ETUDIANT';
  seances: SeanceEtudiant[];
  notes: NoteEtudiant[];
  absences: Absence[];
}
function EtudiantDashboard({ data }: { data: EtudiantData }) {
  const joursDeCours = Object.values(JourSemaine).filter(jour => 
    data.seances.some(s => s.jour === jour)
  );
  
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Mon Tableau de Bord Étudiant</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Colonne 1: Emploi du temps */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Mon Emploi du Temps</h2>
          <div className="flex flex-col md:flex-row gap-2">
            {data.seances.length === 0 && (<p className="text-gray-600">Aucun emploi du temps défini pour votre classe.</p>)}
            {joursDeCours.map(jour => {
              const seancesDuJour = data.seances.filter(s => s.jour === jour).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
              return (
                <div key={jour} className="flex-1 min-w-0">
                  <div className="text-center font-bold text-lg text-gray-700 p-2 bg-gray-100 rounded-t-lg">{jour}</div>
                  <div className="bg-white rounded-b-lg shadow-md p-2 space-y-2 min-h-[10rem]">
                    {seancesDuJour.map(seance => (
                      <div key={seance.id} className="p-3 bg-blue-100 border-l-4 border-blue-500 rounded-lg">
                        <div className="font-semibold text-blue-800">{seance.enseignement.element.nom}</div>
                        <div className="text-sm text-gray-700">{seance.enseignement.professeur.prenom} {seance.enseignement.professeur.nom}</div>
                        <div className="text-sm text-gray-500 mt-1">{seance.heure_debut} - {seance.heure_fin}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Colonne 2: Notes et Absences */}
        <div>
          {/* Widget Notes */}
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Mes Dernières Notes</h2>
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <ul className="divide-y divide-gray-200">
              {data.notes.length === 0 && <li className="py-2 text-sm text-gray-500">Aucune note pour l'instant.</li>}
              {data.notes.map(note => (
                <li key={note.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{note.element.nom}</p>
                    <p className="text-xs text-gray-500">{note.type}</p>
                  </div>
                  <span className="text-lg font-bold text-indigo-600">{note.valeur}/20</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Widget Absences */}
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Mes Absences</h2>
          <div className="bg-white rounded-lg shadow-md p-4">
             <ul className="divide-y divide-gray-200">
                {data.absences.length === 0 && <li className="py-2 text-sm text-gray-500">Aucune absence enregistrée.</li>}
                {data.absences.map(absence => (
                  <li key={absence.id} className="py-3 flex justify-between items-center">
                    <p className="text-sm font-medium text-gray-900">{new Date(absence.date_absence).toLocaleDateString()}</p>
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      absence.status === 'JUSTIFIEE' ? 'bg-green-100 text-green-800' :
                      absence.status === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {absence.status}
                    </span>
                  </li>
                ))}
             </ul>
          </div>
        </div>

      </div>
    </div>
  );
}

// --- Composant Principal de la Page ---
type DashboardUnionData = AdminData | ProfData | EtudiantData;

export default function DashboardPage() {
  const [data, setData] = useState<DashboardUnionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalSeance, setModalSeance] = useState<SeanceProf | null>(null);

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const res = await fetch('/api/dashboard');
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || 'Impossible de charger les données');
        }
        const jsonData = await res.json();
        setData(jsonData);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []); 

  if (loading) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Tableau de Bord</h1>
        <p className="text-gray-700">Chargement...</p>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Tableau de Bord</h1>
        <p className="text-red-600">Erreur: {error || 'Impossible de charger les données'}</p>
      </div>
    );
  }

  return (
    <>
      <AbsenceModal seance={modalSeance} onClose={() => setModalSeance(null)} />

      {data.role === 'ADMIN' && <AdminDashboard data={data} />}
      {data.role === 'PROFESSEUR' && <ProfDashboard data={data} onSeanceClick={setModalSeance} />}
      {data.role === 'ETUDIANT' && <EtudiantDashboard data={data} />}
    </>
  );
}