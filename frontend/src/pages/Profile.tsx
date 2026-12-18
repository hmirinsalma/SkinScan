import { useState, useRef } from 'react';
import { Camera, User, Mail, Calendar, Save } from 'lucide-react';
import Header from '../components/Header';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';
import api from '../api/axios';

export default function Profile() {
  const { user, loadUser } = useAuthStore();
  const { t, language } = useSettingsStore();
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log('📸 Fichier sélectionné:', file.name, file.size);

    // Vérifier la taille
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: t.profile.photoTooLarge });
      return;
    }

    // Vérifier le type
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: t.profile.photoInvalidType });
      return;
    }

    // Preview locale immédiate
    const reader = new FileReader();
    reader.onloadend = () => {
      console.log('✅ Preview créé');
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload vers le serveur
    setIsUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      console.log('📤 Envoi vers /user/avatar...');
      const response = await api.post('/user/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Réponse serveur:', response.data);

      setMessage({ type: 'success', text: t.profile.photoSuccess });
      
      // Attendre un peu avant de recharger
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Recharger l'utilisateur pour mettre à jour l'avatar partout
      console.log('🔄 Rechargement utilisateur...');
      await loadUser();
      
      console.log('✅ Utilisateur rechargé, user.avatarUrl:', user?.avatarUrl);
      
      // Effacer le preview après succès pour afficher l'avatar du serveur
      setTimeout(() => {
        setAvatarPreview(null);
      }, 1000);
    } catch (err: any) {
      console.error('❌ Erreur upload avatar:', err);
      console.error('Response:', err.response?.data);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || t.profile.photoError,
      });
      setAvatarPreview(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      await api.put('/user/profile', {
        firstName,
        lastName,
      });

      setMessage({ type: 'success', text: t.profile.success });
      await loadUser();
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || t.profile.error,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getAvatarUrl = () => {
    if (avatarPreview) return avatarPreview;
    if (user?.avatarUrl) {
      // Ajouter timestamp pour éviter le cache du navigateur
      const timestamp = new Date().getTime();
      return `http://localhost:5114/${user.avatarUrl}?t=${timestamp}`;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-gray-900">
      <Header />

      <div className="pt-24 pb-12 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-text-primary dark:text-white mb-2">{t.profile.title}</h1>
            <p className="text-text-secondary dark:text-gray-300">
              {t.profile.subtitle}
            </p>
          </div>

          {/* Message */}
          {message && (
            <div
              className={`mb-6 p-4 rounded-xl ${
                message.type === 'success'
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
                  : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
              }`}
            >
              {message.text}
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Avatar Section */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8">
                <h2 className="text-lg font-semibold text-text-primary dark:text-white mb-6">
                  {t.profile.photo}
                </h2>

                <div className="flex flex-col items-center">
                  {/* Avatar */}
                  <div className="relative group">
                    <div className="w-40 h-40 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 border-4 border-light-border dark:border-gray-600 shadow-lg">
                      {getAvatarUrl() ? (
                        <img
                          src={getAvatarUrl()!}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <User className="w-20 h-20 text-text-muted dark:text-gray-500" />
                        </div>
                      )}
                    </div>

                    {/* Upload Button Overlay */}
                    <button
                      onClick={handleAvatarClick}
                      disabled={isUploading}
                      className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {isUploading ? (
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                      ) : (
                        <Camera className="w-8 h-8 text-white" />
                      )}
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </div>

                  <button
                    onClick={handleAvatarClick}
                    disabled={isUploading}
                    className="mt-6 px-6 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-light-border dark:border-gray-600 text-text-primary dark:text-white font-medium rounded-full transition-all disabled:opacity-50"
                  >
                    {isUploading ? t.profile.uploading : t.profile.changePhoto}
                  </button>

                  <p className="mt-4 text-sm text-text-muted dark:text-gray-500 text-center">
                    {t.profile.photoFormat}
                    <br />
                    {t.profile.photoSize}
                  </p>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 rounded-2xl p-8">
                <h2 className="text-lg font-semibold text-text-primary dark:text-white mb-6">
                  {t.profile.info}
                </h2>

                <div className="space-y-6">
                  {/* Email (Read-only) */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary dark:text-gray-400 mb-2">
                      {t.profile.email}
                    </label>
                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-light-border dark:border-gray-700 rounded-xl">
                      <Mail className="w-5 h-5 text-text-muted dark:text-gray-500" />
                      <span className="text-text-primary dark:text-white">{user?.email}</span>
                    </div>
                    <p className="mt-2 text-sm text-text-muted dark:text-gray-500">
                      {t.profile.emailNote}
                    </p>
                  </div>

                  {/* First Name */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary dark:text-gray-400 mb-2">
                      {t.profile.firstName}
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-light-border dark:border-gray-700 rounded-xl text-text-primary dark:text-white placeholder-text-muted dark:placeholder-gray-500 focus:border-primary-500 dark:focus:border-primary-400 focus:outline-none transition-colors"
                      placeholder={t.profile.firstNamePlaceholder}
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary dark:text-gray-400 mb-2">
                      {t.profile.lastName}
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-light-border dark:border-gray-700 rounded-xl text-text-primary dark:text-white placeholder-text-muted dark:placeholder-gray-500 focus:border-primary-500 dark:focus:border-primary-400 focus:outline-none transition-colors"
                      placeholder={t.profile.lastNamePlaceholder}
                    />
                  </div>

                  {/* Created At */}
                  <div>
                    <label className="block text-sm font-medium text-text-secondary dark:text-gray-400 mb-2">
                      {t.profile.memberSince}
                    </label>
                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-light-border dark:border-gray-700 rounded-xl">
                      <Calendar className="w-5 h-5 text-text-muted dark:text-gray-500" />
                      <span className="text-text-primary dark:text-white">
                        {user?.createdAt
                          ? new Date(user.createdAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Save Button */}
                  <button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="w-full px-6 py-3 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>{t.profile.saving}</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>{t.profile.save}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
