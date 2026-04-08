import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Briefcase, ArrowLeft } from "lucide-react";

export default function AddStaffSelect() {
  const navigate = useNavigate();

  // LOGIC: Exact routing logic preserved, passing the role parameter to the next screen
  const handleSelect = (role: 'TEACHER' | 'STAFF') => {
    navigate("/add-staff-form", { state: { role } });
  };

  return (
    <div className="max-w-3xl mx-auto pb-10 space-y-8 animate-in fade-in duration-300">
      
      {/* HEADER */}
      <div className="bg-white p-6 sm:p-10 rounded-[32px] border border-slate-200 shadow-sm">
        <button 
          onClick={() => navigate(-1)} 
          className="mb-8 p-3 bg-slate-50 hover:bg-slate-100 rounded-full inline-block transition-colors border border-slate-100"
        >
          <ArrowLeft size={24} className="text-slate-700" />
        </button>
        <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">
          Enroll Staff
        </h2>
        <p className="text-slate-500 font-medium mt-2 text-lg">
          Select the type of staff member you want to enroll in the system.
        </p>
      </div>

      {/* SELECTION CARDS */}
      <div className="space-y-4">
        <RoleCard 
          title="Teacher" 
          desc="Educators for classes and subjects" 
          icon={<GraduationCap size={32} className="text-blue-600" />} 
          onPress={() => handleSelect('TEACHER')}
        />

        <RoleCard 
          title="Support Staff" 
          desc="Accountants, Librarians, Office Staff" 
          icon={<Briefcase size={32} className="text-slate-600" />} 
          onPress={() => handleSelect('STAFF')}
        />
      </div>

    </div>
  );
}

// Reusable Web-Optimized Card Component
function RoleCard({ title, desc, icon, onPress }: { title: string, desc: string, icon: React.ReactNode, onPress: () => void }) {
  return (
    <button 
      onClick={onPress}
      className="w-full bg-white border border-slate-200 hover:border-blue-300 p-6 sm:p-8 rounded-[40px] flex items-center shadow-sm hover:shadow-md hover:bg-slate-50/50 transition-all text-left group"
    >
      <div className="bg-slate-50 group-hover:bg-white p-5 rounded-[24px] mr-6 shadow-sm border border-slate-100 transition-colors">
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight group-hover:text-blue-700 transition-colors">
          {title}
        </h3>
        <p className="text-slate-500 font-medium mt-1">
          {desc}
        </p>
      </div>
    </button>
  );
}