import { AlertTriangle, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';

interface ValidationCheck {
  valid: boolean;
  reason: string;
  check_type: string;
  confidence_avg?: number;
  skin_percentage?: number;
  entropy?: number;
  std_dev?: number;
}

interface ValidationResult {
  is_valid: boolean;
  validation_score: number;
  risk_level: 'low' | 'medium' | 'high';
  risk_message: string;
  checks: ValidationCheck[];
  checks_passed: number;
  checks_total: number;
}

interface ValidationWarningProps {
  validation: ValidationResult;
}

export default function ValidationWarning({ validation }: ValidationWarningProps) {
  const { t } = useSettingsStore();

  // Couleurs selon le niveau de risque
  const riskColors = {
    low: {
      bg: 'bg-green-50 dark:bg-green-900/20',
      border: 'border-green-500 dark:border-green-400',
      text: 'text-green-800 dark:text-green-300',
      icon: 'text-green-600 dark:text-green-400',
    },
    medium: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-500 dark:border-yellow-400',
      text: 'text-yellow-800 dark:text-yellow-300',
      icon: 'text-yellow-600 dark:text-yellow-400',
    },
    high: {
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-500 dark:border-red-400',
      text: 'text-red-800 dark:text-red-300',
      icon: 'text-red-600 dark:text-red-400',
    },
  };

  const colors = riskColors[validation.risk_level];

  // Icône selon le niveau de risque
  const RiskIcon = validation.risk_level === 'low' 
    ? CheckCircle 
    : validation.risk_level === 'medium' 
    ? AlertCircle 
    : XCircle;

  // Traductions des types de checks
  const checkTypeLabels: Record<string, { fr: string; en: string }> = {
    confidence: {
      fr: 'Niveau de confiance',
      en: 'Confidence Level',
    },
    agreement: {
      fr: 'Cohérence entre modèles',
      en: 'Model Agreement',
    },
    skin_tone: {
      fr: 'Détection de tons chair',
      en: 'Skin Tone Detection',
    },
    text_graphics: {
      fr: 'Détection texte/graphiques',
      en: 'Text/Graphics Detection',
    },
  };

  const { language } = useSettingsStore();

  return (
    <div className="mb-6 space-y-4">
      {/* Alert principal */}
      <div className={`${colors.bg} border-2 ${colors.border} rounded-2xl p-6`}>
        <div className="flex items-start gap-4">
          <RiskIcon className={`w-8 h-8 ${colors.icon} flex-shrink-0 mt-1`} />
          <div className="flex-1">
            <h3 className={`text-xl font-bold ${colors.text} mb-2`}>
              {validation.risk_message}
            </h3>
            
            {/* Score de validation */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className={colors.text}>
                  {language === 'fr' ? 'Score de validation' : 'Validation Score'}
                </span>
                <span className={`font-bold ${colors.text}`}>
                  {validation.checks_passed}/{validation.checks_total} {language === 'fr' ? 'vérifications passées' : 'checks passed'}
                </span>
              </div>
              <div className="h-3 bg-white dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    validation.risk_level === 'low'
                      ? 'bg-gradient-to-r from-green-500 to-green-400'
                      : validation.risk_level === 'medium'
                      ? 'bg-gradient-to-r from-yellow-500 to-yellow-400'
                      : 'bg-gradient-to-r from-red-500 to-red-400'
                  }`}
                  style={{ width: `${validation.validation_score * 100}%` }}
                />
              </div>
            </div>

            {/* Message d'avertissement si risque moyen ou élevé */}
            {validation.risk_level !== 'low' && (
              <div className={`${colors.text} space-y-2 mb-4`}>
                <p className="font-medium">
                  {validation.risk_level === 'high' ? (
                    language === 'fr' ? (
                      <>
                        ⚠️ <strong>Cette image ne semble pas être une lésion cutanée valide.</strong>
                        <br />
                        Plusieurs indicateurs suggèrent qu'il pourrait s'agir d'un logo, document, ticket ou autre image non-médicale.
                      </>
                    ) : (
                      <>
                        ⚠️ <strong>This image does not appear to be a valid skin lesion.</strong>
                        <br />
                        Multiple indicators suggest it might be a logo, document, ticket, or other non-medical image.
                      </>
                    )
                  ) : (
                    language === 'fr' ? (
                      <>
                        ⚠️ <strong>Validation partielle de l'image.</strong>
                        <br />
                        Certains indicateurs suggèrent que cette image pourrait ne pas être une lésion cutanée typique.
                      </>
                    ) : (
                      <>
                        ⚠️ <strong>Partial validation of the image.</strong>
                        <br />
                        Some indicators suggest this image might not be a typical skin lesion.
                      </>
                    )
                  )}
                </p>
                <p className="text-sm">
                  {language === 'fr' 
                    ? '🩺 Pour un diagnostic fiable, veuillez soumettre une photo claire d\'une lésion cutanée réelle.'
                    : '🩺 For reliable diagnosis, please submit a clear photo of an actual skin lesion.'
                  }
                </p>
              </div>
            )}

            {/* Bouton pour voir les détails */}
            <details className="mt-4">
              <summary className={`cursor-pointer font-medium ${colors.text} hover:underline`}>
                {language === 'fr' ? '🔍 Voir les détails de validation' : '🔍 View validation details'}
              </summary>
              
              <div className="mt-4 space-y-3 pl-4 border-l-2 border-gray-300 dark:border-gray-600">
                {validation.checks.map((check, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="mt-1">
                      {check.valid ? (
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-text-primary dark:text-white">
                        {checkTypeLabels[check.check_type]?.[language] || check.check_type}
                      </div>
                      <div className="text-sm text-text-secondary dark:text-gray-400 mt-1">
                        {check.reason}
                      </div>
                      {/* Métriques supplémentaires */}
                      {check.confidence_avg !== undefined && (
                        <div className="text-xs text-text-muted dark:text-gray-500 mt-1">
                          Confiance moyenne: {(check.confidence_avg * 100).toFixed(1)}%
                        </div>
                      )}
                      {check.skin_percentage !== undefined && (
                        <div className="text-xs text-text-muted dark:text-gray-500 mt-1">
                          Tons chair: {(check.skin_percentage * 100).toFixed(1)}%
                        </div>
                      )}
                      {check.entropy !== undefined && check.std_dev !== undefined && (
                        <div className="text-xs text-text-muted dark:text-gray-500 mt-1">
                          Entropie: {check.entropy.toFixed(2)} | Écart-type: {check.std_dev.toFixed(1)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Conseils supplémentaires pour risque élevé */}
      {validation.risk_level === 'high' && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-500 dark:border-blue-400 rounded-xl p-4">
          <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {language === 'fr' ? 'Conseils pour une meilleure analyse' : 'Tips for Better Analysis'}
          </h4>
          <ul className="space-y-1 text-sm text-blue-700 dark:text-blue-400">
            <li>✅ {language === 'fr' ? 'Utilisez une photo claire d\'une lésion cutanée réelle' : 'Use a clear photo of an actual skin lesion'}</li>
            <li>✅ {language === 'fr' ? 'Assurez-vous que la lésion occupe la majeure partie de l\'image' : 'Ensure the lesion occupies most of the image'}</li>
            <li>✅ {language === 'fr' ? 'Évitez les logos, documents, tickets ou captures d\'écran' : 'Avoid logos, documents, tickets, or screenshots'}</li>
            <li>✅ {language === 'fr' ? 'Préférez un éclairage naturel sans flash' : 'Use natural lighting without flash'}</li>
            <li>✅ {language === 'fr' ? 'Photographiez la peau directement, sans vêtements ni accessoires' : 'Photograph skin directly, without clothing or accessories'}</li>
          </ul>
        </div>
      )}
    </div>
  );
}
