import { AlertCircle } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';

interface ModelResult {
  name: string;
  predictedClass: string | null;
  confidence: number | null;
  scores: Record<string, number> | null;
}

interface ModelComparisonProps {
  modelCnn: ModelResult;
  modelMamba: ModelResult | null;
  modelsAgree: boolean | null;
  confidenceDifference: number | null;
}

export default function ModelComparison({ modelCnn, modelMamba, modelsAgree, confidenceDifference }: ModelComparisonProps) {
  const { t } = useSettingsStore();

  const renderModelCard = (model: ModelResult, color: 'blue' | 'purple', available: boolean) => {
    const colorClasses = {
      blue: {
        border: 'border-blue-500',
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        text: 'text-blue-600 dark:text-blue-400',
        badge: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
      },
      purple: {
        border: 'border-purple-500',
        bg: 'bg-purple-50 dark:bg-purple-900/20',
        text: 'text-purple-600 dark:text-purple-400',
        badge: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300',
      },
    };

    const colors = colorClasses[color];

    if (!available || !model.predictedClass) {
      return (
        <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 ${colors.border} opacity-60`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`px-3 py-1 ${colors.badge} rounded-full text-sm font-medium`}>
              {color === 'blue' ? '🔵' : '🟣'} {model.name}
            </div>
          </div>
          <div className="text-center py-8">
            <div className="text-4xl mb-3">⚡</div>
            <p className="text-text-secondary dark:text-gray-400 font-medium">
              {t.result.modelComparison.disabled || "Modèle désactivé pour optimisation"}
            </p>
            <p className="text-sm text-text-secondary dark:text-gray-500 mt-2">
              {t.result.modelComparison.disabledReason || "Le CNN seul offre des analyses 2x plus rapides"}
            </p>
          </div>
        </div>
      );
    }

    const sortedScores = model.scores
      ? Object.entries(model.scores)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
      : [];

    return (
      <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 ${colors.border}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className={`px-3 py-1 ${colors.badge} rounded-full text-sm font-medium`}>
            {color === 'blue' ? '🔵' : '🟣'} {model.name}
          </div>
          <span className="text-xs text-text-secondary dark:text-gray-400">
            {color === 'blue' ? 'Transfer Learning' : 'State Space Model'}
          </span>
        </div>

        {/* Prediction */}
        <div className={`${colors.bg} rounded-xl p-5 mb-4 border-2 ${colors.border}`}>
          <div className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-2">
            {t.result.modelComparison.prediction}
          </div>
          <div className={`text-3xl font-black ${colors.text}`}>
            {model.predictedClass}
          </div>
        </div>

        {/* Confidence */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-light-border dark:border-gray-700">
          <span className="text-sm text-text-secondary dark:text-gray-400">
            {t.result.modelComparison.confidence}
          </span>
          <span className={`text-xl font-bold ${colors.text}`}>
            {model.confidence ? `${(model.confidence * 100).toFixed(2)}%` : 'N/A'}
          </span>
        </div>

        {/* Scores Breakdown */}
        <div>
          <h4 className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-3">
            {t.result.modelComparison.probabilities}
          </h4>
          <div className="space-y-2">
            {sortedScores.map(([className, score]) => (
              <div key={className}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-text-primary dark:text-white">{className}</span>
                  <span className="text-text-secondary dark:text-gray-400">
                    {(score * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${color === 'blue' ? 'bg-gradient-to-r from-blue-500 to-blue-400' : 'bg-gradient-to-r from-purple-500 to-purple-400'}`}
                    style={{ width: `${score * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary dark:text-white mb-2">
          {t.result.modelComparison.title}
        </h2>
        <p className="text-text-secondary dark:text-gray-400">
          {t.result.modelComparison.subtitle}
        </p>
      </div>

      {/* Models Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Model 1: CNN */}
        {renderModelCard(modelCnn, 'blue', true)}

        {/* Model 2: Mamba */}
        {renderModelCard(
          modelMamba || {
            name: 'Mamba-CNN Hybrid',
            predictedClass: null,
            confidence: null,
            scores: null,
          },
          'purple',
          modelMamba !== null
        )}
      </div>

      {/* Comparison Section */}
      {modelMamba && modelMamba.predictedClass && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-light-border dark:border-gray-700">
          <h3 className="text-lg font-bold text-text-primary dark:text-white mb-4 flex items-center gap-2">
            <span>📊</span>
            {t.result.modelComparison.comparisonTitle}
          </h3>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            {/* Agreement */}
            <div className="bg-light-bg dark:bg-gray-900 rounded-xl p-4">
              <div className="text-sm text-text-secondary dark:text-gray-400 mb-1">
                {t.result.modelComparison.agreement}
              </div>
              <div className={`text-lg font-bold ${modelsAgree ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                {modelsAgree ? '✅ ' + t.result.modelComparison.agree : '⚠️ ' + t.result.modelComparison.disagree}
              </div>
            </div>

            {/* Confidence Difference */}
            <div className="bg-light-bg dark:bg-gray-900 rounded-xl p-4">
              <div className="text-sm text-text-secondary dark:text-gray-400 mb-1">
                {t.result.modelComparison.confidenceDiff}
              </div>
              <div className="text-lg font-bold text-text-primary dark:text-white">
                {confidenceDifference ? `${(confidenceDifference * 100).toFixed(2)}%` : 'N/A'}
              </div>
            </div>
          </div>

          {/* Warning if disagree */}
          {!modelsAgree && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-4 rounded-r-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-1">
                    {t.result.modelComparison.warningTitle}
                  </h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">
                    {t.result.modelComparison.warningText}
                  </p>
                  <ul className="mt-2 ml-4 text-sm text-yellow-700 dark:text-yellow-400 list-disc">
                    <li>{t.result.modelComparison.warningPoint1}</li>
                    <li>{t.result.modelComparison.warningPoint2}</li>
                    <li>{t.result.modelComparison.warningPoint3}</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
