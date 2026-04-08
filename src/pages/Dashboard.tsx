import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UserPlus, Users, Layers, LayoutList,
  Activity, ArrowUpRight, BellRing, 
  TrendingUp, Wallet, GraduationCap, BookOpen,
  Loader2, X
} from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../api/client'; 

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showAllActions, setShowAllActions] = useState(false);
  
  // 1. FIXED STATE: Exactly matches the flat JSON from your backend
  const [stats, setStats] = useState({ 
    total_students: 0, 
    total_classes: 0, 
    total_sections: 0, 
    present_today: 0, 
    absent_today: 0, 
    late_today: 0 
  });
  const [recentUpdates, setRecentUpdates] = useState<any[]>([]);

  // 2. FIXED FETCH: Replicates your React Native Promise.all logic
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, updatesRes] = await Promise.all([
        api.get("/admin/dashboard-stats"),
        api.get("/admin/recent-updates").catch(() => ({ data: [] })) 
      ]);
      
      if (statsRes.data) setStats(statsRes.data);
      if (updatesRes.data) setRecentUpdates(updatesRes.data);

    } catch (e) {
      console.error("Dashboard data fetch error", e);
    } finally {
      setLoading(false);
    }
  };

  // 3. ATTENDANCE CALCULATION
  const totalMarked = Number(stats.present_today) + Number(stats.absent_today) + Number(stats.late_today);
  const attendancePercentage = totalMarked > 0 ? Math.round((Number(stats.present_today) / totalMarked) * 100) : 0;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const currentDate = format(new Date(), "EEEE, d MMM");

  // --- ACTIONS CONFIGURATION (Upgraded to beautiful gradients) ---
  const QUICK_ACTIONS = [
    { id: '1', title: 'Directory', subtitle: 'Students', icon: <GraduationCap size={24} className="text-white" />, color: 'bg-gradient-to-br from-violet-500 to-purple-600', hover: 'hover:shadow-purple-500/40', route: '/students' },
    { id: '2', title: 'Classes', subtitle: 'Structure', icon: <BookOpen size={24} className="text-white" />, color: 'bg-gradient-to-br from-emerald-400 to-teal-500', hover: 'hover:shadow-emerald-500/40', route: '/classes' },
    { id: '3', title: 'Fee Manager', subtitle: 'Collect Fees', icon: <Wallet size={24} className="text-white" />, color: 'bg-gradient-to-br from-teal-500 to-cyan-600', hover: 'hover:shadow-teal-500/40', route: '/fees' },
    { id: '4', title: 'Add Student', subtitle: 'Enroll new', icon: <UserPlus size={24} className="text-white" />, color: 'bg-gradient-to-br from-blue-500 to-blue-600', hover: 'hover:shadow-blue-500/40', route: '/add-student' },
    { id: '5', title: 'Invoice Gen', subtitle: 'Create Bills', icon: <Activity size={24} className="text-white" />, color: 'bg-gradient-to-br from-rose-400 to-red-500', hover: 'hover:shadow-red-500/40', route: '/invoice-generator' },
    { id: '6', title: 'Promote', subtitle: 'Next Class', icon: <ArrowUpRight size={24} className="text-white" />, color: 'bg-gradient-to-br from-amber-400 to-orange-500', hover: 'hover:shadow-orange-500/40', route: '/promote-students' },
    { id: '7', title: 'Invites', subtitle: 'Send to parents', icon: <BellRing size={24} className="text-white" />, color: 'bg-gradient-to-br from-pink-500 to-rose-500', hover: 'hover:shadow-pink-500/40', route: '/registration-invite' },
  ];

  const displayedActions = QUICK_ACTIONS.slice(0, 3);
  const hasMoreActions = QUICK_ACTIONS.length > 3;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <Loader2 className="animate-spin text-indigo-600 h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10 animate-in fade-in duration-500">
      
      {/* --- HEADER --- */}
      <div>
        <p className="text-slate-500 font-black uppercase tracking-widest text-[11px] mb-1">{currentDate}</p>
        <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-700 tracking-tight">
          {getGreeting()}
        </h1>
      </div>

      {/* --- HERO: ATTENDANCE OVERVIEW --- */}
      <button 
        onClick={() => navigate('/student-attendance-dashboard')}
        className="w-full text-left block bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 rounded-[32px] p-8 sm:p-10 shadow-2xl shadow-indigo-500/20 relative overflow-hidden group active:scale-[0.98] active:opacity-95 transition-all"
      >
        {/* Decorative background circles */}
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none transition-transform duration-700 group-hover:scale-110"></div>
        <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-black/10 rounded-full blur-2xl pointer-events-none transition-transform duration-700 group-hover:scale-110"></div>
        
        <div className="flex justify-between items-start relative z-10">
          <div>
            <p className="text-indigo-100 font-black text-[10px] uppercase tracking-widest mb-2 opacity-90">Today's Attendance</p>
            <div className="flex items-baseline space-x-2">
              <h2 className="text-5xl sm:text-6xl font-black text-white tracking-tight">{attendancePercentage}%</h2>
              <span className="text-indigo-200 font-bold text-lg">Present</span>
            </div>
          </div>
          <div className="bg-white/10 p-3 sm:p-4 rounded-2xl backdrop-blur-md border border-white/10 shadow-inner">
            <TrendingUp size={28} className="text-white" />
          </div>
        </div>

        {/* Progress Bar & Stats */}
        <div className="mt-10 relative z-10">
          <div className="h-4 bg-black/20 rounded-full overflow-hidden w-full p-0.5 border border-white/10 backdrop-blur-sm">
            <div 
              style={{ width: `${attendancePercentage}%` }} 
              className="h-full bg-gradient-to-r from-white/80 to-white rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(255,255,255,0.5)]"
            ></div>
          </div>
          <div className="flex justify-between mt-4">
             <div className="flex items-center space-x-2">
               <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
               <span className="text-white text-sm font-bold">{stats.present_today} Present</span>
             </div>
             <div className="flex items-center space-x-2">
               <div className="w-2 h-2 rounded-full bg-white/40"></div>
               <span className="text-indigo-200 text-sm font-bold">{stats.absent_today} Absent</span>
             </div>
          </div>
        </div>
      </button>

      {/* --- QUICK ACTIONS --- */}
      <div>
        <div className="flex justify-between items-end mb-5 px-1">
          <h3 className="text-xl font-black text-slate-800 tracking-tight">Quick Actions</h3>
          {hasMoreActions && (
            <button onClick={() => setShowAllActions(true)} className="text-indigo-600 font-black uppercase text-[10px] tracking-widest hover:text-indigo-800 transition-colors">
              See All
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {displayedActions.map((action) => (
            <QuickAction key={action.id} action={action} navigate={navigate} />
          ))}
          
          {hasMoreActions && (
            <button 
              onClick={() => setShowAllActions(true)}
              className="w-full h-40 rounded-[28px] p-5 flex flex-col justify-between items-start transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 border border-slate-200 shadow-sm hover:shadow-md"
            >
              <div className="bg-white p-3 rounded-2xl shadow-sm">
                <LayoutList size={24} className="text-slate-600" />
              </div>
              <div className="text-left w-full">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-0.5 block">Explore</span>
                <span className="text-slate-800 font-black text-lg block leading-tight">View All</span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* --- ACADEMIC OVERVIEW --- */}
      <div>
        <h3 className="text-xl font-black text-slate-800 mb-5 px-1 tracking-tight">Academic Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <ModernStatCard 
            title="Students" 
            value={stats.total_students} 
            icon={<Users size={24} className="text-blue-600" />}
            bg="bg-blue-100/50"
            border="border-blue-100"
          />
          <ModernStatCard 
            title="Classes" 
            value={stats.total_classes} 
            icon={<Layers size={24} className="text-purple-600" />}
            bg="bg-purple-100/50"
            border="border-purple-100"
          />
          <ModernStatCard 
            title="Sections" 
            value={stats.total_sections} 
            icon={<LayoutList size={24} className="text-orange-500" />}
            bg="bg-orange-100/50"
            border="border-orange-100"
          />
        </div>
      </div>

      {/* --- RECENT UPDATES --- */}
      <div>
        <h3 className="text-xl font-black text-slate-800 mb-5 px-1 tracking-tight">Recent Updates</h3>
        <div className="space-y-4">
          {recentUpdates.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center bg-white rounded-[32px] border border-slate-200 shadow-sm">
              <div className="bg-slate-50 p-5 rounded-full mb-4">
                <BellRing size={32} className="text-slate-300" />
              </div>
              <p className="text-slate-500 font-bold">No recent updates or announcements.</p>
            </div>
          ) : (
            recentUpdates.slice(0, 3).map((update: any, idx: number) => (
              <div key={idx} className="bg-white p-6 rounded-[28px] border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 flex items-start group">
                <div className="bg-indigo-50 group-hover:bg-indigo-100 transition-colors p-3.5 rounded-2xl mr-5 shrink-0">
                  <BellRing size={20} className="text-indigo-600" />
                </div>
                <div className="flex-1">
                  <h4 className="text-slate-900 font-black text-base tracking-tight">{update.title}</h4>
                  <p className="text-slate-500 font-medium text-sm mt-1.5 leading-relaxed">{update.content}</p>
                  <p className="text-slate-400 text-[10px] font-black mt-3 uppercase tracking-widest">
                    {format(new Date(update.created_at), 'dd MMM yyyy, hh:mm a')}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- ALL ACTIONS MODAL --- */}
      {showAllActions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-50 rounded-[32px] w-full max-w-4xl overflow-hidden shadow-2xl shadow-black/20 animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh] border border-white">
            
            <div className="p-6 md:p-8 bg-white border-b border-slate-100 flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Portal Directory</h3>
                <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">All Management Tools</p>
              </div>
              <button 
                onClick={() => setShowAllActions(false)} 
                className="p-3 bg-slate-100 hover:bg-slate-200 hover:rotate-90 rounded-full transition-all duration-300"
              >
                <X size={20} className="text-slate-700" />
              </button>
            </div>

            <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {QUICK_ACTIONS.map((action) => (
                  <QuickAction 
                    key={action.id}
                    action={action}
                    navigate={(route: string) => {
                      setShowAllActions(false);
                      navigate(route);
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// --- HELPER COMPONENTS ---

function ModernStatCard({ title, value, icon, bg, border }: any) {
  return (
    <div className={`p-6 rounded-[28px] border bg-white shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-40 ${border} group`}>
      <div className="flex justify-between items-start mb-3">
         <div className={`p-3.5 rounded-2xl transition-colors ${bg}`}>
            {icon}
         </div> 
      </div>
      <div>
        <span className="text-4xl font-black text-slate-900 block tracking-tight">{value}</span>
        <span className="text-slate-400 group-hover:text-slate-500 transition-colors text-[10px] font-black uppercase tracking-widest mt-1 block">{title}</span>
      </div>
    </div>
  );
}

function QuickAction({ action, navigate }: any) {
  return (
    <button 
      onClick={() => navigate(action.route)}
      className={`w-full h-40 rounded-[28px] p-5 flex flex-col justify-between items-start transition-all duration-300 hover:-translate-y-1 active:scale-95 border border-white/10 shadow-lg ${action.color} ${action.hover} group`}
    >
      <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md border border-white/20 group-hover:scale-110 transition-transform duration-300">
        {action.icon}
      </div>
      <div className="text-left w-full">
        <span className="text-white/80 text-[10px] font-black uppercase tracking-widest mb-0.5 block truncate">{action.subtitle}</span>
        <span className="text-white font-black text-lg block leading-tight tracking-tight">{action.title}</span>
      </div>
    </button>
  );
}