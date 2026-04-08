import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, LogOut, Camera, MapPin, Loader2 } from 'lucide-react';
import { api } from '../api/client';
// Adjust this import path if your auth store is located elsewhere
import { useAuthStore } from '../store/auth.store';

export default function AdminProfile() {
  const { logout } = useAuthStore();

  // --- STATE ---
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [initialData, setInitialData] = useState("");
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', schoolId: '', address: '', profileUrl: null as string | null
  });

  // --- LOGIC: Fetch Profile ---
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/admin/profile');
      const data = {
        name: res.data.full_name || '',
        phone: res.data.phone || '',
        email: res.data.email || '',
        schoolId: res.data.school_id || '',
        address: res.data.address || '',
        profileUrl: res.data.profile_url || null,
      };
      setFormData(data);
      setInitialData(JSON.stringify(data)); // Snapshot for change detection
    } catch (err) { 
      console.error(err); 
    } finally { 
      setFetching(false); 
    }
  };

  // --- LOGIC: Web File Upload ---
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await handleUpload(file);
    }
  };

  const handleUpload = async (file: File) => {
    const data = new FormData();
    data.append('photo', file);
    data.append('name', formData.name);
    data.append('phone', formData.phone);
    data.append('address', formData.address);

    setLoading(true);
    try {
      await api.put('/admin/profile', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchProfile(); // Refresh to get the new image URL from the server
      alert("Photo updated successfully!");
    } catch (err) { 
      alert("Upload failed. Check console."); 
      console.error(err);
    } finally { 
      setLoading(false); 
    }
  };

  // --- LOGIC: Text Update & Change Detection ---
  const hasChanges = JSON.stringify(formData) !== initialData;

  const handleUpdateText = async () => {
    if (!hasChanges) return;

    setLoading(true);
    try {
      await api.put('/admin/profile', {
        name: formData.name,
        phone: formData.phone,
        address: formData.address
      });
      setInitialData(JSON.stringify(formData)); // Reset snapshot
      alert('Profile saved successfully!');
    } catch (err) { 
      alert('Update failed. Check console.'); 
      console.error(err);
    } finally { 
      setLoading(false); 
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-blue-600 h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-24 space-y-6 animate-in fade-in duration-300">
      
      {/* AVATAR SECTION */}
      <div className="flex flex-col items-center pt-8 mb-8">
        <label className="relative cursor-pointer group">
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          
          <div className="h-28 w-28 overflow-hidden rounded-[32px] shadow-lg border-4 border-slate-50 bg-blue-600 group-hover:opacity-90 transition-opacity">
            {formData.profileUrl ? (
              <img src={formData.profileUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <span className="text-4xl font-black text-white">{formData.name?.charAt(0) || 'A'}</span>
              </div>
            )}
          </div>
          
          <div className="absolute bottom-0 right-0 rounded-full bg-slate-900 p-2 border-[3px] border-white shadow-sm group-hover:bg-blue-600 transition-colors">
            <Camera size={14} className="text-white" />
          </div>
        </label>
        
        <h2 className="mt-4 text-2xl font-black text-slate-900 tracking-tight">{formData.name || 'Admin'}</h2>
        <div className="mt-2 rounded-full px-3 py-1 border border-indigo-100 bg-indigo-50">
          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600">Super Admin</span>
        </div>
      </div>

      {/* INFO TILE (Read Only) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center shadow-sm">
        <div className="bg-slate-50 p-2.5 rounded-xl mr-4 border border-slate-100">
          <Mail size={18} className="text-slate-500" />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Email Address</p>
          <p className="font-bold text-slate-900 text-sm">{formData.email || 'Not Set'}</p>
        </div>
      </div>
      
      {/* EDITABLE FIELDS */}
      <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm space-y-4">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 ml-1">Editable Details</h3>
        
        <EditableInput 
          label="Full Name" 
          value={formData.name} 
          icon={<User size={16} className="text-blue-500" />} 
          onChange={(e: any) => setFormData({...formData, name: e.target.value})} 
        />
        <EditableInput 
          label="Phone Number" 
          value={formData.phone} 
          type="tel"
          icon={<Phone size={16} className="text-blue-500" />} 
          onChange={(e: any) => setFormData({...formData, phone: e.target.value})} 
        />
        <EditableInput 
          label="Residential Address" 
          value={formData.address} 
          icon={<MapPin size={16} className="text-blue-500" />} 
          onChange={(e: any) => setFormData({...formData, address: e.target.value})} 
        />
      </div>

      {/* SAVE BUTTON */}
      <button 
        onClick={handleUpdateText} 
        disabled={!hasChanges || loading} 
        className={`w-full h-12 rounded-xl flex items-center justify-center transition-all shadow-sm ${
          hasChanges 
            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 cursor-pointer' 
            : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
        }`}
      >
        {loading ? (
          <Loader2 className="animate-spin h-5 w-5" />
        ) : (
          <span className="text-xs font-black uppercase tracking-wider">
            {hasChanges ? 'Save Changes' : 'No Changes Made'}
          </span>
        )}
      </button>

      {/* LOGOUT BUTTON */}
      <button 
        onClick={logout} 
        className="w-full flex items-center justify-center p-4 group mt-2"
      >
        <LogOut size={16} className="text-red-500 group-hover:text-red-600 transition-colors" />
        <span className="ml-2 font-black text-red-500 group-hover:text-red-600 uppercase text-[11px] tracking-widest transition-colors">
          Sign Out Account
        </span>
      </button>

    </div>
  );
}

// --- SUB-COMPONENTS ---
function EditableInput({ label, value, icon, onChange, type = "text" }: any) {
  return (
    <div className="mb-2">
      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5 ml-1">
        {label}
      </label>
      <div className="h-12 flex items-center rounded-xl bg-slate-50 px-3 border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
        {icon}
        <input 
          type={type}
          value={value} 
          onChange={onChange} 
          className="ml-3 flex-1 bg-transparent font-bold text-sm text-slate-900 outline-none placeholder:text-slate-400" 
        />
      </div>
    </div>
  );
}