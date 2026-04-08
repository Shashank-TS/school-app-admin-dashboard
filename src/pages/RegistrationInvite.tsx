import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUp, CheckCircle2, Trash2, ArrowLeft, Loader2 } from 'lucide-react';
import { api } from "../api/client";

export default function AdminBulkUpload() {
  const navigate = useNavigate();

  // --- STATE ---
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Selection State
  const [selectedSection, setSelectedSection] = useState<any>(null);
  const [file, setFile] = useState<File | null>(null);

  // --- LOGIC: Fetch Classes ---
  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/admin/classes');
      setClasses(res.data);
    } catch (err) {
      alert("Failed to load classes. Check console.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIC: Web File Picker ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  // --- LOGIC: Form Submission ---
  const handleUpload = async () => {
    if (!selectedSection || !file) {
      return alert("Missing Info: Please select a class and upload an excel file.");
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('classId', selectedSection.id);

    try {
      setUploading(true);
      await api.post('/admin/bulk-upload-invites', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert("Success! Students invited successfully.");
      setFile(null); // Clear after success
    } catch (err: any) {
      alert(err.response?.data?.message || "Upload Failed. Ensure your excel format is correct.");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-blue-600 h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-24 space-y-5 animate-in fade-in duration-300">
      
      {/* HEADER SECTION */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-3 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors border border-slate-100">
            <ArrowLeft size={18} className="text-slate-700" />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Bulk Enrollment</h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-0.5">
              Import students via Excel/CSV
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        
        {/* SECTION 1: SELECT CLASS */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 ml-1">
            1. Select Target Class
          </label>
          
          <div className="space-y-4">
            {classes.map((item: any) => (
              <div key={item.class_name} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="block font-black text-sm text-slate-900 mb-3 ml-1">{item.class_name}</span>
                <div className="flex flex-wrap gap-2">
                  {item.sections.map((sec: any) => {
                    const isSelected = selectedSection?.id === sec.id;
                    return (
                      <button
                        key={sec.id}
                        onClick={() => setSelectedSection(sec)}
                        className={`px-4 py-2 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all ${
                          isSelected 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/20' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                        }`}
                      >
                        Section {sec.section}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 2: UPLOAD FILE */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2 mb-3 ml-1">
            2. Upload Student List
          </label>
          
          {!file ? (
            <label className="cursor-pointer flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl p-8 transition-colors group">
              <input 
                type="file" 
                accept=".xlsx, .csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" 
                className="hidden" 
                onChange={handleFileChange} 
              />
              <FileUp size={28} className="text-blue-500 group-hover:text-blue-600 transition-colors" />
              <span className="mt-3 font-bold text-sm text-slate-700">Tap to select Excel File</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">.XLSX or .CSV only</span>
            </label>
          ) : (
            <div className="bg-white border border-green-200 p-4 rounded-xl flex items-center justify-between shadow-sm">
              <div className="flex items-center flex-1 overflow-hidden">
                <div className="bg-green-50 p-2 rounded-lg mr-3 shrink-0">
                  <CheckCircle2 size={20} className="text-green-600" />
                </div>
                <div className="flex-1 truncate">
                  <p className="font-bold text-sm text-slate-900 truncate">{file.name}</p>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-0.5">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button onClick={() => setFile(null)} className="p-2 bg-slate-50 hover:bg-red-50 rounded-lg transition-colors border border-slate-100 ml-3">
                <Trash2 size={16} className="text-red-500" />
              </button>
            </div>
          )}
        </div>
        
      </div>

      {/* Submit Button - Sticky Bottom */}
      <div className="fixed bottom-0 left-0 right-0 md:pl-64 p-3 sm:p-4 bg-white border-t border-slate-200 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-40">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={handleUpload}
            disabled={uploading || !file || !selectedSection}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed h-12 rounded-xl flex items-center justify-center transition-all shadow-md shadow-blue-500/20"
          >
            {uploading ? (
              <Loader2 className="animate-spin text-white h-5 w-5" />
            ) : (
              <span className="font-black uppercase tracking-widest text-xs text-white">
                Send Invites to {selectedSection ? `Section ${selectedSection.section}` : '...'}
              </span>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}