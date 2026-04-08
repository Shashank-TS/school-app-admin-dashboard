import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Phone, Mail, X, AlertCircle, Clock, Calendar, Loader2 } from 'lucide-react';
import { api } from '../api/client';

export default function AdminAttendanceDashboard() {
  const navigate = useNavigate();
  
  // Standard web check for dark mode
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const theme = useMemo(() => ({
    bg: isDark ? '#09090b' : '#f8fafc',
    card: isDark ? '#18181b' : '#ffffff',
    border: isDark ? '#27272a' : '#e2e8f0',
    text: isDark ? '#fafafa' : '#0f172a',
    subText: isDark ? '#a1a1aa' : '#64748b',
    primary: '#4f46e5',
    absent: '#ef4444',
    late: '#f59e0b',
    present: '#10b981'
  }), [isDark]);

  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [actionList, setActionList] = useState<any[]>([]);
  const [loadingActionList, setLoadingActionList] = useState(false);

  const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    fetchOverview();
  }, [dateStr]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/attendance/overview?date=${dateStr}`);
      setOverview(res.data);
    } catch (err) {
      console.log("Failed to load overview");
    } finally {
      setLoading(false);
    }
  };

  const handleClassPress = async (cls: any) => {
    setSelectedClass(cls);
    setLoadingActionList(true);
    try {
      const res = await api.get(`/attendance/action-list?class_id=${cls.class_id}&date=${dateStr}`);
      setActionList(res.data);
    } catch (err) {
      console.log("Failed to load action list");
    } finally {
      setLoadingActionList(false);
    }
  };

  const handleContact = (type: 'phone' | 'email', value: string) => {
    if (!value) return;
    const url = type === 'phone' ? `tel:${value}` : `mailto:${value}`;
    window.location.href = url; // Standard web navigation for protocols
  };

  if (loading && !overview) {
    return (
      <div className="flex-1 min-h-screen flex justify-center items-center" style={{ backgroundColor: theme.bg }}>
        <Loader2 size={40} className="animate-spin" color={theme.primary} />
      </div>
    );
  }

  // 🚀 FIX 1: Format Line Chart Data as PERCENTAGES out of 100
  const lineData = overview?.trend?.map((t: any) => {
      const p = Number(t.present) || 0;
      const a = Number(t.absent) || 0;
      const l = Number(t.late) || 0;
      
      const totalMarked = p + a + l;
      const percentage = totalMarked > 0 ? Math.round((p / totalMarked) * 100) : 0;

      return { 
          value: percentage, 
          label: t.day 
      };
  }) || [];
  
  const presentCount = Number(overview?.today?.present || 0);
  const absentCount = Number(overview?.today?.absent || 0);
  const lateCount = Number(overview?.today?.late || 0);
  
  // Recharts Data Mapping
  const pieData = [
    { name: 'Present', value: presentCount, color: theme.present },
    { name: 'Absent', value: absentCount, color: theme.absent },
    { name: 'Late', value: lateCount, color: theme.late },
  ];

  return (
    <div className="flex-1 min-h-screen overflow-y-auto custom-scrollbar" style={{ backgroundColor: theme.bg }}>
      
      <div className="px-6 sm:px-10 pt-10 sm:pt-14 pb-8 bg-indigo-600 rounded-b-[40px] shadow-lg z-10 relative">
         <div className="flex justify-between items-start mb-6 max-w-4xl mx-auto">
             <div>
                 <span className="block text-indigo-100 font-bold uppercase tracking-widest text-[10px] mb-1">School Pulse</span>
                 <span className="block text-white text-3xl font-black">{selectedDate.toDateString()}</span>
             </div>
             
             {/* Web Date Picker Overlaying the Button */}
             <div className="relative bg-white/20 p-3 rounded-full backdrop-blur-md hover:bg-white/30 transition-colors cursor-pointer shadow-sm">
                 <Calendar size={22} color="white" />
                 <input 
                    type="date"
                    value={dateStr}
                    max={new Date().toISOString().split('T')[0]} // Prevents future dates
                    onChange={(e) => {
                      if (e.target.value) setSelectedDate(new Date(e.target.value));
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                 />
             </div>
         </div>
         
         <div className="flex flex-col sm:flex-row items-center justify-between bg-indigo-500/30 p-6 rounded-3xl border border-indigo-400/30 max-w-4xl mx-auto">
            {/* Recharts Pie Chart Implementation */}
            <div className="relative w-[100px] h-[100px] shrink-0">
               <PieChart width={100} height={100}>
                 <Pie
                   data={pieData}
                   innerRadius={35}
                   outerRadius={50}
                   dataKey="value"
                   stroke="none"
                 >
                   {pieData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Pie>
               </PieChart>
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <span className="text-white font-black text-sm">
                   {Math.round((presentCount / (presentCount + absentCount + lateCount)) * 100) || 0}%
                 </span>
               </div>
            </div>

            <div className="flex-1 w-full sm:ml-8 mt-6 sm:mt-0">
               <div className="flex items-center mb-3">
                 <div className="w-3 h-3 rounded-full bg-emerald-500 mr-3 shrink-0" />
                 <span className="text-white font-bold flex-1">Present</span>
                 <span className="text-white font-black">{presentCount}</span>
               </div>
               <div className="flex items-center mb-3">
                 <div className="w-3 h-3 rounded-full bg-red-500 mr-3 shrink-0" />
                 <span className="text-white font-bold flex-1">Absent</span>
                 <span className="text-white font-black">{absentCount}</span>
               </div>
               <div className="flex items-center">
                 <div className="w-3 h-3 rounded-full bg-amber-500 mr-3 shrink-0" />
                 <span className="text-white font-bold flex-1">Late</span>
                 <span className="text-white font-black">{lateCount}</span>
               </div>
            </div>
         </div>
      </div>

      {loading && overview ? (
          <div className="flex justify-center mt-10">
            <Loader2 size={32} className="animate-spin" color={theme.primary} />
          </div>
      ) : (
        <div className="p-5 sm:p-8 pb-24 max-w-4xl mx-auto">
            
            <div style={{ backgroundColor: theme.card, borderColor: theme.border }} className="p-6 rounded-[32px] border mb-8 shadow-sm">
                <span style={{ color: theme.text }} className="block text-lg font-black mb-6">7-Day Consistency Trend</span>
                <div className="w-full h-[180px] -ml-4">
                    {/* Recharts Line Chart Implementation */}
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <XAxis 
                          dataKey="label" 
                          axisLine={{ stroke: theme.border }} 
                          tickLine={false} 
                          tick={{ fill: theme.subText, fontSize: 11 }} 
                          dy={10}
                        />
                        <YAxis 
                          domain={[0, 100]} 
                          tickFormatter={(val) => `${val}%`}
                          axisLine={{ stroke: theme.border }} 
                          tickLine={false} 
                          tick={{ fill: theme.subText, fontSize: 11 }}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: theme.card, borderColor: theme.border, borderRadius: '12px', color: theme.text }}
                          itemStyle={{ color: theme.present, fontWeight: 'bold' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke={theme.present} 
                          strokeWidth={4} 
                          dot={{ r: 4, fill: theme.card, stroke: theme.present, strokeWidth: 2 }} 
                          activeDot={{ r: 6, fill: theme.present }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <span style={{ color: theme.text }} className="block text-lg font-black mb-5 ml-2">Intervention Board</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {overview?.classes?.map((cls: any, i: number) => {
                  const isNotMarked = Number(cls.total_marked) === 0;
                  const hasIssues = Number(cls.absent) > 0 || Number(cls.late) > 0;
                  
                  return (
                      <button 
                          key={i} 
                          onClick={() => hasIssues && handleClassPress(cls)}
                          disabled={!hasIssues}
                          style={{ backgroundColor: theme.card, borderColor: theme.border }} 
                          className={`p-5 text-left rounded-[24px] border flex flex-col sm:flex-row sm:items-center justify-between transition-all ${isNotMarked ? 'opacity-60' : 'hover:shadow-md cursor-pointer'} ${!hasIssues && !isNotMarked ? 'cursor-default' : ''}`}
                      >
                          <div className="mb-3 sm:mb-0">
                              <span style={{ color: theme.text }} className="block font-black text-lg">{cls.name} - {cls.section}</span>
                              <span style={{ color: theme.subText }} className="block font-bold text-[10px] uppercase mt-1 tracking-widest">{cls.total_students} Enrolled</span>
                          </div>
                          
                          {isNotMarked ? (
                              <div className="bg-slate-100 dark:bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 inline-block w-max">
                                  <span className="text-slate-500 dark:text-slate-400 font-black text-xs">Not Marked</span>
                              </div>
                          ) : hasIssues ? (
                              <div className="flex items-center flex-wrap gap-2">
                                  {Number(cls.absent) > 0 && <div className="bg-red-100 dark:bg-red-900/30 px-3 py-1.5 rounded-lg border border-red-200"><span className="text-red-600 font-black text-xs">{cls.absent} Absent</span></div>}
                                  {Number(cls.late) > 0 && <div className="bg-amber-100 dark:bg-amber-900/30 px-3 py-1.5 rounded-lg border border-amber-200"><span className="text-amber-600 font-black text-xs">{cls.late} Late</span></div>}
                              </div>
                          ) : (
                              <div className="bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1.5 rounded-lg border border-emerald-200 inline-block w-max">
                                <span className="text-emerald-600 font-black text-xs">100% Present</span>
                              </div>
                          )}
                      </button>
                  )
              })}
            </div>
        </div>
      )}

      {/* MODAL: Web Overlay */}
      {!!selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center sm:items-end justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 p-4 sm:p-0">
            <div style={{ backgroundColor: theme.bg }} className="w-full max-w-3xl rounded-[32px] sm:rounded-t-[40px] sm:rounded-b-none h-[80vh] flex flex-col p-6 sm:p-10 shadow-2xl animate-in slide-in-from-bottom-8 duration-300 border border-white/10">
                
                <div className="flex justify-between items-center mb-8 shrink-0">
                    <div>
                        <h2 style={{ color: theme.text }} className="text-2xl sm:text-3xl font-black">{selectedClass?.name} - {selectedClass?.section}</h2>
                        <p style={{ color: theme.subText }} className="font-bold text-xs uppercase mt-1.5 tracking-widest">Defaulter Action List</p>
                    </div>
                    <button 
                      onClick={() => setSelectedClass(null)} 
                      style={{ backgroundColor: theme.card, borderColor: theme.border }} 
                      className="p-3 rounded-full border hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <X size={20} color={theme.text}/>
                    </button>
                </div>

                {loadingActionList ? (
                  <div className="flex-1 flex justify-center mt-10">
                    <Loader2 size={40} className="animate-spin" color={theme.primary} />
                  </div>
                ) : (
                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 mb-4">
                        {actionList.map((student, i) => {
                            // 🚀 FIX 3: Case-insensitive check for 'A', 'a', 'ABSENT', or 'absent'
                            const statusUpper = String(student.status).toUpperCase();
                            const isAbsent = statusUpper === 'A' || statusUpper === 'ABSENT';

                            return (
                                <div key={i} style={{ backgroundColor: theme.card, borderColor: theme.border }} className="p-5 rounded-[24px] border mb-4 flex items-center shadow-sm">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mr-5 shrink-0 ${isAbsent ? 'bg-red-100 dark:bg-red-900/30' : 'bg-amber-100 dark:bg-amber-900/30'}`}>
                                        {isAbsent ? <AlertCircle size={24} color="#ef4444" /> : <Clock size={24} color="#f59e0b" />}
                                    </div>
                                    
                                    <div className="flex-1 pr-4 min-w-0">
                                        <p style={{ color: theme.text }} className="font-bold text-base truncate">{student.name}</p>
                                        <p style={{ color: theme.subText }} className="text-xs font-medium mt-1 truncate">
                                          Roll: {student.roll_no} • <span className={isAbsent ? 'text-red-500' : 'text-amber-500'}>{isAbsent ? 'Absent' : 'Late'}</span>
                                        </p>
                                    </div>

                                    <div className="flex gap-2 shrink-0">
                                        <button onClick={() => handleContact('phone', student.parent_phone)} className="bg-emerald-500 hover:bg-emerald-600 transition-colors w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                            <Phone size={16} color="white" />
                                        </button>
                                        <button onClick={() => handleContact('email', student.contact_email)} className="bg-blue-500 hover:bg-blue-600 transition-colors w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                            <Mail size={16} color="white" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        {actionList.length === 0 && (
                            <p className="text-center text-slate-500 mt-10 font-bold">No data found for this class.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
}