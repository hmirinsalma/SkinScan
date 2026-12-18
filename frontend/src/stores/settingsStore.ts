import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { translations, type Language } from '../i18n/translations';

interface SettingsStore {
  language: Language;
  theme: 'light' | 'dark';
  setLanguage: (lang: Language) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  t: typeof translations.fr;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      language: 'fr',
      theme: 'light',
      t: translations.fr,
      
      setLanguage: (lang: Language) => {
        set({ language: lang, t: translations[lang] });
      },
      
      setTheme: (theme: 'light' | 'dark') => {
        set({ theme });
        // Appliquer le thème au document
        if (typeof document !== 'undefined') {
          if (theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      },
      
      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        get().setTheme(newTheme);
      },
    }),
    {
      name: 'skinscan-settings',
      onRehydrateStorage: () => (state) => {
        // Appliquer le thème au chargement
        if (state && typeof document !== 'undefined') {
          if (state.theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          // Mettre à jour les traductions
          state.t = translations[state.language];
        }
      },
    }
  )
);
