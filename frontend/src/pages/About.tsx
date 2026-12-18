import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="text-2xl font-bold text-indigo-600">SkinScan</span>
          </Link>
          <nav className="flex items-center space-x-6">
            <Link to="/" className="text-gray-600 hover:text-gray-900">Accueil</Link>
            <Link to="/about" className="text-indigo-600 font-medium">À Propos</Link>
            <Link to="/login" className="text-gray-600 hover:text-gray-900">Connexion</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">À Propos de SkinScan</h1>
          <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
            Plateforme d'analyse dermatologique propulsée par l'intelligence artificielle
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto space-y-16">
          {/* Mission */}
          <section>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Notre Mission</h2>
            <div className="bg-white rounded-lg shadow p-8">
              <p className="text-lg text-gray-700 leading-relaxed mb-4">
                SkinScan a pour mission de démocratiser l'accès au dépistage précoce des lésions cutanées 
                grâce à l'intelligence artificielle. Notre plateforme permet aux utilisateurs d'obtenir 
                une première analyse rapide et précise de leurs préoccupations dermatologiques.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                En combinant des algorithmes de deep learning avancés (CNN + LSTM) avec une interface 
                intuitive, nous visons à aider les professionnels de santé et les patients dans le 
                processus de diagnostic précoce.
              </p>
            </div>
          </section>

          {/* Technology */}
          <section>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Notre Technologie</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Deep Learning</h3>
                <p className="text-gray-600">
                  Modèle hybride CNN + LSTM entraîné sur le dataset HAM10000 (10,000+ images de lésions cutanées)
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Analyse Rapide</h3>
                <p className="text-gray-600">
                  Résultats en 1-2 secondes avec classification multi-classes et scores de confiance
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Sécurité & Confidentialité</h3>
                <p className="text-gray-600">
                  Chiffrement des données, authentification JWT, et conformité aux normes de santé
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Historique & Suivi</h3>
                <p className="text-gray-600">
                  Conservez toutes vos analyses et suivez l'évolution dans le temps avec des statistiques détaillées
                </p>
              </div>
            </div>
          </section>

          {/* Tech Stack */}
          <section>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Stack Technique</h2>
            <div className="bg-white rounded-lg shadow p-8">
              <div className="grid md:grid-cols-3 gap-8">
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">Frontend</h3>
                  <ul className="text-gray-600 space-y-2">
                    <li>• React 18</li>
                    <li>• TypeScript</li>
                    <li>• Tailwind CSS</li>
                    <li>• Vite</li>
                    <li>• Zustand</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">Backend</h3>
                  <ul className="text-gray-600 space-y-2">
                    <li>• .NET 9 / C#</li>
                    <li>• ASP.NET Core</li>
                    <li>• Entity Framework Core</li>
                    <li>• JWT Authentication</li>
                    <li>• MySQL 8.0</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">Machine Learning</h3>
                  <ul className="text-gray-600 space-y-2">
                    <li>• Python / Flask</li>
                    <li>• TensorFlow / Keras</li>
                    <li>• CNN + LSTM</li>
                    <li>• HAM10000 Dataset</li>
                    <li>• OpenCV</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Project Info */}
          <section>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Le Projet</h2>
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">🎓 Contexte Académique</h3>
                  <p className="text-gray-700">
                    Projet de fin d'études (PFA) réalisé à l'EMSI - École Marocaine des Sciences de l'Ingénieur
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">📅 Année</h3>
                  <p className="text-gray-700">
                    2026
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">🎯 Objectif</h3>
                  <p className="text-gray-700">
                    Développer une solution complète de dépistage dermatologique par IA
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">🔬 Dataset</h3>
                  <p className="text-gray-700">
                    HAM10000 - 10,015 images dermatoscopiques de 7 classes de lésions
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Disclaimer */}
          <section>
            <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-8">
              <h3 className="text-xl font-bold text-yellow-900 mb-4">⚠️ Avertissement Important</h3>
              <p className="text-yellow-800 leading-relaxed mb-3">
                SkinScan est un outil d'aide à la décision et ne remplace en aucun cas l'avis d'un professionnel 
                de santé qualifié. Les résultats fournis par notre plateforme sont à titre informatif uniquement.
              </p>
              <p className="text-yellow-800 leading-relaxed">
                En cas de préoccupation concernant une lésion cutanée, veuillez consulter un dermatologue 
                ou un médecin généraliste pour un diagnostic médical approprié.
              </p>
            </div>
          </section>

          {/* CTA */}
          <section className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Prêt à Commencer ?</h2>
            <p className="text-gray-600 mb-8">Créez votre compte gratuitement et commencez à analyser vos images</p>
            <div className="flex justify-center space-x-4">
              <Link
                to="/register"
                className="px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-lg font-medium"
              >
                S'inscrire Gratuitement
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 border-2 border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition text-lg font-medium"
              >
                Se Connecter
              </Link>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">
            © 2026 SkinScan - EMSI Projet de Fin d'Études
          </p>
        </div>
      </footer>
    </div>
  );
}
