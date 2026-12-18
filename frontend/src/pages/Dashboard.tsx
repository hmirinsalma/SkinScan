import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useAnalysisStore } from '../stores/analysisStore';
import Header from '../components/Header';
import { FileText, TrendingUp, Clock, Upload as UploadIcon, MessageSquare, ArrowRight, Sparkles } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { t, language } = useSettingsStore();
  const { analyses, stats, loadAnalyses, loadStats } = useAnalysisStore();

  useEffect(() => {
    loadAnalyses();
    loadStats();
  }, [loadAnalyses, loadStats]);

  // Traduire les noms de maladies
  const translateDiseaseName = (name: string) => {
    const diseaseMap: Record<string, { fr: string; en: string }> = {
      'Mélanome': { fr: 'Mélanome', en: 'Melanoma' },
      'Dermatofibrome': { fr: 'Dermatofibrome', en: 'Dermatofibroma' },
      'Kératose bénigne': { fr: 'Kératose bénigne', en: 'Benign Keratosis' },
      'Carcinome basocellulaire': { fr: 'Carcinome basocellulaire', en: 'Basal Cell Carcinoma' },
      'Lésions vasculaires': { fr: 'Lésions vasculaires', en: 'Vascular Lesions' },
      'Naevus': { fr: 'Naevus', en: 'Nevus' },
    };

    const disease = diseaseMap[name];
    return disease ? disease[language] : name;
  };

  // Formater la date selon la langue
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-gray-900">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-28 pb-12 px-6 bg-gradient-to-br from-primary-50 via-light-bg to-light-bg dark:from-gray-800 dark:via-gray-900 dark:to-gray-900 border-b border-light-border dark:border-gray-700">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-6">
            <div className="animate-fade-in">
              <h1 className="text-4xl font-bold text-text-primary dark:text-white mb-2">
                {t.dashboard.greeting}, {user?.firstName || user?.email.split('@')[0]} 👋
              </h1>
              <p className="text-text-secondary dark:text-gray-300 text-lg">
                {t.dashboard.welcome}
              </p>
            </div>
            <Link
              to="/upload"
              className="px-8 py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-full transition-all flex items-center gap-2 shadow-lg hover:shadow-xl animate-slide-up"
            >
              <UploadIcon className="w-5 h-5" />
              <span>{t.dashboard.newAnalysis}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {/* Total Analyses */}
          <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:shadow-lg transition-all animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-text-secondary dark:text-gray-400 text-sm font-medium mb-1">{t.dashboard.stats.total}</p>
                <p className="text-5xl font-bold text-text-primary dark:text-white">
                  {stats?.totalAnalyses || 0}
                </p>
              </div>
              <div className="w-16 h-16 bg-primary-50 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
                <FileText className="w-8 h-8 text-primary-500 dark:text-primary-400" />
              </div>
            </div>
            <div className="pt-4 border-t border-light-border dark:border-gray-700">
              <span className="text-sm text-text-muted dark:text-gray-500">{t.dashboard.stats.totalSub}</span>
            </div>
          </div>

          {/* Average Confidence */}
          <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:shadow-lg transition-all animate-fade-in animation-delay-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-text-secondary dark:text-gray-400 text-sm font-medium mb-1">{t.dashboard.stats.confidence}</p>
                <p className="text-5xl font-bold text-accent-green dark:text-green-400">
                  {stats?.averageConfidence ? `${(stats.averageConfidence * 100).toFixed(0)}%` : '0%'}
                </p>
              </div>
              <div className="w-16 h-16 bg-accent-green/10 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-accent-green dark:text-green-400" />
              </div>
            </div>
            <div className="pt-4 border-t border-light-border dark:border-gray-700">
              <span className="text-sm text-text-muted dark:text-gray-500">{t.dashboard.stats.confidenceSub}</span>
            </div>
          </div>

          {/* Last Analysis */}
          <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8 hover:shadow-lg transition-all animate-fade-in animation-delay-400">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-text-secondary dark:text-gray-400 text-sm font-medium mb-1">{t.dashboard.stats.last}</p>
                <p className="text-3xl font-bold text-text-primary dark:text-white">
                  {stats?.lastAnalysisDate 
                    ? new Date(stats.lastAnalysisDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
                        day: 'numeric',
                        month: 'long'
                      })
                    : t.dashboard.stats.none}
                </p>
              </div>
              <div className="w-16 h-16 bg-primary-50 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
                <Clock className="w-8 h-8 text-primary-500 dark:text-primary-400" />
              </div>
            </div>
            <div className="pt-4 border-t border-light-border dark:border-gray-700">
              <span className="text-sm text-text-muted dark:text-gray-500">{t.dashboard.stats.lastSub}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-text-primary dark:text-white mb-6">{t.dashboard.quickActions.title}</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Upload Action */}
            <Link
              to="/upload"
              className="group bg-gradient-to-br from-primary-500 to-primary-400 dark:from-primary-600 dark:to-primary-500 p-8 rounded-3xl hover:shadow-2xl transition-all overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative z-10 flex items-start gap-6">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <UploadIcon className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white text-xl mb-2">{t.dashboard.quickActions.upload.title}</h3>
                  <p className="text-primary-50 dark:text-primary-100 text-sm mb-4">
                    {t.dashboard.quickActions.upload.desc}
                  </p>
                  <div className="inline-flex items-center gap-2 text-white font-medium">
                    <span>{t.dashboard.quickActions.upload.button}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </Link>

            {/* Chat Action */}
            <Link
              to="/chat"
              className="group bg-white dark:bg-gray-800 border-2 border-light-border dark:border-gray-700 p-8 rounded-3xl hover:border-primary-300 dark:hover:border-primary-500 hover:shadow-lg transition-all"
            >
              <div className="flex items-start gap-6">
                <div className="w-16 h-16 bg-primary-50 dark:bg-gray-700 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <MessageSquare className="w-8 h-8 text-primary-500 dark:text-primary-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-text-primary dark:text-white text-xl mb-2">{t.dashboard.quickActions.chat.title}</h3>
                  <p className="text-text-secondary dark:text-gray-300 text-sm mb-4">
                    {t.dashboard.quickActions.chat.desc}
                  </p>
                  <div className="inline-flex items-center gap-2 text-primary-500 dark:text-primary-400 font-medium">
                    <span>{t.dashboard.quickActions.chat.button}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Analyses */}
        {analyses && analyses.length > 0 && (
          <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-3xl p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-text-primary dark:text-white">{t.dashboard.recent.title}</h2>
              <Link
                to="/history"
                className="text-primary-500 dark:text-primary-400 hover:text-primary-400 dark:hover:text-primary-300 font-medium text-sm transition-colors inline-flex items-center gap-1"
              >
                <span>{t.dashboard.recent.viewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {analyses.slice(0, 5).map((analysis) => (
                <Link
                  key={analysis.id}
                  to={`/analysis/${analysis.id}`}
                  className="flex items-center gap-6 p-5 bg-light-bg dark:bg-gray-900 hover:bg-primary-50 dark:hover:bg-gray-700 border border-light-border dark:border-gray-700 rounded-2xl transition-all group"
                >
                  {/* Image */}
                  <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-xl overflow-hidden flex-shrink-0 shadow-sm">
                    {analysis.imageUrl && (
                      <img
                        src={`http://localhost:5114/${analysis.imageUrl}`}
                        alt="Analysis"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-text-primary dark:text-white text-lg truncate">
                        {analysis.imageName || t.dashboard.recent.noName}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          analysis.confidence >= 0.7
                            ? 'bg-accent-green/10 text-accent-green dark:bg-green-900/30 dark:text-green-400'
                            : analysis.confidence >= 0.4
                            ? 'bg-accent-orange/10 text-accent-orange dark:bg-orange-900/30 dark:text-orange-400'
                            : 'bg-accent-red/10 text-accent-red dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {(analysis.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-text-secondary dark:text-gray-400">
                      <span className="font-medium">{translateDiseaseName(analysis.predictedClass)}</span>
                      <span>•</span>
                      <span>{formatDate(analysis.createdAt)}</span>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="text-primary-500 dark:text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowRight className="w-6 h-6" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {(!analyses || analyses.length === 0) && (
          <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-3xl p-16 text-center">
            <div className="w-24 h-24 bg-primary-50 dark:bg-gray-700 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-12 h-12 text-primary-500 dark:text-primary-400" />
            </div>
            <h3 className="text-2xl font-bold text-text-primary dark:text-white mb-3">
              {t.dashboard.empty.title}
            </h3>
            <p className="text-text-secondary dark:text-gray-300 text-lg mb-8 max-w-md mx-auto">
              {t.dashboard.empty.desc}
            </p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-full transition-all shadow-lg hover:shadow-xl"
            >
              <UploadIcon className="w-5 h-5" />
              <span>{t.dashboard.empty.button}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
