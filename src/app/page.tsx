// Fichier: src/app/dashboard/page.tsx

"use client"; // On le garde "client" pour l'instant

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Tableau de Bord
      </h1>
      
      <div className="p-6 bg-white rounded-lg shadow-md">
        <p className="text-gray-700">
          Félicitations, vous êtes connecté !
        </p>
        <p className="text-sm text-gray-500 mt-2">
          (Ceci est la page protégée. Le bouton "Déconnexion" est maintenant dans la Sidebar.)
        </p>
      </div>
    </div>
  );
}