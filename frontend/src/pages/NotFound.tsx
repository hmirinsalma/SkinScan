import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-white mb-4">404</h1>
          <div className="w-24 h-1 bg-white mx-auto mb-8"></div>
          <h2 className="text-3xl font-bold text-white mb-4">Page Non Trouvée</h2>
          <p className="text-xl text-indigo-100 mb-8">
            Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="px-8 py-4 bg-white text-indigo-600 rounded-lg hover:bg-indigo-50 transition font-medium"
          >
            ← Retour à l'Accueil
          </Link>
          <Link
            to="/dashboard"
            className="px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-white hover:text-indigo-600 transition font-medium"
          >
            Aller au Dashboard
          </Link>
        </div>

        <div className="mt-12">
          <p className="text-indigo-100 text-sm">
            Code d'erreur: 404 | Page introuvable
          </p>
        </div>
      </div>
    </div>
  );
}
