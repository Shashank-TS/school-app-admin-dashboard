import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Check, GraduationCap, School, UserCheck, Loader2 } from 'lucide-react';

export default function PromoteStudents() {
  const [classes, setClasses] = useState<any[]>([]);
  
  // Selection States
  const [sourceClass, setSourceClass] = useState<string | null>(null); 
  const [targetClass, setTargetClass] = useState<string | null>(null); 
  const [students, setStudents] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [academicYear, setAcademicYear] = useState("2025-26");

  // Loading States
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Fetch Classes on Mount
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await api.get('/admin/classes');
        setClasses(res.data);
      } catch (err) {
        console.error("Fetch Error:", err);
      }
    };
    fetchClasses();
  }, []);

  // 2. Fetch Students when Source is selected
  const handleSelectSource = async (sectionId: string) => {
    setSourceClass(sectionId);
    setTargetClass(null); // Reset target if they change source
    setLoadingStudents(true);
    try {
      const res = await api.get(`/admin/classes/${sectionId}/students`);
      setStudents(res.data);
      setSelectedIds(res.data.map((s: any) => s.id)); // Auto-select all by default
    } catch (err) {
      alert("Failed to load students for this class.");
    } finally {
      setLoadingStudents(false);
    }
  };

  // 3. Toggle Individual Student
  const toggleStudent = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // 4. Handle Promotion API Call
  const handlePromote = async () => {
    if (!targetClass) return alert("Please select the destination class.");
    if (selectedIds.length === 0) return alert("Please select at least one student.");

    if (window.confirm(`Promoting ${selectedIds.length} students. They will be moved to the new section immediately. Continue?`)) {
      setIsSubmitting(true);
      try {
        await api.post('/admin/promote-students', {
          studentIds: selectedIds,
          targetClassId: targetClass,
          academicYear: academicYear
        });
        
        // Refresh the source class to show the students have moved
        handleSelectSource(sourceClass!);
        setTargetClass(null);
        alert("Students promoted successfully!");
        
      } catch (e) {
        alert("Promotion failed. Check console.");
        console.error(e);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="space-y-8 pb-32 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-3xl font-black text-slate-900">Student Promotion</h2>
        <p className="text-slate-500 font-medium mt-1">Shift students to the next academic grade</p>
      </div>

      {/* Step 1: Target Academic Year */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">Set Target Academic Year</p>
        <div className="flex flex-wrap gap-3">
          {["2025-26", "2026-27"].map((year) => (
            <button
              key={year}
              onClick={() => setAcademicYear(year)}
              className={`px-6 py-3 rounded-xl font-bold transition-all border ${
                academicYear === year 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20' 
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>
        
      {/* Step 2: Source Class Picker */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">1. Select Source Section</p>
        <div className="flex flex-wrap gap-3">
          {classes.map((cls) => (
            cls.sections.map((sec: any) => (
              <button
                key={sec.id}
                onClick={() => handleSelectSource(sec.id)}
                className={`px-5 py-3 rounded-xl border flex items-center transition-all ${
                  sourceClass === sec.id 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20' 
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <School size={18} className={sourceClass === sec.id ? 'text-white mr-2' : 'text-blue-600 mr-2'} />
                <span className="font-black text-sm uppercase tracking-wider">
                  {cls.class_name} - {sec.section}
                </span>
              </button>
            ))
          ))}
        </div>
      </div>

      {/* Step 3: Student Selection List */}
      {sourceClass && (
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-2">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">
              2. Select Students ({selectedIds.length})
            </p>
            <button 
              onClick={() => setSelectedIds(selectedIds.length === students.length ? [] : students.map(s => s.id))}
              className="text-blue-600 hover:text-blue-800 text-xs font-black uppercase tracking-wider bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              Toggle All
            </button>
          </div>
          
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
            {loadingStudents ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="animate-spin text-blue-600 h-8 w-8" />
              </div>
            ) : students.length === 0 ? (
              <div className="py-12 text-center text-slate-500 font-medium">
                No students found in this section.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto custom-scrollbar">
                {students.map((student) => {
                  const isSelected = selectedIds.includes(student.id);
                  return (
                    <button
                      key={student.id}
                      onClick={() => toggleStudent(student.id)}
                      className={`w-full flex items-center p-4 transition-colors text-left ${
                        isSelected ? 'bg-blue-50/50 hover:bg-blue-50' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className={`h-6 w-6 rounded-lg flex items-center justify-center border mr-4 shrink-0 transition-colors ${
                        isSelected ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {isSelected && <Check size={14} className="text-white" />}
                      </div>
                      <div className="flex-1">
                        <span className={`block font-bold ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>
                          {student.full_name}
                        </span>
                        <span className="block text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                          Roll No: {student.roll_no}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 4: Target Class Picker */}
      {sourceClass && students.length > 0 && (
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm mb-6">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">3. Select Target Section</p>
          <div className="flex flex-wrap gap-3">
            {classes.map((cls) => (
              // Logic: Filter out the exact source class so they don't promote to the same spot
              cls.sections.filter((s: any) => s.id !== sourceClass).map((sec: any) => (
                <button
                  key={sec.id}
                  onClick={() => setTargetClass(sec.id)}
                  className={`px-5 py-3 rounded-xl border flex items-center transition-all ${
                    targetClass === sec.id 
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-500/20' 
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <GraduationCap size={18} className={targetClass === sec.id ? 'text-white mr-2' : 'text-emerald-600 mr-2'} />
                  <span className="font-black text-sm uppercase tracking-wider">
                    {cls.class_name} - {sec.section}
                  </span>
                </button>
              ))
            ))}
          </div>
        </div>
      )}

      {/* Step 5: Floating Action Button (Sticky Bottom on Web) */}
     {/* Step 5: Floating Action Button (Compact Pill) */}
     {selectedIds.length > 0 && targetClass && (
        <div className="fixed bottom-6 right-6 md:right-10 z-50 animate-in slide-in-from-bottom-10">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-3xl p-3 sm:p-4 flex items-center gap-4 sm:gap-6">
            
            <div className="hidden sm:block pl-2">
              <span className="block font-black text-slate-900 text-sm leading-tight">Ready to Promote</span>
              <span className="block font-bold text-slate-500 text-xs mt-0.5">
                Moving {selectedIds.length} student{selectedIds.length > 1 ? 's' : ''}
              </span>
            </div>
            
            <button 
              onClick={handlePromote}
              disabled={isSubmitting}
              className={`px-6 sm:px-8 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all ${
                isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/30 text-white'
              }`}
            >
              {isSubmitting ? <Loader2 className="animate-spin text-white h-5 w-5" /> : (
                <>
                  <UserCheck size={18} className="mr-2" />
                  <span className="font-black uppercase tracking-widest text-xs">Promote</span>
                </>
              )}
            </button>
            
          </div>
        </div>
      )}
    </div>
  );
}