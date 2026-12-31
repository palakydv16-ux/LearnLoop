import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  BookOpen,
  ClipboardCheck,
  FileSearch,
  Flame,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { FloatingLoopWidget } from '../components/FloatingLoopWidget';
import { api, resolveAssetUrl } from '../services/api';

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/subjects', label: 'My Subjects', icon: BookOpen },
  { to: '/app/assessments', label: 'Assessments', icon: ClipboardCheck },
  { to: '/app/predictor', label: 'Exam Predictor', icon: FileSearch },
  { to: '/app/assessment-history', label: 'History', icon: History },
  { to: '/app/goals', label: 'Learning Goals', icon: Target },
  { to: '/app/progress', label: 'Progress', icon: TrendingUp },
  { to: '/app/achievements', label: 'Achievements', icon: Award },
  { to: '/app/loop-ai', label: 'Loop AI', icon: Sparkles, accent: true },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export function AppLayout() {
  const { user, logout, isPreviewMode, resetDemoMode, demoVersion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unclaimedCount, setUnclaimedCount] = useState(0);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    api
      .get('/achievements')
      .then(({ data }) => {
        if (active) setUnclaimedCount(data.data?.stats?.unclaimed || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out safely.');
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/app/assessments?search=${encodeURIComponent(q)}`);
    setSearchQuery('');
  };

  const initials = (user?.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const avatarSrc = resolveAssetUrl(user?.avatar);
  const isLoopAIPage = location.pathname.startsWith('/app/loop-ai');

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full text-white">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('/app/dashboard')}
          className="text-left focus:outline-none"
        >
          <Logo size={32} dark showTagline />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:bg-white/10"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
          Workspace
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, accent }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all ${
                isActive
                  ? 'bg-[#6941A5] text-white shadow-sm font-semibold'
                  : accent
                  ? 'text-[#D6BFFF] bg-[#6941A5]/20 hover:bg-[#6941A5]/35 border border-[#D6BFFF]/20'
                  : 'text-white/78 hover:text-white hover:bg-white/10'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : accent ? 'text-[#D6BFFF]' : 'text-white/65 group-hover:text-white'
                  }`}
                />
                <span className="flex-1">{label}</span>
                {label === 'Achievements' && unclaimedCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                      isActive ? 'bg-white text-[#24143D]' : 'bg-[#D6BFFF] text-[#24143D]'
                    }`}
                  >
                    {unclaimedCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Refined sidebar streak card */}
      <div className="mx-3 mb-3 p-3.5 rounded-xl bg-white/6 border border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#382451] flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 text-[#F3C969]" />
          </div>
          <div className="leading-tight">
            <p className="text-[11px] text-white/55 font-medium">Study Streak</p>
            <p className="text-sm font-semibold text-white">
              {user?.currentStreak || 0} {user?.currentStreak === 1 ? 'day' : 'days'} active
            </p>
          </div>
        </div>
      </div>

      <div className="px-3 pb-4 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-white/65 hover:text-white hover:bg-white/8 transition"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex">
      {/* Desktop Deep Dark Purple Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 ll-sidebar-surface z-30 shadow-xl">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#24143D]/45 backdrop-blur-xs z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -256 }}
              animate={{ x: 0 }}
              exit={{ x: -256 }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 left-0 w-64 ll-sidebar-surface z-50 shadow-2xl lg:hidden"
            >
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-60">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#EAE1F7] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#24143D] hover:bg-[#F5F1FA]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative w-full hidden sm:block">
              <Search className="w-4 h-4 text-[#8C7CA6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assessments, subjects, topics..."
                className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-[#F5F1FA] text-sm text-[#24143D] placeholder:text-[#8C7CA6] border border-[#EAE1F7] focus:border-[#6941A5] focus:bg-white outline-none transition"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F1FA] border border-[#EAE1F7] text-xs font-semibold text-[#382451]">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>{user?.currentStreak || 0}-day streak</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-lg hover:bg-[#F5F1FA] text-[#382451] transition"
                aria-label="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {unclaimedCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6941A5] ring-2 ring-white" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-[#EAE1F7] shadow-xl p-4 z-30"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5A467A] mb-2">
                      Notifications
                    </p>
                    {unclaimedCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => navigate('/app/achievements')}
                        className="w-full text-left p-3 rounded-lg bg-[#F5F1FA] hover:bg-[#D6BFFF] transition"
                      >
                        <p className="text-xs font-semibold text-[#24143D]">
                          {unclaimedCount} achievement{unclaimedCount > 1 ? 's' : ''} ready to claim
                        </p>
                        <p className="text-[11px] text-[#5A467A] mt-0.5">
                          Open Achievements to view and claim.
                        </p>
                      </button>
                    ) : (
                      <p className="text-xs text-[#5A467A] py-2">
                        You are up to date. Complete an assessment or topic to extend your streak.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-lg hover:bg-[#F5F1FA] border border-transparent hover:border-[#EAE1F7] transition"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={user?.name}
                    className="w-7.5 h-7.5 rounded-full object-cover border border-[#DFD4F0]"
                  />
                ) : (
                  <div className="w-7.5 h-7.5 rounded-full bg-[#24143D] text-white text-[11px] font-bold flex items-center justify-center">
                    {initials}
                  </div>
                )}
                <span className="hidden sm:block text-sm font-medium text-[#24143D] max-w-[130px] truncate">
                  {user?.name}
                </span>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-[#EAE1F7] shadow-xl p-1.5 z-30"
                  >
                    <div className="px-3 py-2 border-b border-[#EFE8FA] mb-1">
                      <p className="text-sm font-semibold text-[#24143D] truncate">{user?.name}</p>
                      <p className="text-xs text-[#5A467A] truncate">{user?.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/app/profile')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#24143D] hover:bg-[#F5F1FA] rounded-lg transition"
                    >
                      <User className="w-4 h-4 text-[#5A467A]" /> My Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/app/settings')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#24143D] hover:bg-[#F5F1FA] rounded-lg transition"
                    >
                      <Settings className="w-4 h-4 text-[#5A467A]" /> Settings
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Interactive Guest Demo Mode Banner */}
        {isPreviewMode && (
          <div className="bg-[#F5F1FA] border-b border-[#D6BFFF] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#24143D]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#6941A5] text-white font-bold text-[11px]">
                Guest Demo Mode
              </span>
              <span className="text-[#382451]">
                Interactive temporary session — changes stay in this browser and are isolated from registered accounts.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all Guest Demo changes back to default sample data?')) {
                    resetDemoMode();
                    toast.success('Guest demo reset to fresh sample data.');
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-[#D6BFFF] bg-white hover:bg-[#EFE8FA] font-semibold text-[#382451] transition"
              >
                Reset Demo
              </button>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="ll-btn-primary px-3.5 py-1.5 text-xs"
              >
                Create Your Account
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="px-2 py-1 font-semibold text-[#5A467A] hover:text-[#24143D] underline"
              >
                Exit Demo
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <motion.main
          key={`${location.pathname}-${demoVersion}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto"
        >
          <Outlet />
        </motion.main>
      </div>

      {!isLoopAIPage && <FloatingLoopWidget />}
    </div>
  );
}
