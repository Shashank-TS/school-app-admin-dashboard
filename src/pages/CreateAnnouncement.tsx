import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Megaphone, FileText, X, AlertTriangle, Check, ArrowLeft, Paperclip, Loader2 } from 'lucide-react';
import { api } from '../api/client';

export default function CreateAnnouncement() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const editMode = !!state?.id;

  // --- STATE ---
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(state?.file_url || null);
  
  const [form, setForm] = useState({ 
    title: state?.title || '', 
    content: state?.content || '', 
    audience: state?.audience || 'ALL', 
    is_critical: state?.is_critical === 'true' || state?.is_critical === true || false
  });

  // --- LOGIC: Web PDF File Picker ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setExistingFileUrl(null); // Clear existing if a new one is picked
    }
  };

  const handleCancelFile = (e?: React.MouseEvent) => {
    if (e) e.preventDefault(); // Prevent triggering the label click
    setSelectedFile(null);
    setExistingFileUrl(null);
  };

  // --- LOGIC: Exact Submission Flow Preserved ---
  const handleSend = async () => {
    if (!form.title || !form.content) return alert("Please fill all required fields.");
    
    setLoading(true);
    try {
      let finalFileUrl = existingFileUrl; 
      
      // 1. Upload new file if selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile); // Web standard FormData
        
        const uploadRes = await api.post("/principal/upload-announcement-file", formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        finalFileUrl = uploadRes.data.url;
      }
      
      // 2. Submit Announcement
      const payload = { ...form, file_url: finalFileUrl };
      
      if (editMode) {
        await api.put(`/principal/announcements/${state.id}`, payload);
        alert("Notice Updated Successfully!");
      } else {
        await api.post("/principal/announcements", payload);
        alert("Notice Broadcasted Successfully!");
      }
      
      navigate(-1);
    } catch (e) { 
      console.error(e);
      alert("Failed to save announcement. Check console."); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-24 space-y-5">
      
      {/* HEADER */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-3 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors border border-slate-100">
            <ArrowLeft size={18} className="text-slate-700" />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {editMode ? "Edit Notice" : "New Notice"}
            </h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-0.5">
              Broadcast System
            </p>
          </div>
        </div>
        <div className="bg-blue-50 p-2.5 rounded-xl border border-blue-100">
          <Megaphone size={18} className="text-blue-600" />
        </div>
      </div>

      {/* FORM CONTAINER */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        
        {/* Title */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Notice Title</label>
          <input 
            type="text"
            value={form.title}
            placeholder="e.g. Annual Sports Day Meet" 
            onChange={(e) => setForm({...form, title: e.target.value})}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-slate-400 placeholder:font-medium"
          />
        </div>

        {/* Content */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Message Content</label>
          <textarea 
            value={form.content}
            placeholder="Provide detailed information here..." 
            rows={5}
            onChange={(e) => setForm({...form, content: e.target.value})}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 font-medium p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none placeholder:text-slate-400"
          />
        </div>

        {/* Critical Toggle */}
        <button 
          onClick={() => setForm({...form, is_critical: !form.is_critical})}
          className={`w-full flex items-center p-3.5 rounded-xl border transition-all text-left ${
            form.is_critical ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle size={18} className={form.is_critical ? "text-red-500" : "text-slate-400"} />
          <div className="ml-3 flex-1">
            <p className={`font-black uppercase text-[10px] tracking-wider ${form.is_critical ? 'text-red-600' : 'text-slate-700'}`}>High Priority Notice</p>
            <p className={`text-[10px] font-medium mt-0.5 ${form.is_critical ? 'text-red-400' : 'text-slate-500'}`}>Highlight in red for all recipients</p>
          </div>
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${form.is_critical ? 'border-red-500 bg-red-500' : 'border-slate-300'}`}>
            {form.is_critical && <Check size={12} className="text-white" />}
          </div>
        </button>

        {/* Attachment Section */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Attachment (PDF)</label>
          
          {selectedFile ? (
            <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center flex-1 overflow-hidden">
                <FileText size={18} className="text-indigo-600 shrink-0" />
                <div className="ml-3 flex-1 truncate">
                  <p className="text-indigo-900 font-bold text-xs truncate">{selectedFile.name}</p>
                  <p className="text-indigo-500 text-[9px] font-black uppercase tracking-wider mt-0.5">Ready to upload</p>
                </div>
              </div>
              <button onClick={handleCancelFile} className="bg-white hover:bg-red-50 p-1.5 rounded-full transition-colors ml-3 border border-indigo-100">
                <X size={14} className="text-red-500" />
              </button>
            </div>
          ) : existingFileUrl ? (
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center flex-1 overflow-hidden">
                <Check size={18} className="text-emerald-600 shrink-0" />
                <div className="ml-3 flex-1 truncate">
                  <p className="text-emerald-900 font-bold text-xs">Attachment Preserved</p>
                  <p className="text-emerald-500 text-[9px] font-black uppercase tracking-wider mt-0.5">Existing file attached</p>
                </div>
              </div>
              <button onClick={handleCancelFile} className="bg-white hover:bg-red-50 p-1.5 rounded-full transition-colors ml-3 border border-emerald-100">
                <X size={14} className="text-red-500" />
              </button>
            </div>
          ) : (
            <label className="cursor-pointer bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 p-4 rounded-xl flex items-center justify-center transition-colors group">
              <input type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} />
              <Paperclip size={16} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
              <span className="ml-2 text-slate-500 font-black text-[10px] uppercase tracking-wider group-hover:text-blue-600 transition-colors">Attach PDF Document</span>
            </label>
          )}
        </div>

        {/* Target Audience */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Target Audience</label>
          <div className="flex gap-2">
            {['ALL', 'TEACHER', 'STUDENT'].map((val) => (
              <button 
                key={val}
                onClick={() => setForm({...form, audience: val})}
                className={`flex-1 py-2.5 rounded-xl border font-black text-[10px] uppercase tracking-wider transition-all shadow-sm ${
                  form.audience === val 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-blue-500/20' 
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button 
          onClick={handleSend} 
          disabled={loading} 
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed p-3.5 rounded-xl flex items-center justify-center transition-all shadow-md shadow-blue-500/20 mt-4"
        >
          {loading ? <Loader2 className="animate-spin text-white h-4 w-4" /> : (
            <>
              <Megaphone className="text-white mr-2" size={16} />
              <span className="text-white font-black uppercase text-xs tracking-wider">
                {editMode ? "Update Notice" : "Broadcast Now"}
              </span>
            </>
          )}
        </button>

      </div>
    </div>
  );
}