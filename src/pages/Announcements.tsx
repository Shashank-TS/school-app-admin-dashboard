import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Megaphone, Plus, Calendar, Globe, GraduationCap, 
  FileText, ExternalLink, AlertTriangle, Edit3, Trash2, 
  Loader2
} from 'lucide-react';
import { api } from '../api/client';

export default function Announcements() {
  const navigate = useNavigate();
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get("/principal/announcements/all");
      setNotices(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openFile = (url: string) => {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to remove this announcement?")) {
      try {
        await api.delete(`/principal/announcements/${id}`);
        setNotices(prev => prev.filter(n => n.id !== id));
      } catch (e) {
        alert("Failed to delete announcement.");
      }
    }
  };

  const handleEdit = (item: any) => {
    // Navigate to your create page and pass the item data so you can pre-fill the form
    navigate('/create-announcement', { state: item });
  };

  const openCreatePage = () => {
    // Navigate to your create page
    navigate('/create-announcement');
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto pb-10 animate-in fade-in duration-300">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Notices</h2>
          <p className="text-slate-500 font-medium text-sm mt-0.5">Manage all school announcements</p>
        </div>
        
        <button 
          onClick={openCreatePage}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center transition-colors shadow-md shadow-blue-500/20 w-full sm:w-auto justify-center"
        >
          <Plus size={18} className="mr-2" /> New Notice
        </button>
      </div>

      {/* ANNOUNCEMENTS LIST */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin text-blue-600 h-8 w-8" />
        </div>
      ) : notices.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="bg-slate-50 p-5 rounded-full mb-4 border border-slate-100">
            <Megaphone size={32} className="text-slate-400" />
          </div>
          <h3 className="text-xl font-black text-slate-900">No Announcements</h3>
          <p className="text-slate-500 text-sm font-medium mt-1.5 max-w-sm">There are no notices to display. Click the button above to create one.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((item) => {
            const isCritical = item.is_critical;
            const isAll = item.audience === 'ALL';

            return (
              <div 
                key={item.id} 
                className={`p-5 rounded-2xl border shadow-sm transition-all ${
                  isCritical ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200 hover:border-blue-200'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center flex-1 pr-4">
                    {/* ICON LOGIC */}
                    <div className={`p-2.5 rounded-xl mr-3 shrink-0 ${
                      isCritical ? 'bg-red-100 text-red-500' : 
                      isAll ? 'bg-emerald-50 text-emerald-600' : 
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {isCritical ? <AlertTriangle size={18} /> :
                       isAll ? <Globe size={18} /> : 
                       <GraduationCap size={18} />}
                    </div>
                    
                    <div>
                      <span className={`text-[9px] font-black uppercase tracking-widest ${isCritical ? 'text-red-600' : 'text-slate-400'}`}>
                        {isCritical ? 'CRITICAL NOTICE' : `Sent to ${item.audience}`}
                      </span>
                      <h4 className="font-bold text-base text-slate-900 mt-0.5 leading-tight">{item.title}</h4>
                    </div>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="flex space-x-2 shrink-0">
                    <button onClick={() => handleEdit(item)} className="p-2 bg-white border border-slate-200 hover:bg-slate-50 hover:border-blue-200 rounded-lg transition-colors">
                      <Edit3 size={14} className={isCritical ? "text-red-500" : "text-blue-600"} />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 rounded-lg transition-colors">
                      <Trash2 size={14} className="text-red-500" />
                    </button>
                  </div>
                </div>

                {/* CONTENT */}
                <p className="text-slate-600 text-sm leading-relaxed mb-4 whitespace-pre-wrap pl-[52px]">
                  {item.content || item.context}
                </p>

                {/* ATTACHMENT LOGIC */}
                <div className="pl-[52px]">
                  {item.file_url && (
                    <button 
                      onClick={() => openFile(item.file_url)}
                      className={`flex items-center justify-between w-full max-w-sm p-3 rounded-xl mb-4 border transition-colors ${
                        isCritical ? 'bg-white border-red-100 hover:bg-red-50' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center">
                        <FileText size={16} className={isCritical ? "text-red-500 mr-2.5" : "text-blue-600 mr-2.5"} />
                        <span className={`font-bold text-xs ${isCritical ? 'text-red-700' : 'text-slate-700'}`}>View Attachment</span>
                      </div>
                      <ExternalLink size={14} className="text-slate-400" />
                    </button>
                  )}

                  {/* FOOTER / DATE */}
                  <div className={`flex items-center pt-3 border-t ${isCritical ? 'border-red-200/50' : 'border-slate-100'}`}>
                    <Calendar size={12} className={isCritical ? "text-red-400 mr-1.5" : "text-slate-400 mr-1.5"} />
                    <span className={`text-[10px] font-black uppercase tracking-wider ${isCritical ? 'text-red-500' : 'text-slate-400'}`}>
                      {new Date(item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}