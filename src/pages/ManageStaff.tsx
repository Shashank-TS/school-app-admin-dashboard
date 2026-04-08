import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Mail, GraduationCap, Trash2, Edit2, Phone, 
  Briefcase, X, Activity, CheckCircle2, Plus, Power, 
  Shield, ShieldOff, Loader2
} from 'lucide-react';
import { api } from '../api/client';

export default function ManageStaff() {
  const navigate = useNavigate();

  // --- TAB STATE ---
  const [activeTab, setActiveTab] = useState<'TEACHER' | 'STAFF'>('TEACHER');

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); // Used for status toggles

  // Modal State
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchData = async () => {
    try {
      const res = await api.get('/principal/staff');
      setData(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { 
    fetchData(); 
  }, []);

  // Filtered list based on active tab exactly like RN
  const filteredData = useMemo(() => {
    return data.filter((item: any) => item.role === activeTab);
  }, [data, activeTab]);

  const openDetails = (person: any) => {
    setSelectedPerson(person);
    setModalVisible(true);
  };

  const handleCall = (phone: string) => {
    if (!phone) return alert("No phone number available");
    window.location.href = `tel:${phone}`;
  };

  const handleEmail = (email: string) => {
    if (!email) return alert("No email available");
    window.location.href = `mailto:${email.trim()}?subject=School Inquiry&body=Hello,`;
  };

  const handleDelete = (userId: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove ${name}?`)) {
      api.delete(`/principal/staff/${userId}`)
        .then(() => fetchData())
        .catch(() => alert("Could not delete."));
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: string, name: string) => {
    const newStatus = currentStatus === 'DEACTIVATED' ? 'ACTIVE' : 'DEACTIVATED';
    const actionText = newStatus === 'ACTIVE' ? 'reactivate' : 'deactivate';

    const warningMsg = `Are you sure you want to ${actionText} ${name}? ${newStatus === 'DEACTIVATED' ? 'They will be removed from all assigned classes.' : ''}`;

    if (window.confirm(warningMsg)) {
      setRefreshing(true);
      try {
        await api.patch(`/principal/staff/${userId}/status`, { newStatus });
        fetchData(); // Refresh the list
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to update status");
        setRefreshing(false);
      }
    }
  };

  return (
    <div className="space-y-6 pb-10 max-w-5xl mx-auto">
      
      {/* HEADER */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Staff</h2>
          <p className="text-slate-500 font-medium mt-1">Manage Teaching & Non-teaching staff</p>
        </div>
        <button 
          onClick={() => navigate('/add-staff-select')} 
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl transition-colors shadow-lg shadow-blue-500/30 flex items-center"
        >
          <Plus size={24} />
        </button>
      </div>
      
      {/* --- PREMIUM TAB SWITCHER --- */}
      <div className="bg-white p-1.5 rounded-[24px] border border-slate-200 shadow-sm flex">
        {(['TEACHER', 'STAFF'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 rounded-[20px] font-black text-xs uppercase tracking-widest transition-colors ${
              activeTab === tab 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab}s
          </button>
        ))}
      </div>

      {/* STAFF DIRECTORY */}
      {loading && !refreshing ? (
        <div className="flex items-center justify-center h-64">
           <Loader2 className="animate-spin text-blue-600 h-10 w-10" />
        </div>
      ) : filteredData.length === 0 ? (
        <div className="bg-white rounded-[32px] border border-slate-200 p-12 text-center flex flex-col items-center">
          {activeTab === 'TEACHER' ? <GraduationCap size={48} className="text-slate-300 mb-4" /> : <Briefcase size={48} className="text-slate-300 mb-4" />}
          <h3 className="text-xl font-black text-slate-900">No {activeTab.toLowerCase()}s found</h3>
          <p className="text-slate-500 mt-2">Click the plus button to add new staff members.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredData.map((item) => {
            const isDeactivated = item.status === 'DEACTIVATED';
            
            return (
              <div 
                key={item.user_id}
                className={`bg-white rounded-[32px] p-5 sm:p-6 border border-slate-200 shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isDeactivated ? 'opacity-60 grayscale-[50%]' : 'hover:shadow-md hover:border-blue-200'
                }`}
              >
                
                {/* Clickable Profile Area */}
                <button 
                  onClick={() => openDetails(item)}
                  className="flex flex-1 items-center text-left"
                >
                  <div className="bg-blue-50 h-14 w-14 overflow-hidden rounded-2xl shadow-sm mr-4 shrink-0 flex items-center justify-center border border-blue-100">
                    {item.profile_url ? (
                      <img src={item.profile_url} alt={item.full_name} className="h-full w-full object-cover" />
                    ) : (
                      activeTab === 'TEACHER' ? <User size={24} className="text-blue-600" /> : <Briefcase size={24} className="text-blue-600" />
                    )}
                  </div>
                  
                  <div>
                    <h4 className="font-black text-lg text-slate-900 leading-tight">{item.full_name}</h4>
                    <span className="text-blue-600 font-bold uppercase text-[10px] tracking-widest mt-1 block">
                      {item.teacher_spec || item.staff_spec || 'No Specialization'}
                    </span>
                  </div>
                </button>

                {/* Right Side Actions & Status */}
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                  
                  <div className="flex gap-2">
                    {/* 1. EDIT BUTTON */}
                    <button 
                      onClick={() => navigate('/add-staff-form', { state: { role: activeTab, editId: item.user_id } })}
                      className="p-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-full transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={16} className="text-slate-600" />
                    </button>

                    {/* 2. TOGGLE STATUS BUTTON (LOCK/SHIELD) */}
                    <button 
                      onClick={() => handleToggleStatus(item.user_id, item.status, item.full_name)} 
                      disabled={refreshing}
                      className={`p-2.5 rounded-full transition-colors border ${
                        isDeactivated ? 'bg-green-50 border-green-200 hover:bg-green-100' : 'bg-amber-50 border-amber-200 hover:bg-amber-100'
                      }`}
                      title={isDeactivated ? 'Reactivate' : 'Deactivate'}
                    >
                      {isDeactivated ? (
                        <Shield size={16} className="text-green-600" />
                      ) : (
                        <ShieldOff size={16} className="text-amber-600" />
                      )}
                    </button>

                    {/* 3. DELETE BUTTON */}
                    <button 
                      onClick={() => handleDelete(item.user_id, item.full_name)} 
                      className="p-2.5 bg-red-50 border border-red-100 hover:bg-red-100 rounded-full transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} className="text-red-500" />
                    </button>
                  </div>

                  {/* Status Badge */}
                  <div className={`flex items-center px-3 py-1 rounded-full border ${
                    item.status === 'ACTIVE' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'
                  }`}>
                    {item.status === 'ACTIVE' ? <Activity size={10} /> : <Power size={10} />}
                    <span className="ml-1.5 text-[10px] font-black uppercase tracking-wider">{item.status}</span>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* --- COMBINED DETAIL MODAL --- */}
      {modalVisible && selectedPerson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-8 duration-300">
            
            <div className="flex justify-end p-4 shrink-0 absolute top-0 right-0 w-full z-10">
              <button onClick={() => setModalVisible(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">
                <X size={20} className="text-slate-600" />
              </button>
            </div>

            <div className="overflow-y-auto custom-scrollbar p-6 pt-12">
              
              <div className="flex flex-col items-center mb-8">
                <div className="h-32 w-32 rounded-[40px] bg-blue-50 overflow-hidden border-4 border-white shadow-lg mb-6 flex items-center justify-center">
                  {selectedPerson?.profile_url ? (
                    <img src={selectedPerson.profile_url} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    activeTab === 'TEACHER' ? <GraduationCap size={48} className="text-blue-600" /> : <Briefcase size={48} className="text-blue-600" />
                  )}
                </div>
                
                <h3 className="text-3xl font-black text-slate-900 text-center">{selectedPerson?.full_name}</h3>
                
                <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                  <span className="bg-slate-100 border border-slate-200 px-4 py-1.5 rounded-full text-blue-600 font-black text-[10px] uppercase tracking-widest">
                    {selectedPerson?.teacher_spec || selectedPerson?.staff_spec || 'Faculty'}
                  </span>

                  {/* Class Teacher Badge */}
                  {selectedPerson?.class_teacher_roles?.length > 0 && (
                    <span className="bg-amber-50 border border-amber-200 px-4 py-1.5 rounded-full text-amber-600 font-black text-[10px] uppercase tracking-widest">
                      Class Teacher
                    </span>
                  )}
                </div>
              </div>

              {/* Class Teacher Roles Section */}
              {activeTab === 'TEACHER' && selectedPerson?.class_teacher_roles?.length > 0 && (
                <div className="mb-6">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3 ml-1">Class Teacher Responsibility</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPerson.class_teacher_roles.map((role: any, idx: number) => (
                      <div key={idx} className="bg-blue-50 border border-blue-100 px-4 py-2 rounded-xl flex items-center">
                        <CheckCircle2 size={14} className="text-blue-600" />
                        <span className="text-blue-700 font-black text-[11px] ml-2 uppercase">
                          {role.class_name} • {role.section}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Teacher-Specific Workload Logic */}
              {activeTab === 'TEACHER' && selectedPerson?.assignments?.length > 0 && (
                <div className="mb-8">
                  <div className="flex justify-between items-end mb-3 px-1">
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Academic Workload</p>
                    {selectedPerson.assignments.length > 4 && (
                      <span className="text-blue-600 font-bold text-[10px] uppercase">Scroll for more</span>
                    )}
                  </div>

                  {/* Scrollable Workload Grid */}
                  <div className="max-h-48 overflow-y-auto custom-scrollbar p-1">
                    <div className="grid grid-cols-2 gap-3">
                      {selectedPerson.assignments.map((asgn: any, idx: number) => (
                        <div key={idx} className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
                          <h4 className="font-black text-sm text-slate-900 truncate" title={asgn.subject_name}>
                            {asgn.subject_name}
                          </h4>
                          <span className="text-blue-600 font-bold text-[10px] mt-1 uppercase block">
                            {asgn.class_name} • {asgn.section}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Contact Actions */}
              <div className="flex gap-4 mt-2">
                <button 
                  onClick={() => handleCall(selectedPerson?.phone)} 
                  className="flex-1 flex items-center justify-center bg-green-600 hover:bg-green-700 transition-colors h-14 rounded-2xl shadow-lg shadow-green-500/20"
                >
                  <Phone size={18} className="text-white" />
                  <span className="ml-2 font-black text-white uppercase text-xs tracking-wider">Call</span>
                </button>
                <button 
                  onClick={() => handleEmail(selectedPerson?.email)} 
                  className="flex-1 flex items-center justify-center bg-blue-600 hover:bg-blue-700 transition-colors h-14 rounded-2xl shadow-lg shadow-blue-500/20"
                >
                  <Mail size={18} className="text-white" />
                  <span className="ml-2 font-black text-white uppercase text-xs tracking-wider">Email</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}