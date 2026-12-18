import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAnalysisStore } from '../stores/analysisStore';
import Header from '../components/Header';
import { BarChart3, TrendingUp, Target, Calendar } from 'lucide-react';

export default function Stats() {
  const { analyses, stats, loadAnalyses, loadStats } = useAnalysisStore();

  useEffect(() => {
    loadAnalyses();
    loadStats();
  }, [loadAnalyses, loadStats]);

  // Calculer les statistiques par classe
  const classCounts: Record<string, number> = {};
  analyses.forEach(analysis => {
    classCounts[analysis.predictedClass] = (classCounts[analysis.predictedClass] || 0) + 1;
  });

  const classData = Object.entries(classCounts).map(([name, count]) => ({
    name,
    count,
    percentage: ((count / analyses.length) * 100).toFixed(1)
  }));

  // Analyses par mois
  const monthlyData: Record<string, number> = {};
  analyses.forEach(analysis => {
    const month = new Date(analysis.createdAt).toLocaleDateString('fr-FR', { 
      month: 'short', 
      year: 'numeric' 
    });
    monthlyData[month] = (monthlyData[month] || 0) + 1;
  });

  // Confiance moyenne par classe
  const confidenceByClass: Record<string, number[]> = {};
  analyses.forEach(analysis => {
    if (!confidenceByClass[analysis.predictedClass]) {
      confidenceByClass[analysis.predictedClass] = [];
    }
    confidenceByClass[analysis.predictedClass].push(analysis.confidence);
  });

  const avgConfidenceData = Object.entries(confidenceByClass).map(([name, values]) => ({
    name,
    avgConfidence: (values.reduce((a, b) => a + b, 0) / values.length * 100).toFixed(1)
  }));

  return (
    <div className="min-h-screen bg-dark-bg">
      <Header />

      {/* Main Content */}
      <main className="pt-20 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Statistiques & Analyses</h1>
            <p className="text-gray-600">Vue d'ensemble de vos analyses et performances</p>
          </div>

          {analyses.length === 0 ? (
            <div className="bg-dark-surface rounded-xl shadow-sm border border-dark-border p-12 text-center">
              <div className="w-16 h-16 bg-dark-border rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-primary" />
              </div>
              <p className="text-text-secondary mb-4">Aucune donnée à afficher</p>
              <Link to="/upload" className="inline-flex items-center text-primary hover:text-text-primary font-medium">
                Commencer votre première analyse
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid md:grid-cols-4 gap-6">
                <div className="bg-dark-surface p-6 rounded-xl shadow-sm border border-dark-border">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-text-secondary text-sm font-medium">Total Analyses</p>
                    <BarChart3 className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-3xl font-bold text-text-primary">{stats?.totalAnalyses || 0}</p>
                </div>
                <div className="bg-dark-surface p-6 rounded-xl shadow-sm border border-dark-border">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-text-secondary text-sm font-medium">Confiance Moyenne</p>
                    <TrendingUp className="w-5 h-5 text-accent-green" />
                  </div>
                  <p className="text-3xl font-bold text-accent-green">
                    {stats?.averageConfidence ? `${(stats.averageConfidence * 100).toFixed(1)}%` : '0%'}
                  </p>
                </div>
                <div className="bg-dark-surface p-6 rounded-xl shadow-sm border border-dark-border">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-text-secondary text-sm font-medium">Classes Uniques</p>
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-3xl font-bold text-text-primary">{Object.keys(classCounts).length}</p>
                </div>
                <div className="bg-dark-surface p-6 rounded-xl shadow-sm border border-dark-border">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-text-secondary text-sm font-medium">Ce Mois</p>
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-3xl font-bold text-text-primary">
                    {analyses.filter(a => {
                      const date = new Date(a.createdAt);
                      const now = new Date();
                      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                    }).length}
                  </p>
                </div>
              </div>

              {/* Distribution par Classe */}
              <div className="bg-dark-surface rounded-xl shadow-sm border border-dark-border p-6">
                <h2 className="text-xl font-bold text-text-primary mb-6">Distribution par Classe</h2>
                <div className="space-y-4">
                  {classData
                    .sort((a, b) => b.count - a.count)
                    .map((item, index) => (
                      <div key={item.name}>
                        <div className="flex justify-between mb-2">
                          <span className="font-semibold text-text-primary">{item.name}</span>
                          <span className="text-text-secondary font-medium">{item.count} ({item.percentage}%)</span>
                        </div>
                        <div className="bg-dark-border rounded-full h-4">
                          <div
                            className={`h-4 rounded-full transition-all ${
                              index === 0 ? 'bg-primary' :
                              index === 1 ? 'bg-primary/80' :
                              index === 2 ? 'bg-primary/60' :
                              'bg-primary/40'
                            }`}
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Confiance Moyenne par Classe */}
              <div className="bg-dark-surface rounded-xl shadow-sm border border-dark-border p-6">
                <h2 className="text-xl font-bold text-text-primary mb-6">Confiance Moyenne par Classe</h2>
                <div className="space-y-4">
                  {avgConfidenceData
                    .sort((a, b) => parseFloat(b.avgConfidence) - parseFloat(a.avgConfidence))
                    .map(item => (
                      <div key={item.name}>
                        <div className="flex justify-between mb-2">
                          <span className="font-semibold text-text-primary">{item.name}</span>
                          <span className={`font-bold ${
                            parseFloat(item.avgConfidence) >= 80 ? 'text-accent-green' :
                            parseFloat(item.avgConfidence) >= 60 ? 'text-accent-orange' :
                            'text-accent-red'
                          }`}>
                            {item.avgConfidence}%
                          </span>
                        </div>
                        <div className="bg-dark-border rounded-full h-3">
                          <div
                            className={`h-3 rounded-full transition-all ${
                              parseFloat(item.avgConfidence) >= 80 ? 'bg-accent-green' :
                              parseFloat(item.avgConfidence) >= 60 ? 'bg-accent-orange' :
                              'bg-accent-red'
                            }`}
                            style={{ width: `${item.avgConfidence}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Analyses par Mois */}
              <div className="bg-dark-surface rounded-xl shadow-sm border border-dark-border p-6">
                <h2 className="text-xl font-bold text-text-primary mb-6">Analyses par Mois</h2>
                <div className="space-y-4">
                  {Object.entries(monthlyData)
                    .sort((a, b) => b[1] - a[1])
                    .map(([month, count]) => (
                      <div key={month} className="flex items-center">
                        <div className="w-32 text-text-primary font-semibold">{month}</div>
                        <div className="flex-1 bg-dark-border rounded-full h-8 ml-4">
                          <div
                            className="bg-gradient-to-r from-primary to-primary/80 h-8 rounded-full flex items-center justify-end pr-3 transition-all"
                            style={{ width: `${(count / Math.max(...Object.values(monthlyData))) * 100}%` }}
                          >
                            <span className="text-dark-bg font-bold text-sm">{count}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Insights */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-dark-surface border-2 border-primary/30 rounded-xl p-6">
                  <div className="flex items-start">
                    <BarChart3 className="w-6 h-6 text-primary mr-3 flex-shrink-0" />
                    <div>
                      <h3 className="font-bold text-text-primary mb-2">Classe la Plus Fréquente</h3>
                      <p className="text-text-secondary">
                        <strong className="text-primary">{classData[0]?.name}</strong> avec {classData[0]?.count} analyse(s)
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-dark-surface border-2 border-accent-green/30 rounded-xl p-6">
                  <div className="flex items-start">
                    <TrendingUp className="w-6 h-6 text-accent-green mr-3 flex-shrink-0" />
                    <div>
                      <h3 className="font-bold text-text-primary mb-2">Meilleure Confiance</h3>
                      <p className="text-text-secondary">
                        <strong className="text-accent-green">{avgConfidenceData[0]?.name}</strong> avec {avgConfidenceData[0]?.avgConfidence}% en moyenne
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
