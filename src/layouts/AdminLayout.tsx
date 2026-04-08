import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Megaphone, 
  Briefcase,
  LogOut, 
  Menu, 
  GraduationCap,
  Sun,
  Moon,
  Bell,
  X,
  Loader2
} from 'lucide-react';
import { useAuthStore } from '../store/auth.store';

export default function AdminLayout() {
  const { user, isLoading, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Web Theme Toggle Logic
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    // Check initial document state for dark mode
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    setIsDark(!isDark);
  };

  // --- 1. LOADING STATE ---
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950">
        <Loader2 className="animate-spin text-blue-600 h-10 w-10" />
      </div>
    );
  }

  // --- 2. SECURITY GATE ---
  if (!user || (user.role !== 'ADMIN' && user.role !== 'SCHOOL_ADMIN')) {
    return <Navigate to="/" replace />; // Redirects to login
  }

  // --- 3. DYNAMIC USER INITIAL ---
  const userInitial = user?.email?.charAt(0).toUpperCase() || 'A';

  // Navigation map based on your Tabs
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Classes', path: '/classes', icon: BookOpen },
    { name: 'Staff', path: '/staff', icon: Briefcase },
    { name: 'Students', path: '/students', icon: Users },
    { name: 'Notices', path: '/announcements', icon: Megaphone },
  ];

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 overflow-hidden font-sans transition-colors duration-300">
      
      {/* --- MOBILE SIDEBAR OVERLAY --- */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden animate-in fade-in duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* --- SIDEBAR --- */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 transform transition-all duration-300 ease-in-out flex flex-col shadow-2xl lg:shadow-none lg:translate-x-0 lg:static lg:inset-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header / Logo */}
        <div className="h-24 flex items-center px-8 border-b border-slate-100 dark:border-zinc-800/50 shrink-0 justify-between lg:justify-start">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <GraduationCap size={28} className="text-white" />
            </div>
            <span className="ml-4 text-2xl font-black text-slate-900 dark:text-white tracking-tight">Avaio</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden p-2 bg-slate-100 dark:bg-zinc-800 rounded-full">
            <X size={18} className="text-slate-600 dark:text-zinc-400" />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 overflow-y-auto py-8 px-4 space-y-2 custom-scrollbar">
          <p className="px-4 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-500 mb-4">Main Menu</p>
          {navItems.map((item) => {
            const isActive = location.pathname.includes(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center px-4 py-4 rounded-2xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-blue-600 shadow-md shadow-blue-500/20' 
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50'
                }`}
              >
                <item.icon 
                  size={20} 
                  className={`mr-3 transition-colors ${isActive ? 'text-white' : 'text-slate-500 dark:text-zinc-400 group-hover:text-blue-600'}`} 
                />
                <span className={`font-bold ${isActive ? 'text-white' : 'text-slate-600 dark:text-zinc-300 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer / Logout */}
        <div className="p-6 border-t border-slate-100 dark:border-zinc-800/50">
          <button
            onClick={logout}
            className="flex w-full items-center px-4 py-4 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl font-bold transition-colors group"
          >
            <LogOut size={20} className="mr-3 group-hover:-translate-x-1 transition-transform" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT WRAPPER --- */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* --- TOP HEADER --- */}
        <header className="h-24 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-6 sm:px-10 z-30 shrink-0">
          
          {/* Mobile Menu Toggle & Title */}
          <div className="flex items-center">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2.5 -ml-2 mr-3 text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white hidden sm:block tracking-tight">
              {navItems.find(item => location.pathname.includes(item.path))?.name || 'Portal'}
            </h2>
          </div>

          {/* RIGHT HEADER ACTIONS (From your Native layout) */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            
            {/* 1. Theme Toggle */}
            {/* <button 
              onClick={toggleTheme}
              className="p-3 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/50 dark:border-zinc-800/50 hover:bg-slate-200 dark:hover:bg-zinc-800 transition-all active:scale-95"
            >
              {isDark ? (
                <Sun size={20} className="text-amber-400" strokeWidth={2.5} />
              ) : (
                <Moon size={20} className="text-blue-600" strokeWidth={2.5} />
              )}
            </button> */}

            {/* 2. Notification Bell */}
            <button 
              onClick={() => navigate('/announcements')}
              className="relative p-3 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/50 dark:border-zinc-800/50 hover:bg-slate-200 dark:hover:bg-zinc-800 transition-all active:scale-95"
            >
              <Bell size={20} className="text-slate-700 dark:text-zinc-300" strokeWidth={2.5} />
              <div className="absolute -right-1 -top-1 h-5 w-5 flex items-center justify-center rounded-full border-2 border-white dark:border-zinc-950 bg-red-500 shadow-sm">
                <span className="text-[9px] font-black text-white">2</span>
              </div>
            </button>

            {/* 3. User Profile Avatar */}
            <div className="h-8 w-[1px] bg-slate-200 dark:bg-zinc-800 mx-2 hidden sm:block"></div>

            <Link 
              to="/profile" 
              className="flex items-center space-x-3 group"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 transition-colors">
                  {user?.name || 'Administrator'}
                </p>
                <p className="text-[10px] font-black text-slate-500 dark:text-zinc-400 uppercase tracking-widest">
                  {user?.role?.replace('_', ' ') || 'MGMT'}
                </p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-blue-600 shadow-md shadow-blue-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                <span className="text-lg font-black text-white">{userInitial}</span>
              </div>
            </Link>

          </div>
        </header>

        {/* --- SCROLLABLE PAGE CONTENT --- */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50/50 dark:bg-zinc-950 p-4 sm:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto pb-20">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}