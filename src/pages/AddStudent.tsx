import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  User, Mail, Phone, MapPin, GraduationCap, 
  Calendar, Hash, Camera, ArrowLeft, Loader2, Check 
} from 'lucide-react';
import { api } from '../api/client';

export default function AddStudent() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const editId = state?.editId;

  // --- STATE ---
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [classList, setClassList] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(state?.profile_url || null);

  const [formData, setFormData] = useState({
    name: state?.name || '',
    rollNumber: state?.rollNumber || '',
    classId: state?.classId || '',
    dob: state?.dob ? state.dob.split('T')[0] : '', // Extract YYYY-MM-DD
    gender: state?.gender || '',
    address: state?.address || '',
    email: state?.email || '',
    admissionNumber: state?.admissionNumber || '',
    parentName: state?.parentName || '',
    parentPhone: state?.parentPhone || '',
    parentEmail: state?.parentEmail || '',
    profile_url: state?.profile_url || null
  });

  // --- LOGIC: Fetch Classes & Sections ---
  useEffect(() => {
    const loadClasses = async () => {
      try {
        const res = await api.get('/admin/classes');
        setClassList(res.data);
      } catch (e) {
        console.error('Class load failed', e);
      }
    };
    loadClasses();
  }, []);

  // --- LOGIC: Web Image Picker ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUri(URL.createObjectURL(file));
    }
  };

  // --- LOGIC: Form Validation per Step ---
  const validateStep = () => {
    if (step === 1) {
      const { name, dob, gender, address } = formData;
      if (!name || !dob || !gender || !address) {
        alert("Required Fields: Please fill in all personal information fields.");
        return false;
      }
    } else if (step === 2) {
      const { email, rollNumber, admissionNumber, classId } = formData;
      if (!email || !rollNumber || !admissionNumber || !classId) {
        alert("Required Fields: Please complete all academic details and select a class.");
        return false;
      }
      const emailRegex = /\S+@\S+\.\S+/;
      if (!emailRegex.test(email)) {
        alert("Invalid Email: Please enter a valid student email address.");
        return false;
      }
    } else if (step === 3) {
      const { parentName, parentEmail, parentPhone } = formData;
      if (!parentName || !parentEmail || !parentPhone) {
        alert("Required Fields: Please provide all parent contact details.");
        return false;
      }
    }
    return true;
  };

  // --- LOGIC: Submission Flow ---
  const handleSubmit = async () => {
    setLoading(true);
    try {
      let finalUrl = formData.profile_url;

      // 1. Upload Photo if a new one was picked
      if (selectedFile) {
        const fileData = new FormData();
        fileData.append('file', selectedFile);
        
        const uploadRes = await api.post("/admin/profile/upload-photo", fileData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        finalUrl = uploadRes.data.url;
      }

      // 2. Submit or Update the Student record
      if (editId) {
        await api.put(`/admin/students/${editId}`, { ...formData, profile_url: finalUrl });
        alert('Success: Student record updated.');
      } else {
        await api.post('/admin/students', { ...formData, profile_url: finalUrl });
        alert('Success: Student enrolled successfully.');
      }
      navigate(-1);
    } catch (err) {
      console.error(err);
      alert('Operation Failed: Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (validateStep()) {
      if (step === 3) handleSubmit();
      else setStep(step + 1);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-32 space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors border border-slate-100">
            <ArrowLeft size={18} className="text-slate-700" />
          </button>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-0.5">Step {step} of 3</p>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {step === 1 ? 'Personal Info' : step === 2 ? 'Academic Info' : 'Parent Details'}
            </h2>
          </div>
        </div>
        <div className="bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
           <span className="text-[10px] font-black text-blue-600 uppercase tracking-wider">
             {editId ? 'Editing Record' : 'New Enrollment'}
           </span>
        </div>
      </div>

      {/* FORM CONTAINER */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* STEP 1: PERSONAL INFO */}
        {step === 1 && (
          <div className="space-y-5">
            {/* Photo Picker */}
            <div className="flex flex-col items-center mb-4">
              <label className="relative cursor-pointer group">
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                <div className="w-24 h-24 bg-slate-50 rounded-[32px] overflow-hidden border-2 border-dashed border-slate-200 flex items-center justify-center group-hover:bg-slate-100 transition-colors">
                  {previewUri ? (
                    <img src={previewUri} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User size={28} className="text-slate-300" />
                  )}
                </div>
                <div className="absolute bottom-0 right-0 bg-blue-600 p-1.5 rounded-full border-2 border-white text-white shadow-sm">
                  <Camera size={14} />
                </div>
              </label>
              <p className="text-blue-600 font-black mt-2 text-[10px] uppercase tracking-wider">Student Photo</p>
            </div>

            <FormInput 
              label="Full Name" 
              icon={<User size={18} className="text-slate-400" />} 
              value={formData.name} 
              onChange={(e: any) => setFormData({ ...formData, name: e.target.value })} 
              placeholder="John Doe" 
            />
            
            <FormInput 
              label="Date of Birth" 
              type="date"
              icon={<Calendar size={18} className="text-slate-400" />} 
              value={formData.dob} 
              onChange={(e: any) => setFormData({ ...formData, dob: e.target.value })} 
            />

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 ml-1">Gender *</label>
              <div className="flex gap-3">
                {['Male', 'Female', 'Other'].map((option) => (
                  <button
                    key={option}
                    onClick={() => setFormData({ ...formData, gender: option })}
                    className={`flex-1 py-3 rounded-xl border font-bold text-sm transition-all ${
                      formData.gender === option 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20' 
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <FormInput 
              label="Residential Address" 
              icon={<MapPin size={18} className="text-slate-400" />} 
              value={formData.address} 
              onChange={(e: any) => setFormData({ ...formData, address: e.target.value })} 
              placeholder="Street, City, State" 
            />
          </div>
        )}

        {/* STEP 2: ACADEMIC INFO */}
        {step === 2 && (
          <div className="space-y-5">
            <FormInput 
              label="Student Email Address" 
              type="email"
              icon={<Mail size={18} className="text-slate-400" />} 
              value={formData.email} 
              onChange={(e: any) => setFormData({ ...formData, email: e.target.value })} 
              placeholder="student@school.com" 
            />
            <FormInput 
              label="Roll Number" 
              icon={<GraduationCap size={18} className="text-slate-400" />} 
              value={formData.rollNumber} 
              onChange={(e: any) => setFormData({ ...formData, rollNumber: e.target.value })} 
              placeholder="e.g. 2026-001" 
            />
            <FormInput 
              label="Admission Number" 
              icon={<Hash size={18} className="text-slate-400" />} 
              value={formData.admissionNumber} 
              onChange={(e: any) => setFormData({ ...formData, admissionNumber: e.target.value })} 
              placeholder="e.g. ADM-2026-102" 
            />

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 ml-1">Select Class & Section *</label>
              <div className="space-y-4">
                {classList.map((classGroup: any) => (
                  <div key={classGroup.class_name} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-3 ml-1">{classGroup.class_name}</p>
                    <div className="flex flex-wrap gap-2">
                      {classGroup.sections.map((sec: any) => (
                        <button
                          key={sec.id}
                          onClick={() => setFormData({ ...formData, classId: sec.id })}
                          className={`px-4 py-2 rounded-lg border text-xs font-bold transition-all ${
                            formData.classId === sec.id
                              ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/20'
                              : 'bg-white border-slate-300 text-slate-600 hover:border-blue-400'
                          }`}
                        >
                          Sec {sec.section}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PARENT INFO */}
        {step === 3 && (
          <div className="space-y-5">
            <FormInput 
              label="Parent Name" 
              icon={<User size={18} className="text-slate-400" />} 
              value={formData.parentName} 
              onChange={(e: any) => setFormData({ ...formData, parentName: e.target.value })} 
              placeholder="Full Name" 
            />
            <FormInput 
              label="Parent Email" 
              type="email"
              icon={<Mail size={18} className="text-slate-400" />} 
              value={formData.parentEmail} 
              onChange={(e: any) => setFormData({ ...formData, parentEmail: e.target.value })} 
              placeholder="email@example.com" 
            />
            <FormInput 
              label="Parent Phone" 
              type="tel"
              icon={<Phone size={18} className="text-slate-400" />} 
              value={formData.parentPhone} 
              onChange={(e: any) => setFormData({ ...formData, parentPhone: e.target.value })} 
              placeholder="+91 00000 00000" 
            />
          </div>
        )}

      </div>

      {/* FIXED NAVIGATION FOOTER */}
      <div className="fixed bottom-0 left-0 right-0 md:pl-72 p-4 bg-white border-t border-slate-200 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)] z-40">
        <div className="max-w-3xl mx-auto flex gap-3">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-black uppercase text-[10px] tracking-widest transition-colors border border-slate-200"
            >
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={loading}
            className="flex-1 h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-widest transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin h-4 w-4" />
            ) : (
              <>
                <span>{step === 3 ? (editId ? 'Update Profile' : 'Finish Enrollment') : 'Next Step'}</span>
                {step !== 3 && <Check size={14} />}
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}

// --- REUSABLE FORM INPUT COMPONENT ---
function FormInput({ label, icon, ...props }: any) {
  return (
    <div>
      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">{label} *</label>
      <div className="flex items-center bg-slate-50 rounded-xl border border-slate-200 px-4 focus-within:ring-2 focus-within:ring-blue-500/10 focus-within:border-blue-500 transition-all">
        {icon}
        <input 
          className="flex-1 p-3 bg-transparent outline-none font-bold text-sm text-slate-800 placeholder:text-slate-300" 
          {...props} 
        />
      </div>
    </div>
  );
}