import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import Header from '../components/Header';
import ModelComparison from '../components/ModelComparison';
import ValidationWarning from '../components/ValidationWarning';
import { useAnalysisStore } from '../stores/analysisStore';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';

// Composant Jauge de Risque
function RiskGauge({ confidence, predictedClass }: { confidence: number; predictedClass: string }) {
  const { t } = useSettingsStore();
  const percentage = confidence * 100;
  
  // Déterminer le niveau de risque
  const getRiskLevel = () => {
    const dangerousClasses = ['Mélanome', 'Melanoma', 'Carcinome basocellulaire', 'Basal Cell Carcinoma', 'Kératose actinique'];
    if (dangerousClasses.includes(predictedClass)) {
      return {
        level: t.result.risk.high,
        color: '#EF4444',
        description: t.result.risk.highDesc,
        bgColor: 'bg-accent-red/10'
      };
    } else if (percentage > 70) {
      return {
        level: t.result.risk.medium,
        color: '#F59E0B',
        description: t.result.risk.mediumDesc,
        bgColor: 'bg-accent-orange/10'
      };
    } else {
      return {
        level: t.result.risk.low,
        color: '#22C55E',
        description: t.result.risk.lowDesc,
        bgColor: 'bg-accent-green/10'
      };
    }
  };

  const risk = getRiskLevel();

  // Calculer l'angle pour la jauge (semi-circulaire : 180 degrés)
  const angle = (percentage / 100) * 180;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-light-border dark:border-gray-700">
      <div className="relative w-64 h-32 mx-auto mb-6">
        {/* Jauge SVG */}
        <svg viewBox="0 0 200 100" className="w-full h-full">
          {/* Background arc */}
          <path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="currentColor"
            className="text-gray-300 dark:text-gray-600"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Colored segments */}
          <path
            d="M 20 90 A 80 80 0 0 1 100 10"
            fill="none"
            stroke="#22C55E"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 100 10 A 80 80 0 0 1 140 30"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 140 30 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="#EF4444"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Needle */}
          <line
            x1="100"
            y1="90"
            x2={100 + 70 * Math.cos((angle - 90) * (Math.PI / 180))}
            y2={90 + 70 * Math.sin((angle - 90) * (Math.PI / 180))}
            stroke="currentColor"
            className="text-gray-800 dark:text-white"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="100" cy="90" r="6" fill="currentColor" className="text-gray-800 dark:text-white" />
        </svg>
      </div>

      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-text-primary dark:text-white mb-2">{risk.level}</h3>
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${risk.bgColor} dark:bg-opacity-20`}>
          <AlertCircle className="w-4 h-4" style={{ color: risk.color }} />
          <span className="text-sm font-medium" style={{ color: risk.color }}>
            {risk.description}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 pt-6 border-t border-light-border dark:border-gray-700">
        <div className="text-center">
          <div className="text-sm text-text-secondary dark:text-gray-400 mb-1">{t.result.risk.adjusted}</div>
          <div className="flex items-center justify-center gap-2">
            <UserIcon className="w-5 h-5 text-primary-300 dark:text-primary-400" />
            <span className="text-2xl font-bold text-text-primary dark:text-white">100%</span>
          </div>
        </div>
        <div className="text-center border-l border-light-border dark:border-gray-700">
          <div className="text-sm text-text-secondary dark:text-gray-400 mb-1">{t.result.risk.predicted}</div>
          <div className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5 text-primary-300 dark:text-primary-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
            </svg>
            <span className="text-2xl font-bold text-text-primary dark:text-white">{percentage.toFixed(2)}%</span>
          </div>
        </div>
      </div>

      <button className="w-full mt-6 px-4 py-3 border-2 border-light-border dark:border-gray-700 rounded-xl text-text-primary dark:text-white font-medium hover:bg-primary-50 dark:hover:bg-gray-700 hover:border-primary-300 dark:hover:border-primary-500 transition-colors flex items-center justify-center gap-2">
        <span>⚙️</span>
        <span>{t.result.risk.adjust}</span>
      </button>
    </div>
  );
}

export default function ResultDetail() {
  const { id } = useParams<{ id: string }>();
  const { analyses, loadAnalyses } = useAnalysisStore();
  const { user } = useAuthStore();
  const { t } = useSettingsStore();
  const [analysis, setAnalysis] = useState<any>(null);
  
  // État du questionnaire
  const [questionnaireAnswers, setQuestionnaireAnswers] = useState<Record<number, boolean | null>>({
    0: null, // Q1: Changed size recently
    1: null, // Q2: Irregular borders
    2: null, // Q3: Color variation
    3: null, // Q4: Larger than 6mm
    4: null, // Q5: Itching or bleeding
  });
  
  const [adjustedConfidence, setAdjustedConfidence] = useState<number | null>(null);
  const [riskLevel, setRiskLevel] = useState<string>('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState<'success' | 'warning' | 'error'>('success');

  useEffect(() => {
    loadAnalyses();
  }, [loadAnalyses]);

  useEffect(() => {
    if (analyses && id) {
      const found = analyses.find((a) => a.id === id);
      setAnalysis(found);
      if (found) {
        setAdjustedConfidence(found.confidence || found.confidenceCnn || 0);
      }
    }
  }, [analyses, id]);

  // Fonction pour gérer les réponses du questionnaire
  const handleQuestionnaireAnswer = (questionIndex: number, answer: boolean) => {
    const newAnswers = { ...questionnaireAnswers, [questionIndex]: answer };
    setQuestionnaireAnswers(newAnswers);
    
    // Calculer l'ajustement basé sur les réponses
    if (analysis) {
      const baseConfidence = analysis.confidence || analysis.confidenceCnn || 0;
      let adjustment = 0;
      
      // Chaque "Oui" à une question augmente le risque
      Object.values(newAnswers).forEach((ans) => {
        if (ans === true) adjustment += 0.05; // +5% par réponse "Oui"
      });
      
      // Calculer la nouvelle confiance (max 100%)
      const newConfidence = Math.min(baseConfidence + adjustment, 1.0);
      setAdjustedConfidence(newConfidence);
      
      // Déterminer le niveau de risque
      const yesCount = Object.values(newAnswers).filter(ans => ans === true).length;
      if (yesCount >= 3) {
        setRiskLevel('high');
      } else if (yesCount >= 1) {
        setRiskLevel('medium');
      } else {
        setRiskLevel('low');
      }
    }
  };

  // Fonction pour soumettre le questionnaire
  const handleSubmitQuestionnaire = () => {
    const answeredCount = Object.values(questionnaireAnswers).filter(ans => ans !== null).length;
    
    if (answeredCount < 5) {
      setNotificationMessage(t.result.questionnaire.pleaseAnswerAll || 'Veuillez répondre à toutes les questions');
      setNotificationType('error');
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 4000);
      return;
    }
    
    // Calculer le nombre de "Oui"
    const yesCount = Object.values(questionnaireAnswers).filter(ans => ans === true).length;
    
    // Générer une recommandation détaillée
    let message = '';
    let advice = '';
    
    if (yesCount >= 3) {
      message = '🚨 Risque Élevé Détecté';
      advice = `Vous avez ${yesCount} signes d'alerte sur 5. Nous recommandons fortement de consulter un dermatologue dans les 7 prochains jours pour un examen approfondi.`;
      setNotificationType('error');
    } else if (yesCount >= 1) {
      message = '⚠️ Risque Modéré';
      advice = `Vous avez ${yesCount} signe(s) d'alerte. Il est conseillé de prendre rendez-vous avec un dermatologue dans les 2-3 semaines pour une évaluation professionnelle.`;
      setNotificationType('warning');
    } else {
      message = '✅ Risque Faible';
      advice = `Aucun signe d'alerte majeur détecté. Continuez à surveiller la lésion et consultez si vous remarquez des changements (taille, couleur, forme).`;
      setNotificationType('success');
    }
    
    setNotificationMessage(`${message}\n\n${advice}`);
    setShowNotification(true);
    
    // Scroll vers le haut pour voir la notification
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!analysis) {
    return (
      <div className="min-h-screen bg-light-bg dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-text-secondary dark:text-gray-300">{t.result.loading}</p>
        </div>
      </div>
    );
  }

  // Parse scores safely
  const getScores = () => {
    if (analysis.scores && typeof analysis.scores === 'object') return analysis.scores;
    if (analysis.scoresJson && typeof analysis.scoresJson === 'string') {
      try { return JSON.parse(analysis.scoresJson); } catch { return {}; }
    }
    if (analysis.scoresJson && typeof analysis.scoresJson === 'object') return analysis.scoresJson;
    return {};
  };

  const scores = getScores();
  const sortedScores = Object.entries(scores)
    .sort(([, a]: any, [, b]: any) => b - a)
    .slice(0, 7);

  return (
    <div className="min-h-screen bg-light-bg dark:bg-gray-900">
      <Header />

      {/* Notification Toast */}
      {showNotification && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-24 px-4 animate-fade-in">
          <div className={`max-w-2xl w-full rounded-2xl shadow-2xl animate-slide-down ${
            notificationType === 'success' ? 'bg-green-50 dark:bg-green-900/90 border-2 border-green-500' :
            notificationType === 'warning' ? 'bg-orange-50 dark:bg-orange-900/90 border-2 border-orange-500' :
            'bg-red-50 dark:bg-red-900/90 border-2 border-red-500'
          }`}>
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  {notificationType === 'success' ? (
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : notificationType === 'warning' ? (
                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                      <AlertCircle className="w-7 h-7 text-white" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                      <AlertCircle className="w-7 h-7 text-white" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className={`text-lg font-bold mb-3 ${
                    notificationType === 'success' ? 'text-green-900 dark:text-green-100' :
                    notificationType === 'warning' ? 'text-orange-900 dark:text-orange-100' :
                    'text-red-900 dark:text-red-100'
                  }`}>
                    {notificationMessage.split('\n\n')[0]}
                  </div>
                  <p className={`text-sm leading-relaxed ${
                    notificationType === 'success' ? 'text-green-800 dark:text-green-200' :
                    notificationType === 'warning' ? 'text-orange-800 dark:text-orange-200' :
                    'text-red-800 dark:text-red-200'
                  }`}>
                    {notificationMessage.split('\n\n')[1]}
                  </p>
                </div>
                
                <button
                  onClick={() => setShowNotification(false)}
                  className={`flex-shrink-0 p-2 rounded-lg transition-colors ${
                    notificationType === 'success' ? 'text-green-600 hover:bg-green-100 dark:text-green-400 dark:hover:bg-green-800' :
                    notificationType === 'warning' ? 'text-orange-600 hover:bg-orange-100 dark:text-orange-400 dark:hover:bg-orange-800' :
                    'text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-800'
                  }`}
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowNotification(false)}
                  className={`px-6 py-2.5 rounded-lg font-semibold transition-all ${
                    notificationType === 'success' ? 'bg-green-500 hover:bg-green-600 text-white' :
                    notificationType === 'warning' ? 'bg-orange-500 hover:bg-orange-600 text-white' :
                    'bg-red-500 hover:bg-red-600 text-white'
                  }`}
                >
                  J'ai compris
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <Link
            to="/history"
            className="inline-flex items-center gap-2 text-primary-500 dark:text-primary-400 hover:text-primary-400 dark:hover:text-primary-300 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{t.result.back}</span>
          </Link>

          {/* Patient Info Header */}
          <div className="bg-primary-50 dark:bg-gray-800/50 rounded-2xl p-6 mb-8 border border-primary-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white dark:bg-gray-700 rounded-xl overflow-hidden border-2 border-white dark:border-gray-600 shadow-md">
                <img
                  src={`http://localhost:5114/${analysis.imageUrl}`}
                  alt="Patient"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-text-primary dark:text-white">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-text-secondary dark:text-gray-300">{t.result.patient}</p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Image */}
            <div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-light-border dark:border-gray-700 mb-6">
                <div className="relative aspect-square bg-light-bg dark:bg-gray-900 rounded-xl overflow-hidden mb-6">
                  <img
                    src={`http://localhost:5114/${analysis.imageUrl}`}
                    alt="Analysis"
                    className="w-full h-full object-cover"
                  />
                  {/* Circle overlay for dermoscopy effect */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-4/5 h-4/5 border-4 border-primary-200/50 rounded-full"></div>
                  </div>
                </div>

                <div className="text-center">
                  <h2 className="text-xl font-bold text-text-primary dark:text-white mb-2">{analysis.predictedClass}</h2>
                  <p className="text-text-secondary dark:text-gray-400">{analysis.imageName || t.result.noName}</p>
                </div>
              </div>

              {/* Diagnostic Checkboxes */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-light-border dark:border-gray-700">
                <h3 className="font-semibold text-text-primary dark:text-white mb-4">{t.result.classes}</h3>
                <div className="space-y-3">
                  {sortedScores.map(([className, score]: any, idx) => (
                    <label key={idx} className="flex items-center gap-3 p-3 hover:bg-primary-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={className === analysis.predictedClass}
                        readOnly
                        className="w-5 h-5 rounded border-primary-300"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-text-primary dark:text-white">{className}</div>
                        <div className="text-sm text-text-secondary dark:text-gray-400">{(score * 100).toFixed(2)}%</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Model Comparison & Questionnaire */}
            <div>
              {/* Validation Warning - Afficher si disponible */}
              {analysis.validation && (
                <ValidationWarning validation={analysis.validation} />
              )}

              {/* Model Comparison */}
              <ModelComparison
                modelCnn={{
                  name: 'CNN (MobileNetV2)',
                  predictedClass: analysis.predictedClass || analysis.predictedClassCnn,
                  confidence: analysis.confidence || analysis.confidenceCnn,
                  scores: (() => {
                    // Parse scores safely
                    if (analysis.scores && typeof analysis.scores === 'object') return analysis.scores;
                    if (analysis.scoresCnn && typeof analysis.scoresCnn === 'object') return analysis.scoresCnn;
                    if (analysis.scoresJson && typeof analysis.scoresJson === 'string') {
                      try { return JSON.parse(analysis.scoresJson); } catch { return {}; }
                    }
                    if (analysis.scoresCnn && typeof analysis.scoresCnn === 'string') {
                      try { return JSON.parse(analysis.scoresCnn); } catch { return {}; }
                    }
                    return {};
                  })(),
                }}
                modelMamba={
                  analysis.predictedClassMamba
                    ? {
                        name: 'Mamba-CNN Hybrid',
                        predictedClass: analysis.predictedClassMamba,
                        confidence: analysis.confidenceMamba,
                        scores: (() => {
                          if (analysis.scoresMamba && typeof analysis.scoresMamba === 'object') return analysis.scoresMamba;
                          if (analysis.scoresJsonMamba && typeof analysis.scoresJsonMamba === 'string') {
                            try { return JSON.parse(analysis.scoresJsonMamba); } catch { return null; }
                          }
                          return null;
                        })(),
                      }
                    : null
                }
                modelsAgree={analysis.modelsAgree ?? null}
                confidenceDifference={analysis.confidenceDifference ?? null}
              />

              {/* Questionnaire */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-light-border dark:border-gray-700 mt-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-primary-500 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-text-primary dark:text-white">
                    {t.result.questionnaire.title}
                  </h3>
                </div>

                <p className="text-text-secondary dark:text-gray-400 mb-6">{t.result.questionnaire.subtitle}</p>

                {/* Afficher la confiance ajustée */}
                {adjustedConfidence !== null && adjustedConfidence !== (analysis?.confidence || analysis?.confidenceCnn) && (
                  <div className="mb-6 p-5 bg-gradient-to-r from-primary-100 to-purple-100 dark:from-primary-900/50 dark:to-purple-900/50 border-2 border-primary-400 dark:border-primary-600 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-lg font-black text-gray-900 dark:text-white uppercase">
                        {t.result.questionnaire.adjustedRisk || 'RISQUE AJUSTÉ'}
                      </span>
                      <span className="text-4xl font-black text-primary-700 dark:text-primary-300">
                        {(adjustedConfidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    {riskLevel === 'high' && (
                      <div className="flex items-center gap-2 p-3 bg-red-100 dark:bg-red-900/50 border-l-4 border-red-600 rounded">
                        <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-300 flex-shrink-0" />
                        <p className="text-sm font-bold text-red-900 dark:text-red-100">
                          {t.result.questionnaire.highRisk || 'Risque élevé - Consultation urgente recommandée'}
                        </p>
                      </div>
                    )}
                    {riskLevel === 'medium' && (
                      <div className="flex items-center gap-2 p-3 bg-orange-100 dark:bg-orange-900/50 border-l-4 border-orange-600 rounded">
                        <AlertCircle className="w-5 h-5 text-orange-700 dark:text-orange-300 flex-shrink-0" />
                        <p className="text-sm font-bold text-orange-900 dark:text-orange-100">
                          {t.result.questionnaire.mediumRisk || 'Risque modéré - Consultation recommandée'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-4">
                  {[
                    t.result.questionnaire.q1,
                    t.result.questionnaire.q2,
                    t.result.questionnaire.q3,
                    t.result.questionnaire.q4,
                    t.result.questionnaire.q5
                  ].map((question, idx) => (
                    <div key={idx} className="p-4 bg-light-bg dark:bg-gray-900 rounded-xl">
                      <p className="text-text-primary dark:text-white mb-3">{question}</p>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleQuestionnaireAnswer(idx, true)}
                          className={`flex-1 px-4 py-2 border rounded-lg font-medium transition-all ${
                            questionnaireAnswers[idx] === true
                              ? 'bg-primary-500 border-primary-500 text-white shadow-md'
                              : 'bg-white dark:bg-gray-700 border-light-border dark:border-gray-600 text-text-primary dark:text-white hover:border-primary-300 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-gray-600'
                          }`}
                        >
                          {t.result.questionnaire.yes}
                        </button>
                        <button 
                          onClick={() => handleQuestionnaireAnswer(idx, false)}
                          className={`flex-1 px-4 py-2 border rounded-lg font-medium transition-all ${
                            questionnaireAnswers[idx] === false
                              ? 'bg-gray-500 border-gray-500 text-white shadow-md'
                              : 'bg-white dark:bg-gray-700 border-light-border dark:border-gray-600 text-text-primary dark:text-white hover:border-primary-300 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-gray-600'
                          }`}
                        >
                          {t.result.questionnaire.no}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={handleSubmitQuestionnaire}
                  className="w-full mt-6 px-6 py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={Object.values(questionnaireAnswers).filter(ans => ans !== null).length < 5}
                >
                  {t.result.questionnaire.submit}
                </button>
                
                {/* Indicateur de progression */}
                <div className="mt-4 text-center text-sm text-text-secondary dark:text-gray-400">
                  {Object.values(questionnaireAnswers).filter(ans => ans !== null).length} / 5 {t.result.questionnaire.answered || 'questions répondues'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
