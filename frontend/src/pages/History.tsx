import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAnalysisStore } from '../stores/analysisStore';
import { useSettingsStore } from '../stores/settingsStore';
import Header from '../components/Header';
import { Trash2, Eye, FileText } from 'lucide-react';

export default function History() {
  const { analyses, loadAnalyses, deleteAnalysis } = useAnalysisStore();
  const { t, language } = useSettingsStore();
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    loadAnalyses();
  }, [loadAnalyses]);

  const handleDelete = async (id: string | number) => {
    if (confirm(t.history.confirmDelete)) {
      await deleteAnalysis(id);
    }
  };

  // Traduire les noms de maladies
  const translateDiseaseName = (name: string): string => {
    const diseaseMap: { [key: string]: { fr: string; en: string } } = {
      'Mélanome': { fr: 'Mélanome', en: 'Melanoma' },
      'Melanoma': { fr: 'Mélanome', en: 'Melanoma' },
      'Dermatofibrome': { fr: 'Dermatofibrome', en: 'Dermatofibroma' },
      'Dermatofibroma': { fr: 'Dermatofibrome', en: 'Dermatofibroma' },
      'Kératose bénigne': { fr: 'Kératose bénigne', en: 'Benign Keratosis' },
      'Benign Keratosis': { fr: 'Kératose bénigne', en: 'Benign Keratosis' },
      'Kératose actinique': { fr: 'Kératose actinique', en: 'Actinic Keratosis' },
      'Actinic Keratosis': { fr: 'Kératose actinique', en: 'Actinic Keratosis' },
      'Carcinome basocellulaire': { fr: 'Carcinome basocellulaire', en: 'Basal Cell Carcinoma' },
      'Basal Cell Carcinoma': { fr: 'Carcinome basocellulaire', en: 'Basal Cell Carcinoma' },
      'Lésion vasculaire': { fr: 'Lésion vasculaire', en: 'Vascular Lesion' },
      'Vascular Lesion': { fr: 'Lésion vasculaire', en: 'Vascular Lesion' },
      'Naevus': { fr: 'Naevus', en: 'Nevus' },
      'Nevus': { fr: 'Naevus', en: 'Nevus' },
    };

    const mapping = diseaseMap[name];
    if (mapping) {
      return language === 'fr' ? mapping.fr : mapping.en;
    }
    return name;
  };

  // Filtrer les analyses
  const filteredAnalyses = filter === 'all' 
    ? analyses 
    : analyses.filter(a => a.predictedClass === filter);

  // Obtenir les classes uniques pour le filtre
  const uniqueClasses = Array.from(new Set(analyses.map(a => a.predictedClass)));

  return (
    <div className="min-h-screen bg-light-bg dark:bg-gray-900">
      <Header />

      {/* Main Content */}
      <main className="pt-20 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Title */}
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-text-primary dark:text-white">{t.history.title}</h1>
              <p className="text-text-secondary dark:text-gray-300 mt-1">{analyses.length} {t.history.total}</p>
            </div>
            <Link
              to="/upload"
              className="px-6 py-3 bg-primary-500 hover:bg-primary-400 text-white font-medium rounded-xl transition-all shadow-md hover:shadow-lg"
            >
              {t.history.newAnalysis}
            </Link>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-light-border dark:border-gray-700 p-4 mb-6">
            <div className="flex items-center space-x-2 overflow-x-auto">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all font-medium ${
                  filter === 'all'
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-text-primary dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {t.history.all} ({analyses.length})
              </button>
              {uniqueClasses.map(className => (
                <button
                  key={className}
                  onClick={() => setFilter(className)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all font-medium ${
                    filter === className
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-700 text-text-primary dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {translateDiseaseName(className)} ({analyses.filter(a => a.predictedClass === className).length})
                </button>
              ))}
            </div>
          </div>

          {/* Analyses List */}
          {filteredAnalyses.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-light-border dark:border-gray-700 p-12 text-center">
              <div className="w-16 h-16 bg-primary-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-primary-500 dark:text-primary-400" />
              </div>
              <p className="text-text-secondary dark:text-gray-300 mb-4">{t.history.empty}</p>
              <Link to="/upload" className="inline-flex items-center text-primary-500 dark:text-primary-400 hover:text-primary-400 dark:hover:text-primary-300 font-medium">
                {t.history.start}
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAnalyses.map((analysis) => (
                <div key={analysis.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-light-border dark:border-gray-700 hover:shadow-lg transition-all overflow-hidden">
                  {/* Image - RÉDUITE */}
                  <div className="h-36 bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    <img
                      src={`http://localhost:5114/${analysis.imageUrl}`}
                      alt={analysis.imageName || 'Analysis'}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Content - COMPACT */}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-text-primary dark:text-white text-base truncate">{translateDiseaseName(analysis.predictedClass)}</h3>
                        <p className="text-xs text-text-secondary dark:text-gray-400">
                          {new Date(analysis.createdAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                      <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        analysis.confidence >= 0.8 ? 'bg-green-900/20 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                        analysis.confidence >= 0.6 ? 'bg-yellow-900/20 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' :
                        'bg-red-900/20 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                      }`}>
                        {(analysis.confidence * 100).toFixed(0)}%
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-3">
                      <div
                        className="bg-primary-500 dark:bg-primary-400 h-1.5 rounded-full transition-all"
                        style={{ width: `${analysis.confidence * 100}%` }}
                      ></div>
                    </div>

                    {/* Actions - COMPACT */}
                    <div className="flex space-x-2">
                      <Link
                        to={`/analysis/${analysis.id}`}
                        className="flex-1 px-3 py-2 bg-primary-500 hover:bg-primary-400 text-white text-center rounded-lg text-xs font-medium transition-all flex items-center justify-center"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        {t.history.viewDetails}
                      </Link>
                      <button
                        onClick={() => handleDelete(analysis.id)}
                        className="px-3 py-2 border-2 border-red-500/50 dark:border-red-500/40 text-red-500 dark:text-red-400 rounded-lg hover:bg-red-900/20 dark:hover:bg-red-900/30 text-xs transition-all"
                        title={t.history.delete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
