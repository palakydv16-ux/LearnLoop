import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  BookOpen,
  Flame,
  HelpCircle,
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
  { to: '/app/quizzes', label: 'Quizzes', icon: HelpCircle },
  { to: '/app/goals', label: 'Learning Goals', icon: Target },
  { to: '/app/progress', label: 'Progress', icon: TrendingUp },
  { to: '/app/achievements', label: 'Achievements', icon: Award },
  { to: '/app/loop-ai', label: 'Loop AI', icon: Sparkles, highlight: true },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export function AppLayout() {
  const { user, logout } = useAuth();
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
    navigate(`/app/quizzes?search=${encodeURIComponent(q)}`);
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
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/app/dashboard')}
          className="text-left focus:outline-none"
        >
          <Logo size={36} dark showTagline />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#D6BFFF] hover:bg-white/10"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon, highlight }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white text-[#24143D] shadow-md font-semibold'
                  : highlight
                  ? 'text-[#D6BFFF] hover:bg-[#6941A5]/45 bg-[#6941A5]/20 border border-[#D6BFFF]/20'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    isActive ? 'text-[#6941A5]' : highlight ? 'text-[#D6BFFF]' : 'text-white/70 group-hover:text-white'
                  }`}
                />
                <span className="flex-1">{label}</span>
                {label === 'Achievements' && unclaimedCount > 0 && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      isActive ? 'bg-[#6941A5] text-white' : 'bg-[#D6BFFF] text-[#24143D]'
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

      {/* Sidebar streak card */}
      <div className="p-3.5 m-3 rounded-2xl bg-white/10 border border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#6941A5] flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-[#FDE68A]" />
          </div>
          <div className="leading-tight">
            <p className="text-xs text-[#D6BFFF] font-medium">Current Streak</p>
            <p className="text-sm font-bold text-white">
              {user?.currentStreak || 0} {user?.currentStreak === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>
      </div>

      <div className="px-3 pb-5">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/75 hover:text-white hover:bg-white/10 transition"
        >
          <LogOut className="w-4.5 h-4.5" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8FD] flex">
      {/* Desktop Deep Purple Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 ll-sidebar-gradient z-30 shadow-xl">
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
              className="fixed inset-0 bg-[#24143D]/50 backdrop-blur-xs z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed inset-y-0 left-0 w-68 ll-sidebar-gradient z-50 shadow-2xl lg:hidden"
            >
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-[#EAE1F7] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#24143D] hover:bg-[#F5F1FA]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative w-full hidden sm:block">
              <Search className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quizzes or topics..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F5F1FA] text-sm text-[#24143D] placeholder:text-[#8C7CA6] border border-transparent focus:border-[#6941A5] focus:bg-white outline-none transition"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak pill */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F1FA] border border-[#E2D4F6] text-xs font-semibold text-[#382451]">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>{user?.currentStreak || 0}d streak</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-xl hover:bg-[#F5F1FA] text-[#382451] transition"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unclaimedCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#6941A5] ring-2 ring-white" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#EAE1F7] shadow-xl p-4 z-30"
                  >
                    <p className="text-sm font-bold text-[#24143D] mb-2">Notifications</p>
                    {unclaimedCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => navigate('/app/achievements')}
                        className="w-full text-left p-3 rounded-xl bg-[#F5F1FA] hover:bg-[#EAE0FA] transition"
                      >
                        <p className="text-xs font-semibold text-[#24143D]">
                          {unclaimedCount} badge{unclaimedCount > 1 ? 's' : ''} ready to claim!
                        </p>
                        <p className="text-xs text-[#6941A5] mt-0.5">
                          Visit Achievements to reveal and claim.
                        </p>
                      </button>
                    ) : (
                      <p className="text-xs text-[#73638D] py-3">
                        You’re all caught up! Complete a topic or quiz to keep your streak going.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full hover:bg-[#F5F1FA] border border-transparent hover:border-[#EAE1F7] transition"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={user?.name}
                    className="w-8 h-8 rounded-full object-cover border border-[#D6BFFF]"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6941A5] to-[#24143D] text-white text-xs font-bold flex items-center justify-center">
                    {initials}
                  </div>
                )}
                <span className="hidden sm:block text-sm font-semibold text-[#24143D] max-w-[120px] truncate">
                  {user?.name}
                </span>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#EAE1F7] shadow-xl p-2 z-30"
                  >
                    <div className="px-3 py-2 border-b border-[#F1EBF9] mb-1">
                      <p className="text-sm font-bold text-[#24143D] truncate">{user?.name}</p>
                      <p className="text-xs text-[#73638D] truncate">{user?.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/app/profile')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#382451] hover:bg-[#F5F1FA] rounded-xl transition"
                    >
                      <User className="w-4 h-4 text-[#6941A5]" /> My Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/app/settings')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#382451] hover:bg-[#F5F1FA] rounded-xl transition"
                    >
                      <Settings className="w-4 h-4 text-[#6941A5]" /> Settings
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-xl transition mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Floating Loop AI Assistant Widget (hidden inside dedicated Loop AI page) */}
      {!isLoopAIPage && <FloatingLoopWidget />}
    </div>
  );
}
