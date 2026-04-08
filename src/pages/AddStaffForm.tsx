import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Mail, User, Phone, Briefcase, ArrowLeft,
  CheckCircle2, GraduationCap, X, Check, Loader2
} from 'lucide-react';
import { api } from '../api/client';

// --- Sub-Components ---
function ProgressBar({ currentStep, totalSteps }: { currentStep: number, totalSteps: number }) {
  const progress = (currentStep / totalSteps) * 100;
  return (
    <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${progress}%` }} />
    </div>
  );
}

function FormInput({ label, icon, ...props }: any) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 ml-1 block text-[10px] font-black uppercase tracking-widest text-slate-500">
        {label}
      </label>
      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-0.5 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
        <div className="mr-2.5">{icon}</div>
        <input
          className="flex-1 bg-transparent p-2 text-sm font-bold text-slate-900 outline-none placeholder:text-slate-400"
          {...props}
        />
      </div>
    </div>
  );
}

export default function AddStaffForm() {
  const { state } = useLocation();
  const navigate = useNavigate();
  
  const role = state?.role || 'TEACHER';
  const editId = state?.editId;
  const type = role; 

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    roleType: '',
    specialization: '',
    profile_url: null as string | null,
    classTeacherOf: [] as string[],
    assignments: [] as {
      classId: string;
      className: string;
      section: string;
      subjects: string[];
    }[],
  });

  const [availableClasses, setAvailableClasses] = useState<any[]>([]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState([]);
  
  // Web specific photo handling
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [localPhotoFile, setLocalPhotoFile] = useState<File | null>(null);

  // LOGIC PRESERVED: Sync profile url
  useEffect(() => {
    if (formData?.profile_url) setSelectedPhoto(formData.profile_url);
  }, [formData?.profile_url]);

  // LOGIC PRESERVED: Fetch Available Classes & Workload Classes
  useEffect(() => {
    const fetchClassesData = async () => {
      if (role?.toString().toUpperCase() === 'TEACHER') {
        try {
          const availableRes = await api.get(`/principal/available-classes${editId ? `?excludeUserId=${editId}` : ''}`);
          setAvailableClasses(availableRes.data);

          const classRes = await api.get('/admin/classes');
          setClasses(classRes.data);
        } catch (e) {
          console.error("Fetch Error:", e);
        }
      }
    };
    fetchClassesData();
  }, [role, editId]);

  // LOGIC PRESERVED: Load Existing Staff Data
  useEffect(() => {
    if (editId) {
      const loadStaffData = async () => {
        try {
          setLoading(true);
          const res = await api.get(`/principal/staff/${editId}`);
          setFormData(res.data);
        } catch (e) {
          alert('Staff record not found.');
        } finally {
          setLoading(false);
        }
      };
      loadStaffData();
    }
  }, [editId]);

  // LOGIC PRESERVED: Handle Web Image Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLocalPhotoFile(file);
      setLocalPhotoUri(URL.createObjectURL(file));
    }
  };

  const handleRemovePhoto = () => {
    setLocalPhotoFile(null);
    setLocalPhotoUri(null);
    setFormData({ ...formData, profile_url: null });
  };

  // LOGIC PRESERVED: Toggle Class Teacher Role
  const toggleClassTeacherRole = (classId: string) => {
    setFormData(prev => {
      const isSelected = prev.classTeacherOf.includes(classId);
      const updated = isSelected 
        ? prev.classTeacherOf.filter(id => id !== classId)
        : [...prev.classTeacherOf, classId];
      return { ...prev, classTeacherOf: updated };
    });
  };

  // LOGIC PRESERVED: Toggle Subject Assignment Matrix
  const toggleSubjectForSection = (uniqueClassId: string, className: string, sectionName: string, subjectName: string) => {
    setFormData((prev) => {
      const existing = prev.assignments.find((a) => a.classId === uniqueClassId);

      if (existing) {
        const isSelected = existing.subjects.includes(subjectName);
        const updatedSubjects = isSelected
          ? existing.subjects.filter((s) => s !== subjectName)
          : [...existing.subjects, subjectName];

        if (updatedSubjects.length === 0) {
          return { 
            ...prev, 
            assignments: prev.assignments.filter((a) => a.classId !== uniqueClassId) 
          };
        }

        return {
          ...prev,
          assignments: prev.assignments.map((a) =>
            a.classId === uniqueClassId ? { ...a, subjects: updatedSubjects } : a
          ),
        };
      } else {
        return {
          ...prev,
          assignments: [
            ...prev.assignments,
            { classId: uniqueClassId, className: className, section: sectionName, subjects: [subjectName] },
          ],
        };
      }
    });
  };

  // LOGIC PRESERVED: Fetch Subjects
  useEffect(() => {
    const fetchData = async () => {
      if (role?.toString().toUpperCase() === 'TEACHER') {
        try {
          const [classRes, subRes] = await Promise.all([api.get('/admin/classes'), api.get('/admin/subjects/all')]);
          setClasses(classRes.data);
          setSubjects(subRes.data);
        } catch (e) { console.error(e); }
      }
    };
    fetchData();
  }, [role]);

  // LOGIC PRESERVED: Form Submission & Upload
  const handleSubmit = async () => {
    setLoading(true);
    try {
      let finalProfileUrl = formData.profile_url;
      
      if (localPhotoFile) {
        const formDataFile = new FormData();
        formDataFile.append('file', localPhotoFile);
        if (formData.profile_url) formDataFile.append('oldUrl', formData.profile_url);
        
        const uploadRes = await api.post("/principal/staff/upload-photo", formDataFile, { 
          headers: { 'Content-Type': 'multipart/form-data' } 
        });
        finalProfileUrl = uploadRes.data.url;
      }

      const payload = { ...formData, profile_url: finalProfileUrl, role: type };
      
      if (editId) {
        await api.put(`/principal/staff/${editId}`, payload);
      } else {
        await api.post('/principal/add-staff', payload);
      }
      
      alert('Profile saved successfully!');
      navigate(-1);
    } catch (err) { 
      alert('Failed to save record. Check console.'); 
      console.error(err);
    } finally { 
      setLoading(false); 
    }
  };

  // LOGIC PRESERVED: Step Validation
  const nextStep = () => {
    if (step === 1 && (!formData.name || !formData.email)) return alert('Please fill name and email.');
    setStep(step + 1);
  };

  return (
    <div className="max-w-3xl mx-auto pb-24 space-y-5">
      
      {/* HEADER SECTION */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
        <div className="flex items-center w-full justify-between mb-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-50 rounded-full transition-colors -ml-2">
            <ArrowLeft size={20} className="text-slate-700" />
          </button>
          <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900">
            Enroll {type === 'TEACHER' ? 'Teacher' : 'Staff'}
          </h2>
          <div className="w-8" />
        </div>
        <ProgressBar currentStep={step} totalSteps={type === 'TEACHER' ? 3 : 2} />
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* STEP 1: BASIC INFO */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <h3 className="text-2xl font-black text-slate-900 mb-4">Personal Details</h3>
            
            <div className="flex flex-col items-center mb-6">
              <div className="relative">
                <label className="w-24 h-24 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden cursor-pointer hover:bg-slate-100 transition-colors">
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  {localPhotoUri || formData.profile_url ? (
                    <img src={localPhotoUri || formData.profile_url!} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User size={28} className="text-slate-400" />
                  )}
                </label>
                {(localPhotoUri || formData.profile_url) && (
                  <button onClick={handleRemovePhoto} className="absolute -top-1 -right-1 bg-red-500 w-7 h-7 rounded-full flex items-center justify-center border-[3px] border-white shadow-sm hover:bg-red-600 transition-colors">
                    <X size={12} className="text-white" />
                  </button>
                )}
              </div>
              <span className="text-slate-400 font-black mt-2 text-[10px] uppercase tracking-widest">
                {localPhotoUri ? 'Photo Ready' : 'Upload Profile Photo'}
              </span>
            </div>

            <FormInput label="Full Name *" icon={<User size={16} className="text-slate-400"/>} value={formData.name} onChange={(e: any) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Sarah Jenkins" />
            <FormInput label="Email Address *" icon={<Mail size={16} className="text-slate-400"/>} value={formData.email} onChange={(e: any) => setFormData({ ...formData, email: e.target.value })} type="email" placeholder="sarah@school.com" />
            <FormInput label="Phone Number" icon={<Phone size={16} className="text-slate-400"/>} value={formData.phone} onChange={(e: any) => setFormData({ ...formData, phone: e.target.value })} type="tel" placeholder="+1..." />
          </div>
        )}

        {/* STEP 2: PROFESSIONAL INFO */}
        {step === 2 && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <h3 className="text-2xl font-black text-slate-900 mb-4">
              {role === 'TEACHER' ? 'Teaching Profile' : 'Job Information'}
            </h3>
            
            <FormInput label="Specialization *" icon={<Briefcase size={16} className="text-slate-400"/>} value={formData.specialization} onChange={(e: any) => setFormData({ ...formData, specialization: e.target.value })} placeholder={role === 'TEACHER' ? 'e.g. Pure Mathematics' : 'e.g. Accounts'} />

            {role === 'STAFF' ? (
              <FormInput label="Job Title / Department *" icon={<Briefcase size={16} className="text-slate-400"/>} value={formData.roleType} onChange={(e: any) => setFormData({ ...formData, roleType: e.target.value })} placeholder="e.g. Librarian, Accountant" />
            ) : (
              <div>
                <h4 className="text-xl font-black text-slate-900 mb-1 mt-6">Assign Workload</h4>
                <p className="text-slate-500 mb-4 text-xs font-medium">Select subjects for each assigned section.</p>

                {classes.map((classGroup: any) => (
                  <div key={classGroup.class_name} className="mb-5">
                    <h5 className="text-slate-500 mb-2 ml-1 text-[10px] font-black uppercase tracking-widest">{classGroup.class_name}</h5>
                    
                    {classGroup.sections.map((sec: any) => {
                      const assignment = formData.assignments.find((a) => a.classId === sec.id);

                      return (
                        <div key={sec.id} className="mb-3 rounded-2xl border border-slate-200 p-4 shadow-sm bg-white">
                          <div className="mb-3 flex items-center">
                            <div className="mr-2.5 rounded-lg p-2 bg-blue-50 text-blue-600">
                              <GraduationCap size={14} />
                            </div>
                            <span className="flex-1 font-black uppercase text-xs tracking-tighter text-slate-900">Section {sec.section}</span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {classGroup.class_subjects?.map((subName: string) => {
                              const isSelected = assignment?.subjects.includes(subName);
                              const isTaken = sec.taken_subjects?.includes(subName) && !isSelected;

                              return (
                                <button
                                  key={subName}
                                  disabled={isTaken}
                                  onClick={() => toggleSubjectForSection(sec.id, classGroup.class_name, sec.section, subName)}
                                  className={`px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center transition-all ${
                                    isSelected 
                                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm' 
                                      : isTaken 
                                        ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed' 
                                        : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-white hover:border-blue-300'
                                  }`}
                                >
                                  {subName}
                                  {isTaken && <div className="ml-1.5 w-1.5 h-1.5 rounded-full bg-slate-400" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: PREVIEW */}
        {step === 3 && role === 'TEACHER' && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <h3 className="text-2xl font-black text-slate-900 mb-4">Review Details</h3>
            
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center mb-6">
              <div className="mr-4 h-12 w-12 overflow-hidden rounded-xl shadow-sm bg-blue-50 border border-slate-100 flex items-center justify-center shrink-0">
                {localPhotoUri || formData.profile_url ? (
                  <img src={localPhotoUri || formData.profile_url} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <User size={20} className="text-blue-600" />
                )}
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-900 leading-tight">{formData.name}</h4>
                <p className="text-xs font-medium text-slate-500 mt-0.5">{formData.email}</p>
              </div>
            </div>

            <h4 className="ml-1 text-base font-black uppercase tracking-tighter text-slate-900 mb-2 mt-6">Workload Summary</h4>
            {formData.assignments.length === 0 ? (
              <p className="ml-1 italic text-red-500 font-bold text-xs">No subjects assigned yet.</p>
            ) : (
              formData.assignments.map((assign, idx) => (
                <div key={idx} className="mb-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-black text-blue-600 uppercase text-xs tracking-wider">{assign.className} - {assign.section}</span>
                    <span className="bg-blue-50 px-2 py-0.5 rounded-md text-[9px] font-black text-blue-600 uppercase">{assign.subjects.length} Subjects</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {assign.subjects.map((s) => (
                      <span key={s} className="bg-slate-50 rounded-md px-2 py-1 border border-slate-100 text-[10px] font-bold uppercase text-slate-600">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}

            <h4 className="ml-1 text-base font-black uppercase tracking-tighter text-slate-900 mt-8 mb-1">Assign as Class Teacher</h4>
            <p className="ml-1 mb-3 text-xs font-medium text-slate-500">Select one or more classes where this teacher will act as the primary Class Teacher.</p>

            <div className="space-y-2">
              {availableClasses.map((cl) => {
                const isSelected = formData.classTeacherOf.includes(cl.id);
                return (
                  <button
                    key={cl.id}
                    onClick={() => toggleClassTeacherRole(cl.id)}
                    className={`w-full rounded-xl border p-4 flex items-center justify-between transition-all ${
                      isSelected 
                        ? 'bg-blue-50 border-blue-600 shadow-sm' 
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`font-black uppercase text-[10px] tracking-wider ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>
                      {cl.name} - Section {cl.section}
                    </span>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                    }`}>
                      {isSelected && <Check size={12} className="text-white" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="fixed bottom-0 left-0 right-0 md:pl-64 p-3 sm:p-4 bg-white border-t border-slate-200 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-40">
        <div className="max-w-3xl mx-auto flex gap-3">
          {step > 1 && (
            <button 
              onClick={() => setStep(step - 1)} 
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black uppercase text-xs rounded-xl h-12 transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={step === 3 || (type === 'STAFF' && step === 2) ? handleSubmit : nextStep}
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-xs rounded-xl h-12 shadow-md shadow-blue-500/20 flex items-center justify-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="animate-spin text-white h-5 w-5" /> : (
              step === 3 || (type === 'STAFF' && step === 2) ? 'Complete Enrollment' : 'Next Step'
            )}
          </button>
        </div>
      </div>

    </div>
  );
}