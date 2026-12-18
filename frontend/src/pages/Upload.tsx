import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore } from '../stores/analysisStore';
import { useSettingsStore } from '../stores/settingsStore';
import Header from '../components/Header';
import { Upload as UploadIcon, Image as ImageIcon, AlertCircle, CheckCircle, FileText, Zap, Shield } from 'lucide-react';

export default function Upload() {
  const navigate = useNavigate();
  const { uploadImage, isUploading, error } = useAnalysisStore();
  const { t } = useSettingsStore();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Vérifier le type
      if (!file.type.startsWith('image/')) {
        alert(t.upload.dropzone.format);
        return;
      }
      
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(t.upload.dropzone.format);
        return;
      }

      setSelectedFile(file);
      
      // Créer preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    // Avertissement si le nom du fichier ne semble pas être une lésion
    const fileName = selectedFile.name.toLowerCase();
    const suspiciousKeywords = ['logo', 'ticket', 'document', 'text', 'card', 'screenshot'];
    const isSuspicious = suspiciousKeywords.some(keyword => fileName.includes(keyword));
    
    if (isSuspicious) {
      const confirmed = window.confirm(
        '⚠️ ATTENTION !\n\n' +
        'Le nom de votre fichier suggère que ce n\'est PAS une photo de lésion cutanée.\n\n' +
        'SkinScan est conçu UNIQUEMENT pour analyser des lésions cutanées (grains de beauté, taches, etc.).\n\n' +
        'Uploader autre chose donnera des résultats incorrects et dangereux.\n\n' +
        'Êtes-vous sûr que c\'est une VRAIE photo de lésion cutanée ?'
      );
      
      if (!confirmed) {
        return;
      }
    }

    try {
      const analysis = await uploadImage(selectedFile);
      navigate(`/analysis/${analysis.id}`);
    } catch (error) {
      // L'erreur est gérée par le store
    }
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-gray-900">
      <Header />

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-50 via-light-bg to-light-bg dark:from-gray-800 dark:via-gray-900 dark:to-gray-900 border-b border-light-border dark:border-gray-700 pt-24 pb-12">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary dark:text-white mb-4 animate-fade-in">
            {t.upload.title}
          </h1>
          <p className="text-xl text-text-secondary dark:text-gray-300 max-w-2xl mx-auto animate-fade-in animation-delay-200">
            {t.upload.subtitle}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Upload Area - 2 columns */}
          <div className="lg:col-span-2">
            {/* Erreur */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-2xl flex items-start animate-fade-in">
                <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Upload Card */}
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-light-border dark:border-gray-700 p-8 animate-fade-in">
              {!preview ? (
                <label className="block cursor-pointer">
                  <div className="border-3 border-dashed border-light-border dark:border-gray-700 rounded-2xl p-16 text-center hover:border-primary-300 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-gray-700 transition-all group">
                    <div className="w-20 h-20 bg-primary-50 dark:bg-gray-700 group-hover:bg-primary-100 dark:group-hover:bg-gray-600 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-all group-hover:scale-110">
                      <UploadIcon className="w-10 h-10 text-primary-500 dark:text-primary-400" />
                    </div>
                    <p className="text-xl font-semibold text-text-primary dark:text-white mb-2">
                      {t.upload.dropzone.title}
                    </p>
                    <p className="text-sm text-text-secondary dark:text-gray-300">
                      {t.upload.dropzone.subtitle}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-light-bg dark:bg-gray-900 rounded-full">
                      <ImageIcon className="w-4 h-4 text-text-muted dark:text-gray-500" />
                      <span className="text-sm text-text-muted dark:text-gray-500">{t.upload.dropzone.format}</span>
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div>
                  {/* Preview */}
                  <div className="mb-6">
                    <div className="relative rounded-2xl overflow-hidden border-2 border-light-border shadow-lg">
                      <img
                        src={preview}
                        alt="Preview"
                        className="w-full h-auto"
                        style={{ maxHeight: '500px', objectFit: 'contain' }}
                      />
                      <div className="absolute top-4 right-4">
                        <span className="px-4 py-2 bg-primary-500/90 backdrop-blur-sm text-white text-sm font-medium rounded-full shadow-lg">
                          {t.upload.dropzone.selected}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* File Info */}
                  <div className="bg-light-bg dark:bg-gray-900 p-6 rounded-2xl mb-6 border border-light-border dark:border-gray-700">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-primary-50 dark:bg-gray-700 rounded-xl flex items-center justify-center flex-shrink-0">
                        <ImageIcon className="w-6 h-6 text-primary-500 dark:text-primary-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary dark:text-white mb-1 truncate">
                          {selectedFile?.name}
                        </p>
                        <p className="text-sm text-text-secondary dark:text-gray-400">
                          {((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        <CheckCircle className="w-6 h-6 text-accent-green dark:text-green-400" />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setPreview(null);
                      }}
                      className="flex-1 px-6 py-4 border-2 border-light-border dark:border-gray-700 text-text-primary dark:text-white font-semibold rounded-xl hover:bg-light-bg dark:hover:bg-gray-700 transition-all"
                    >
                      {t.upload.fileInfo.change}
                    </button>
                    <button
                      type="submit"
                      disabled={isUploading}
                      className="flex-1 px-6 py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                    >
                      {isUploading ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          {t.upload.fileInfo.analyzing}
                        </span>
                      ) : (
                        t.upload.fileInfo.analyze
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-6">
            {/* How it works */}
            <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-3xl p-6 shadow-sm animate-fade-in animation-delay-200">
              <h3 className="text-lg font-bold text-text-primary dark:text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary-500 dark:text-primary-400" />
                {t.upload.howItWorks.title}
              </h3>
              <ol className="space-y-4">
                <li className="flex gap-3">
                  <div className="flex-shrink-0 w-7 h-7 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    1
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-primary dark:text-white">{t.upload.howItWorks.step1}</p>
                    <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">{t.upload.howItWorks.step1Sub}</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="flex-shrink-0 w-7 h-7 bg-primary-500 dark:bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    2
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-primary dark:text-white">{t.upload.howItWorks.step2}</p>
                    <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">{t.upload.howItWorks.step2Sub}</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="flex-shrink-0 w-7 h-7 bg-primary-500 dark:bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    3
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-primary dark:text-white">{t.upload.howItWorks.step3}</p>
                    <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">{t.upload.howItWorks.step3Sub}</p>
                  </div>
                </li>
              </ol>
            </div>

            {/* Important Info */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-3xl p-6 animate-fade-in animation-delay-400">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {t.upload.tips.title}
              </h3>
              <ul className="space-y-3 text-sm text-blue-800 dark:text-blue-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>{t.upload.tips.tip1}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>{t.upload.tips.tip2}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>{t.upload.tips.tip3}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>{t.upload.tips.tip4}</span>
                </li>
              </ul>
            </div>

            {/* AVERTISSEMENT CRITIQUE */}
            <div className="bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-900/30 dark:to-red-900/20 border-2 border-red-500 dark:border-red-700 rounded-3xl p-6 animate-fade-in animation-delay-500 shadow-lg">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-red-900 dark:text-red-200 uppercase">
                    ⚠️ ATTENTION CRITIQUE
                  </h3>
                  <p className="text-sm text-red-800 dark:text-red-300 mt-1">
                    Uploadez UNIQUEMENT des photos de lésions cutanées
                  </p>
                </div>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-white/60 dark:bg-black/20 rounded-lg border-l-4 border-red-500">
                  <p className="font-bold text-red-900 dark:text-red-200 mb-1">❌ NE PAS UPLOADER :</p>
                  <ul className="text-red-800 dark:text-red-300 space-y-1 text-xs ml-4">
                    <li>• Photos de documents (tickets, cartes, factures)</li>
                    <li>• Logos ou images publicitaires</li>
                    <li>• Screenshots d'écran</li>
                    <li>• Photos d'objets quelconques</li>
                  </ul>
                </div>
                
                <div className="p-3 bg-green-100/60 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500">
                  <p className="font-bold text-green-900 dark:text-green-200 mb-1">✅ UPLOADER UNIQUEMENT :</p>
                  <ul className="text-green-800 dark:text-green-300 space-y-1 text-xs ml-4">
                    <li>• Photos de grains de beauté (naevus)</li>
                    <li>• Taches suspectes sur la peau</li>
                    <li>• Lésions cutanées réelles</li>
                    <li>• Zones de peau à analyser</li>
                  </ul>
                </div>
                
                <p className="text-xs text-red-900 dark:text-red-200 font-semibold mt-3 p-2 bg-red-200 dark:bg-red-900/40 rounded">
                  🚨 Uploader une image incorrecte donnera un diagnostic FAUX et DANGEREUX !
                </p>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-3xl p-6 animate-fade-in animation-delay-600">
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300 mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                {t.upload.disclaimer.title}
              </h3>
              <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                {t.upload.disclaimer.text}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
