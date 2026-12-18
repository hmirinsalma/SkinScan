import { Link } from 'react-router-dom';
import { ArrowRight, Zap, CheckCircle, Shield, Sparkles, Users, Star, MessageCircle, Award, Heart, TrendingUp } from 'lucide-react';
import Header from '../components/Header';

export default function Landing() {
  return (
    <div className="min-h-screen bg-light-bg dark:bg-gray-900">
      <Header />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-full mb-8 animate-fade-in shadow-sm">
              <Sparkles className="w-4 h-4 text-primary-500 dark:text-primary-400" />
              <span className="text-sm text-primary-500 dark:text-primary-400 font-medium">IA Médicale Avancée</span>
            </div>

            {/* Title */}
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-text-primary dark:text-white animate-slide-up">
              Analyse Dermatologique
              <span className="block bg-gradient-to-r from-primary-500 to-purple-500 bg-clip-text text-transparent mt-2 text-6xl md:text-8xl">Intelligente</span>
            </h1>

            {/* Description */}
            <p className="text-xl text-text-secondary dark:text-gray-300 mb-10 max-w-2xl mx-auto animate-slide-up animation-delay-200">
              Détectez les anomalies cutanées en quelques secondes grâce à notre
              intelligence artificielle basée sur CNN entraînée sur 10,000+ images
              HAM10000.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 animate-slide-up animation-delay-400">
              <Link
                to="/register"
                className="group px-8 py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-full transition-all shadow-lg flex items-center gap-2"
              >
                <span>Commencer gratuitement</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/about"
                className="px-8 py-4 bg-transparent border-2 border-primary-500 hover:bg-primary-500 hover:text-white text-primary-500 font-semibold rounded-full transition-all"
              >
                En savoir plus
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-12 animate-fade-in animation-delay-600">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-500 dark:text-primary-400 mb-2">93%</div>
                <div className="text-sm text-text-secondary dark:text-gray-400">Précision IA</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-500 dark:text-primary-400 mb-2">10,000+</div>
                <div className="text-sm text-text-secondary dark:text-gray-400">Images analysées</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-500 dark:text-primary-400 mb-2">&lt;2s</div>
                <div className="text-sm text-text-secondary dark:text-gray-400">Temps de réponse</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 border-t border-light-border dark:border-gray-700">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-text-primary dark:text-white mb-4">
              Pourquoi choisir SkinScan ?
            </h2>
            <p className="text-xl text-text-secondary dark:text-gray-300 max-w-2xl mx-auto">
              Une technologie de pointe pour une santé dermatologique optimale
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:border-primary-300 dark:hover:border-primary-400 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-text-primary dark:text-white">Analyse Rapide</h3>
              <p className="text-text-secondary dark:text-gray-300 leading-relaxed">
                Résultats instantanés en moins de 2 secondes grâce à notre modèle CNN optimisé.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:border-primary-300 dark:hover:border-primary-400 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <CheckCircle className="w-7 h-7 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-text-primary dark:text-white">Haute Précision</h3>
              <p className="text-text-secondary dark:text-gray-300 leading-relaxed">
                93% de précision validée sur le dataset HAM10000 avec 7 classes de lésions.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:border-primary-300 dark:hover:border-primary-400 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="w-7 h-7 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-text-primary dark:text-white">Sécurité Garantie</h3>
              <p className="text-text-secondary dark:text-gray-300 leading-relaxed">
                Vos données sont chiffrées et stockées de manière sécurisée selon les normes RGPD.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="group bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:border-primary-300 dark:hover:border-primary-400 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <MessageCircle className="w-7 h-7 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-text-primary dark:text-white">Assistant IA</h3>
              <p className="text-text-secondary dark:text-gray-300 leading-relaxed">
                Posez vos questions à notre chatbot médical spécialisé en dermatologie.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="group bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:border-primary-300 dark:hover:border-primary-400 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Award className="w-7 h-7 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-text-primary dark:text-white">Certifié Médical</h3>
              <p className="text-text-secondary dark:text-gray-300 leading-relaxed">
                Algorithmes validés par des dermatologues experts internationaux.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="group bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:border-primary-300 dark:hover:border-primary-400 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-7 h-7 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-text-primary dark:text-white">Suivi Évolutif</h3>
              <p className="text-text-secondary dark:text-gray-300 leading-relaxed">
                Suivez l'évolution de vos lésions avec notre historique intelligent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-6 border-t border-light-border dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-text-primary dark:text-white mb-4">
              Ce que disent nos utilisateurs
            </h2>
            <div className="flex items-center justify-center gap-2 text-primary-500 dark:text-primary-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-current" />
              ))}
              <span className="ml-2 text-text-secondary dark:text-gray-300">4.9/5 basé sur 1,200+ avis</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Dr. Marie Dubois',
                role: 'Dermatologue',
                text: 'Un outil révolutionnaire qui m\'aide à identifier rapidement les cas suspects. La précision est remarquable.',
                avatar: '👩‍⚕️'
              },
              {
                name: 'Jean Martin',
                role: 'Patient',
                text: 'J\'ai pu détecter un mélanome précoce grâce à SkinScan. Cet outil m\'a littéralement sauvé la vie.',
                avatar: '👨'
              },
              {
                name: 'Dr. Ahmed El Mansouri',
                role: 'Médecin Généraliste',
                text: 'Interface intuitive et résultats fiables. Je le recommande à tous mes confrères.',
                avatar: '👨‍⚕️'
              }
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-light-bg dark:bg-gray-900 border border-light-border dark:border-gray-700 rounded-2xl p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-primary-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-2xl">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-text-primary dark:text-white">{testimonial.name}</div>
                    <div className="text-sm text-text-secondary dark:text-gray-400">{testimonial.role}</div>
                  </div>
                </div>
                <div className="flex gap-1 mb-4 text-primary-500 dark:text-primary-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-text-secondary dark:text-gray-300 leading-relaxed italic">
                  "{testimonial.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 border-t border-light-border bg-gradient-to-br from-primary-500 to-primary-400 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 text-center">
            <div className="animate-fade-in">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-90" />
              <div className="text-5xl font-bold mb-2">15,000+</div>
              <div className="text-primary-50 text-lg">Utilisateurs actifs</div>
            </div>
            <div className="animate-fade-in animation-delay-200">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-90" />
              <div className="text-5xl font-bold mb-2">50,000+</div>
              <div className="text-primary-50 text-lg">Analyses effectuées</div>
            </div>
            <div className="animate-fade-in animation-delay-400">
              <Heart className="w-12 h-12 mx-auto mb-4 opacity-90" />
              <div className="text-5xl font-bold mb-2">98%</div>
              <div className="text-primary-50 text-lg">Satisfaction client</div>
            </div>
            <div className="animate-fade-in animation-delay-600">
              <Award className="w-12 h-12 mx-auto mb-4 opacity-90" />
              <div className="text-5xl font-bold mb-2">12</div>
              <div className="text-primary-50 text-lg">Prix internationaux</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 border-t border-light-border dark:border-gray-700 bg-light-bg dark:bg-gray-900">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-text-primary dark:text-white">
            Prêt à protéger votre peau ?
          </h2>
          <p className="text-xl text-text-secondary dark:text-gray-300 mb-10">
            Rejoignez 15,000+ utilisateurs qui font confiance à SkinScan pour leur santé dermatologique
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-full transition-all shadow-lg hover:shadow-xl"
          >
            <span>Créer un compte gratuitement</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-sm text-text-muted dark:text-gray-500 mt-6">
            Gratuit • Sans engagement • Conforme RGPD
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-light-border dark:border-gray-700 py-12 px-6 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-500 dark:bg-primary-400 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-text-primary dark:text-white">SkinScan</span>
            </div>
            <p className="text-text-secondary dark:text-gray-400 text-sm">
              &copy; 2026 SkinScan. Tous droits réservés.
            </p>
            <div className="flex gap-6 text-sm text-text-muted dark:text-gray-500">
              <Link to="/privacy" className="hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
                Confidentialité
              </Link>
              <Link to="/terms" className="hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
                Conditions
              </Link>
              <Link to="/contact" className="hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
