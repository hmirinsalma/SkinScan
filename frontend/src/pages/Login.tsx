import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';
import { Activity, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login, isLoading, error } = useAuthStore();
  const { t } = useSettingsStore();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(formData);
      navigate('/dashboard');
    } catch (error) {
      // L'erreur est gérée par le store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-light-bg dark:bg-gray-900 p-4">
      {/* Decorative Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100/40 dark:bg-primary-900/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-200/30 dark:bg-primary-800/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-md w-full">
        {/* Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-10 border border-light-border dark:border-gray-700">
          {/* Logo */}
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center justify-center w-16 h-16 bg-primary-500 dark:bg-primary-600 rounded-2xl mb-4 shadow-lg hover:scale-105 transition-transform">
              <Activity className="w-8 h-8 text-white" />
            </Link>
            <p className="text-text-secondary dark:text-gray-400 text-sm mt-3">Analyse dermatologique IA</p>
          </div>

          {/* Titre */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-text-primary dark:text-white mb-2">{t.auth.login.title}</h2>
            <p className="text-text-secondary dark:text-gray-300">{t.auth.login.subtitle}</p>
          </div>

          {/* Erreur */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl flex items-start">
              <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-primary dark:text-gray-200 mb-2">
                {t.auth.login.email}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-text-muted dark:text-gray-500" />
                </div>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-light-bg dark:bg-gray-900 border border-light-border dark:border-gray-700 rounded-xl text-text-primary dark:text-white placeholder-text-muted dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-600 focus:border-primary-300 dark:focus:border-primary-500 transition-all"
                  placeholder="votre.email@exemple.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary dark:text-gray-200 mb-2">
                {t.auth.login.password}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-text-muted dark:text-gray-500" />
                </div>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-light-bg dark:bg-gray-900 border border-light-border dark:border-gray-700 rounded-xl text-text-primary dark:text-white placeholder-text-muted dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-600 focus:border-primary-300 dark:focus:border-primary-500 transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t.auth.login.loading}
                </span>
              ) : (
                <>
                  <span>{t.auth.login.button}</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-8 flex items-center">
            <div className="flex-1 border-t border-light-border dark:border-gray-700"></div>
            <span className="px-4 text-sm text-text-muted dark:text-gray-500">ou</span>
            <div className="flex-1 border-t border-light-border dark:border-gray-700"></div>
          </div>

          {/* Register Link */}
          <div className="text-center">
            <p className="text-text-secondary dark:text-gray-300">
              {t.auth.login.noAccount}{' '}
              <Link
                to="/register"
                className="text-primary-500 dark:text-primary-400 font-semibold hover:underline"
              >
                {t.auth.login.signUp}
              </Link>
            </p>
          </div>

          {/* Back to Home */}
          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-sm text-text-muted dark:text-gray-500 hover:text-text-primary dark:hover:text-gray-300 transition-colors inline-flex items-center gap-1"
            >
              ← {t.auth.login.backHome}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
