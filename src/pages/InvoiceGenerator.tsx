import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, GraduationCap, FileText, Zap, Loader2 } from "lucide-react";
import { api } from "../api/client";

export default function InvoiceGenerator() {
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Accordion State
  const [expandedClass, setExpandedClass] = useState<string | null>(null);
  
  // Fee Template Preview State
  const [feeTemplate, setFeeTemplate] = useState<any[] | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  
  // Generator State
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [dueDate, setDueDate] = useState('2025-06-01'); // Simple string for now
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);

  // --- LOGIC: Fetch Classes ---
  const fetchClasses = async () => {
    try {
      const res = await api.get("/admin/classes");
      setClasses(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load classes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchClasses(); 
  }, []);

  // --- LOGIC: Generate Bulk Invoices ---
  const handleGenerate = async (sectionId: string, sectionName: string) => {
    const isConfirmed = window.confirm(
      `Generate Invoices\n\nAre you sure you want to generate bills for all students in Section ${sectionName}?`
    );
    
    if (isConfirmed) {
      setGeneratingFor(sectionId);
      try {
        const res = await api.post('/fees/generate-bulk-invoices', {
          class_id: sectionId,
          academic_year: academicYear,
          due_date: dueDate
        });
        alert(`Complete: ${res.data.message || 'Invoices generated successfully'}`);
      } catch (err: any) {
        alert(`Generation Failed: ${err.response?.data?.message || "An error occurred."}`);
        console.error(err);
      } finally {
        setGeneratingFor(null);
      }
    }
  };

  // --- LOGIC: Toggle Accordion & Fetch Template ---
  const toggleClass = async (classId: string) => {
    // If closing the accordion
    if (expandedClass === classId) {
      setExpandedClass(null);
      setFeeTemplate(null);
      return;
    }

    // If opening the accordion
    setExpandedClass(classId);
    setFeeTemplate(null);
    setLoadingTemplate(true);

    try {
      const res = await api.get(`/fees/class-fees?class_id=${classId}&academic_year=${academicYear}`);
      setFeeTemplate(res.data);
    } catch (err) {
      console.error("Failed to fetch fee template", err);
      setFeeTemplate([]); // Set to empty array to show "Not found" UI
    } finally {
      setLoadingTemplate(false);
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
    <div className="max-w-4xl mx-auto pb-24 space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Generate Bills</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-0.5">
            Bulk Invoice Creator
          </p>
        </div>
        <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
          <FileText size={20} className="text-blue-600" />
        </div>
      </div>

      {/* GLOBAL CONFIG */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">
            Academic Year
          </label>
          <input 
            type="text"
            value={academicYear} 
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>
        <div className="flex-1">
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">
            Due Date (YYYY-MM-DD)
          </label>
          <input 
            type="text"
            value={dueDate} 
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>
      </div>

      {/* LIST OF CLASSES */}
      <div className="space-y-6">
        {classes.map((classGroup: any) => (
          <div key={classGroup.class_name} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-4 ml-1">
              {classGroup.class_name}
            </h3>
            
            <div className="space-y-3">
              {classGroup.sections.map((sec: any) => {
                const isExpanded = expandedClass === sec.id;

                return (
                  <div key={sec.id} className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-slate-50/50">
                    
                    <button 
                      onClick={() => toggleClass(sec.id)}
                      className={`w-full flex items-center justify-between p-4 transition-colors ${
                        isExpanded ? 'bg-blue-50/50 border-b border-blue-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center flex-1">
                        <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm mr-3">
                          <GraduationCap size={16} className="text-blue-600" />
                        </div>
                        <span className="font-bold text-slate-900 text-sm">Section {sec.section}</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className={`px-2.5 py-1 rounded-md ${sec.student_count > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500'}`}>
                          <span className="text-[10px] font-black uppercase tracking-wider">
                            {sec.student_count} Students
                          </span>
                        </div>
                        {isExpanded ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
                      </div>
                    </button>

                    {/* THE INVOICE GENERATOR PANEL */}
                    {isExpanded && (
                      <div className="p-5 bg-white">
                        <p className="text-center mb-5 text-sm font-medium text-slate-600">
                          This will generate individual bills for all <strong className="text-slate-900">{sec.student_count}</strong> students using the Master Fee Template for <strong className="text-slate-900">{academicYear}</strong>.
                        </p>

                        {/* --- FEE STRUCTURE PREVIEW --- */}
                        {loadingTemplate ? (
                          <div className="flex justify-center mb-5">
                            <Loader2 className="animate-spin text-blue-600 h-6 w-6" />
                          </div>
                        ) : feeTemplate && feeTemplate.length > 0 ? (
                          <div className="w-full mb-6 bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-900 mb-3">
                              Fee Structure Preview
                            </h4>
                            
                            <div className="space-y-2">
                              {feeTemplate.map((fee, idx) => (
                                <div key={idx} className="flex justify-between items-center py-1.5 border-b border-slate-200/60 last:border-0">
                                  <span className="text-xs font-medium text-slate-600">{fee.category_name}</span>
                                  <span className="text-xs font-bold text-slate-900">₹{parseFloat(fee.amount).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                            
                            <div className="flex justify-between items-center pt-3 mt-2 border-t border-slate-200">
                              <span className="font-black text-blue-600 text-[10px] uppercase tracking-widest">Total</span>
                              <span className="font-black text-blue-600 text-base">
                                ₹{feeTemplate.reduce((sum, f) => sum + parseFloat(f.amount || 0), 0).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full mb-6 bg-red-50 border border-red-100 p-4 rounded-xl flex flex-col items-center">
                            <span className="text-red-600 font-black text-[10px] uppercase tracking-widest">No Template Found</span>
                            <span className="text-red-500 text-xs mt-1 text-center font-medium">
                              Please set up the fees in the Fee Manager for {academicYear} first.
                            </span>
                          </div>
                        )}
                        {/* --- END PREVIEW --- */}

                        <button 
                          disabled={generatingFor === sec.id || sec.student_count === 0 || !feeTemplate || feeTemplate.length === 0}
                          onClick={() => handleGenerate(sec.id, sec.section)}
                          className={`w-full h-12 rounded-xl flex items-center justify-center transition-all ${
                            sec.student_count === 0 || !feeTemplate || feeTemplate.length === 0
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20'
                          }`}
                        >
                          {generatingFor === sec.id ? (
                            <Loader2 className="animate-spin h-5 w-5" />
                          ) : (
                            <>
                              <Zap size={16} className={`mr-2 ${sec.student_count === 0 || !feeTemplate || feeTemplate.length === 0 ? "text-slate-400" : "text-white"}`} />
                              <span className="font-black uppercase tracking-wider text-[11px]">
                                {sec.student_count === 0 ? "No Students to Bill" : "Launch Batch Generation"}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                    
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}