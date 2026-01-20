import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { 
  FaUsers, 
  FaClock, 
  FaCalendarAlt, 
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaCog,
  FaUser
} from 'react-icons/fa';

const AppLayout = ({ children, activeTabOverride = null }) => {
  const { user, logout } = useAuth();
  const { timeFormat, timezoneDisplay, loading: settingsLoading } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Determine active tab from URL
  const getActiveTabFromPath = () => {
    if (activeTabOverride) return activeTabOverride;
    const path = location.pathname;
    if (path.startsWith('/shift/')) return 'shifts';
    if (path.startsWith('/employee/')) return 'employees';
    if (path === '/rota') return 'rota';
    if (path === '/employees') return 'employees';
    if (path === '/shifts') return 'shifts';
    if (path === '/settings') return null; // No tab selected for settings
    if (path === '/profile') return null; // No tab selected for profile
    if (path === '/dashboard') return 'rota';
    return 'rota';
  };

  const [activeTab, setActiveTab] = useState(getActiveTabFromPath());

  // Update active tab when route changes
  useEffect(() => {
    const tab = getActiveTabFromPath();
    setActiveTab(tab);
  }, [location.pathname, activeTabOverride]);

  const handleLogout = async () => {
    await logout();
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    // Navigate to the appropriate route
    if (tab === 'rota') {
      navigate('/rota');
    } else if (tab === 'employees') {
      navigate('/employees');
    } else if (tab === 'shifts') {
      navigate('/shifts');
    } else if (tab === 'settings') {
      navigate('/settings');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 shadow-lg sticky top-0 z-50">
        {/* Abstract Shapes */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600 rounded-full opacity-10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-slate-700 rounded-full opacity-10 blur-3xl"></div>
        <div className="absolute top-1/3 right-1/3 w-48 h-48 bg-blue-700 rounded-full opacity-5 blur-3xl"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-2 sm:py-3 lg:py-4">
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 active:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-shrink-0"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <FaTimes className="h-5 w-5 sm:h-6 sm:w-6" />
                ) : (
                  <FaBars className="h-5 w-5 sm:h-6 sm:w-6" />
                )}
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-left min-w-0 flex-1 sm:flex-initial transition-opacity active:opacity-70"
              >
                <h1 className="text-base sm:text-xl lg:text-2xl xl:text-3xl font-bold text-white cursor-pointer">
                  <span className="hidden sm:inline">Rota Management System</span>
                  <span className="sm:hidden truncate block">Rota System</span>
                </h1>
              </button>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 lg:gap-3 flex-shrink-0">
              {!settingsLoading && timezoneDisplay && (
                <div className="hidden md:flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-md h-7">
                    <FaClock className="h-3.5 w-3.5 text-white/80 flex-shrink-0" />
                    <span className="text-xs font-medium text-white leading-none">{timezoneDisplay}</span>
                  </div>
                  {timeFormat && (
                    <div className="flex items-center px-2.5 py-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-md h-7">
                      <span className="text-xs font-medium text-white leading-none">
                        {timeFormat === '12' ? '12-Hour' : '24-Hour'} Format
                      </span>
                    </div>
                  )}
                </div>
              )}
              <button
                onClick={() => navigate('/profile')}
                className="hidden sm:flex items-center gap-2 px-2 lg:px-3 py-1.5 rounded-md text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 active:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                title="Profile"
              >
                <FaUser className="h-4 w-4" />
                <span className="hidden lg:inline truncate max-w-[120px]">{user?.name}</span>
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="sm:hidden p-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 active:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors flex-shrink-0"
                aria-label="Profile"
                title="Profile"
              >
                <FaUser className="h-5 w-5" />
              </button>
              <button
                onClick={() => navigate('/settings')}
                className="p-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 active:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors flex-shrink-0"
                aria-label="Settings"
                title="Settings"
              >
                <FaCog className="h-5 w-5" />
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-medium flex items-center gap-1 sm:gap-2 flex-shrink-0 shadow-md hover:shadow-lg"
              >
                <FaSignOutAlt className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Mobile Menu */}
          <div className={`lg:hidden ${mobileMenuOpen ? 'block' : 'hidden'} border-t border-gray-200`}>
            <div className="flex flex-col">
              <button
                onClick={() => {
                  handleTabChange('rota');
                  setMobileMenuOpen(false);
                }}
                className={`py-3 px-4 text-left font-medium text-sm border-l-4 flex items-center gap-2 ${
                  activeTab === 'rota'
                    ? 'border-blue-600 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FaCalendarAlt className="h-4 w-4" />
                <span>Rota</span>
              </button>
              <button
                onClick={() => {
                  handleTabChange('employees');
                  setMobileMenuOpen(false);
                }}
                className={`py-3 px-4 text-left font-medium text-sm border-l-4 flex items-center gap-2 ${
                  activeTab === 'employees'
                    ? 'border-blue-600 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FaUsers className="h-4 w-4" />
                <span>Employees</span>
              </button>
              <button
                onClick={() => {
                  handleTabChange('shifts');
                  setMobileMenuOpen(false);
                }}
                className={`py-3 px-4 text-left font-medium text-sm border-l-4 flex items-center gap-2 ${
                  activeTab === 'shifts'
                    ? 'border-blue-600 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FaClock className="h-4 w-4" />
                <span>Shifts</span>
              </button>
            </div>
          </div>
          {/* Desktop Menu */}
          <div className="hidden lg:flex space-x-8">
            <button
              onClick={() => handleTabChange('rota')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === 'rota'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaCalendarAlt className="h-4 w-4" />
              <span>Rota</span>
            </button>
            <button
              onClick={() => handleTabChange('employees')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === 'employees'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaUsers className="h-4 w-4" />
              <span>Employees</span>
            </button>
            <button
              onClick={() => handleTabChange('shifts')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === 'shifts'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaClock className="h-4 w-4" />
              <span>Shifts</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto pt-0 pb-4 sm:py-6 px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-200px)]">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
