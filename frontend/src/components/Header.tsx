import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Activity, LogOut, User } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useSettingsStore } from '../stores/settingsStore';
import LanguageThemeSelector from './LanguageThemeSelector';

export default function Header() {
  const { user, token, logout } = useAuthStore();
  const { t } = useSettingsStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;
  const isAuthenticated = !!token && !!user;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-light-bg/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-light-border dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary-500 dark:bg-primary-400 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-semibold text-text-primary dark:text-white">SkinScan</span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-8">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className={`text-sm font-medium transition-colors ${
                    isActive('/dashboard')
                      ? 'text-text-primary dark:text-white'
                      : 'text-text-secondary dark:text-gray-300 hover:text-text-primary dark:hover:text-white'
                  }`}
                >
                  {t.header.dashboard}
                </Link>
                <Link
                  to="/upload"
                  className={`text-sm font-medium transition-colors ${
                    isActive('/upload')
                      ? 'text-text-primary dark:text-white'
                      : 'text-text-secondary dark:text-gray-300 hover:text-text-primary dark:hover:text-white'
                  }`}
                >
                  {t.header.newAnalysis}
                </Link>
                <Link
                  to="/history"
                  className={`text-sm font-medium transition-colors ${
                    isActive('/history')
                      ? 'text-text-primary dark:text-white'
                      : 'text-text-secondary dark:text-gray-300 hover:text-text-primary dark:hover:text-white'
                  }`}
                >
                  {t.header.history}
                </Link>
                <Link
                  to="/chat"
                  className={`text-sm font-medium transition-colors ${
                    isActive('/chat')
                      ? 'text-text-primary dark:text-white'
                      : 'text-text-secondary dark:text-gray-300 hover:text-text-primary dark:hover:text-white'
                  }`}
                >
                  {t.header.assistant}
                </Link>

                {/* User Menu */}
                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-light-border dark:border-gray-700">
                  <Link to="/profile" className="flex items-center gap-2 group">
                    {user?.avatarUrl ? (
                      <img
                        src={`http://localhost:5114/${user.avatarUrl}?t=${Date.now()}`}
                        alt={user.firstName || user.email}
                        className="w-8 h-8 rounded-full object-cover border-2 border-transparent group-hover:border-primary-300 dark:group-hover:border-primary-400 transition-colors"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-gray-700 flex items-center justify-center group-hover:bg-primary-200 dark:group-hover:bg-gray-600 transition-colors">
                        <User className="w-4 h-4 text-primary-500 dark:text-primary-300" />
                      </div>
                    )}
                    <span className="text-sm text-text-primary dark:text-white font-medium">
                      {user?.firstName || user?.email.split('@')[0]}
                    </span>
                  </Link>

                  <LanguageThemeSelector />

                  <button
                    onClick={handleLogout}
                    className="p-2 text-text-secondary dark:text-gray-300 hover:text-text-primary dark:hover:text-white hover:bg-primary-50 dark:hover:bg-gray-700 rounded-lg transition-all"
                    title={t.header.logout}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <LanguageThemeSelector />
                
                <Link
                  to="/login"
                  className="text-sm font-medium text-text-secondary dark:text-gray-300 hover:text-text-primary dark:hover:text-white transition-colors"
                >
                  {t.header.login}
                </Link>
                <Link
                  to="/register"
                  className="px-6 py-2.5 bg-primary-500 hover:bg-primary-400 text-white text-sm font-semibold rounded-full transition-all shadow-lg"
                >
                  {t.header.register}
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
