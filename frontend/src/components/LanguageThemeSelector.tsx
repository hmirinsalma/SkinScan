import { Globe, Moon, Sun } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';
import { useState, useRef, useEffect } from 'react';

export default function LanguageThemeSelector() {
  const { language, theme, setLanguage, toggleTheme } = useSettingsStore();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fermer le menu si on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowLangMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex items-center gap-3">
      {/* Language Selector */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setShowLangMenu(!showLangMenu)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary-50 dark:hover:bg-gray-700 transition-colors"
          title="Changer la langue"
        >
          <Globe className="w-4 h-4 text-text-secondary dark:text-gray-300" />
          <span className="text-sm font-medium text-text-primary dark:text-white uppercase">
            {language}
          </span>
        </button>

        {/* Dropdown Menu */}
        {showLangMenu && (
          <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-light-border dark:border-gray-700 overflow-hidden z-50 animate-fade-in">
            <button
              onClick={() => {
                setLanguage('fr');
                setShowLangMenu(false);
              }}
              className={`w-full px-4 py-3 text-left text-sm hover:bg-primary-50 dark:hover:bg-gray-700 transition-colors ${
                language === 'fr'
                  ? 'bg-primary-50 dark:bg-gray-700 text-primary-500 dark:text-primary-300 font-semibold'
                  : 'text-text-primary dark:text-gray-200'
              }`}
            >
              🇫🇷 Français
            </button>
            <button
              onClick={() => {
                setLanguage('en');
                setShowLangMenu(false);
              }}
              className={`w-full px-4 py-3 text-left text-sm hover:bg-primary-50 dark:hover:bg-gray-700 transition-colors ${
                language === 'en'
                  ? 'bg-primary-50 dark:bg-gray-700 text-primary-500 dark:text-primary-300 font-semibold'
                  : 'text-text-primary dark:text-gray-200'
              }`}
            >
              🇬🇧 English
            </button>
          </div>
        )}
      </div>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="p-2 rounded-lg hover:bg-primary-50 dark:hover:bg-gray-700 transition-colors"
        title={theme === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair'}
      >
        {theme === 'light' ? (
          <Moon className="w-5 h-5 text-text-secondary dark:text-gray-300" />
        ) : (
          <Sun className="w-5 h-5 text-yellow-400" />
        )}
      </button>
    </div>
  );
}
