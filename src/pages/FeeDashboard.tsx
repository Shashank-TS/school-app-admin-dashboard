import React, { useEffect, useState, useMemo } from 'react';
import { Wallet, AlertCircle, CheckCircle2, Receipt, Search, Loader2, BookOpen, Calendar, X, History, GraduationCap } from 'lucide-react';
import { api } from '../api/client';

const generateYears = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let i = currentYear - 4; i <= currentYear + 2; i++) {
    years.push(`${i}-${(i + 1).toString().slice(-2)}`);
  }
  return years.reverse();
};

export default function FeeDashboard() {
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [schoolKpis, setSchoolKpis] = useState({ total_expected: 0, total_collected: 0, total_outstanding: 0 });
  
  // Filter States
  const availableYears = useMemo(() => generateYears(), []);
  const [selectedYear, setSelectedYear] = useState<string>(availableYears[availableYears.indexOf('2024-25') !== -1 ? availableYears.indexOf('2024-25') : 0]);
  
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  
  // Student States
  const [students, setStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal States
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [studentPayments, setStudentPayments] = useState<any[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  const formatINR = (amount: number) => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  // --- DYNAMIC CLASS METRICS CALCULATOR ---
  const classKpis = useMemo(() => {
    if (!students || students.length === 0) return { total_collected: 0, total_outstanding: 0 };
    return students.reduce((acc, student) => {
      acc.total_collected += Number(student.total_paid) || 0;
      acc.total_outstanding += Number(student.balance_due) || 0;
      return acc;
    }, { total_collected: 0, total_outstanding: 0 });
  }, [students]);

  const activeKpis = selectedClass ? classKpis : schoolKpis;
  const activeKpiTitle = selectedClass ? "Class Overview" : "School Overview";

  // 1. Fetch Main Dashboard KPIs & Flatten Classes
  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      // Note the exact parameter name: academicYear
      const res = await api.get('/admin/finance-dashboard', {
        params: { academicYear: selectedYear }
      }).catch(() => ({ data: null }));
      
      if (res.data && res.data.kpis) {
        setSchoolKpis({
          total_expected: Number(res.data.kpis.total_expected) || 0,
          total_collected: Number(res.data.kpis.total_collected) || 0,
          total_outstanding: Number(res.data.kpis.total_outstanding) || 0,
        });
        
        if (!selectedYear && res.data.academicYear) {
            setSelectedYear(res.data.academicYear);
        }
      }
      
      // Fetch and flatten classes exactly like the RN app
      const classRes = await api.get('/admin/classes'); 
      if (classRes.data) {
        const rawClasses = Array.isArray(classRes.data) ? classRes.data : (classRes.data.data || []);
        const flatClasses: any[] = [];
        
        rawClasses.forEach((group: any) => {
          if (group.sections && Array.isArray(group.sections)) {
            group.sections.forEach((sec: any) => {
              if (sec.id) {
                flatClasses.push({
                  id: sec.id,
                  name: group.class_name || group.name || 'Unknown Class', 
                  section: sec.section || ''
                });
              }
            });
          } else if (group.id) {
            flatClasses.push({
              id: group.id,
              name: group.name || group.class_name || 'Unknown Class',
              section: group.section || ''
            });
          }
        });
        setClasses(flatClasses);
      }
    } catch (error) {
      console.error("Finance Page Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
      fetchFinanceData(); 
  }, [selectedYear]);

  // 2. Fetch Students when Class OR Year is changed
  useEffect(() => {
    if (!selectedClass) {
      setStudents([]); // Clear roster when showing school overview
      return;
    }
    const fetchStudents = async () => {
      try {
        // Note the exact parameter names: classId and academicYear
        const res = await api.get('/admin/fees/students', {
            params: { classId: selectedClass, academicYear: selectedYear }
        });
        if (res.data) {
           const studentList = Array.isArray(res.data) ? res.data : (res.data.data || []);
           setStudents(studentList);
        }
      } catch (e) {
        console.error("Error fetching students:", e);
      }
    };
    fetchStudents();
  }, [selectedClass, selectedYear]);

  // 3. Open Modal and Fetch Payments
  const openStudentModal = async (student: any) => {
    setSelectedStudent(student);
    setPaymentsLoading(true);
    setStudentPayments([]); 
    
    const studentId = student.id || student.student_id;
    try {
      const res = await api.get(`/admin/fees/student-payments/${studentId}`);
      if (res.data) {
        const payList = Array.isArray(res.data) ? res.data : (res.data.data || []);
        const sortedPayments = payList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setStudentPayments(sortedPayments.slice(0, 5));
      }
    } catch (e) {
      console.error("Error fetching payments:", e);
    } finally {
      setPaymentsLoading(false);
    }
  };

  const filteredStudents = students.filter(s => 
    (s.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.roll_no || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Fee Manager</h2>
          <p className="text-slate-500 font-medium">{activeKpiTitle}</p>
        </div>
        
        {/* Filters Group */}
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 w-full md:w-auto">
          {/* Class Filter */}
          <div className="relative flex-1 md:w-56">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <BookOpen size={18} className="text-slate-400" />
            </div>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-700 font-bold py-3 pl-10 pr-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="">All Classes (School Overview)</option>
              {classes.map((c, index) => (
                <option key={c.id || `class-${index}`} value={c.id}>
                  {c.name} {c.section ? `- ${c.section}` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Year Filter */}
          <div className="relative flex-1 md:w-40">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Calendar size={18} className="text-slate-400" />
            </div>
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-700 font-bold py-3 pl-10 pr-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              {availableYears.map(yr => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin text-blue-600 h-8 w-8" />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl shadow-sm">
              <div className="p-3 bg-emerald-100 rounded-2xl inline-block mb-4">
                <Wallet size={24} className="text-emerald-600" />
              </div>
              <p className="text-emerald-700 text-xs font-bold uppercase tracking-wider mb-1">Total Collected</p>
              <h4 className="text-3xl font-black text-emerald-600">{formatINR(activeKpis.total_collected)}</h4>
            </div>

            <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl shadow-sm">
              <div className="p-3 bg-rose-100 rounded-2xl inline-block mb-4">
                <AlertCircle size={24} className="text-rose-600" />
              </div>
              <p className="text-rose-700 text-xs font-bold uppercase tracking-wider mb-1">Outstanding</p>
              <h4 className="text-3xl font-black text-rose-600">{formatINR(activeKpis.total_outstanding)}</h4>
            </div>
          </div>

          {/* Student Roster */}
          {selectedClass && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mt-8">
              <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="text-xl font-black text-slate-800">Student Roster</h3>
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 w-full sm:w-64 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                  <Search size={18} className="text-slate-400 mr-2" />
                  <input 
                    type="text" 
                    placeholder="Search by name or roll no..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent outline-none flex-1 text-sm font-medium"
                  />
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                      <th className="p-4 border-b border-slate-200">Status</th>
                      <th className="p-4 border-b border-slate-200">Student</th>
                      <th className="p-4 border-b border-slate-200 text-right">Balance Due</th>
                      <th className="p-4 border-b border-slate-200 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-slate-500 font-medium">
                          No students assigned to this class for {selectedYear}.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student, index) => {
                        const studentId = student.id || student.student_id;
                        const hasInvoice = student.invoice_status != null; 
                        const balanceDue = Number(student.balance_due) || 0;
                        const isCleared = hasInvoice && balanceDue <= 0;
                        const noInvoice = !hasInvoice;

                        return (
                          <tr key={studentId || `student-${index}`} className="hover:bg-slate-50 border-b border-slate-100 last:border-0 transition-colors">
                            <td className="p-4 w-16">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                noInvoice ? 'bg-zinc-100 text-zinc-400' :
                                isCleared ? 'bg-emerald-100 text-emerald-600' : 
                                'bg-rose-100 text-rose-600'
                              }`}>
                                {noInvoice ? <Receipt size={18} /> : isCleared ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                              </div>
                            </td>
                            <td className="p-4">
                              <p className="font-bold text-slate-900">{student.full_name || 'Unknown Student'}</p>
                              <p className="text-xs font-bold text-slate-400">Roll No: {student.roll_no || 'N/A'}</p>
                            </td>
                            <td className="p-4 text-right">
                               {noInvoice ? (
                                 <span className="text-slate-400 font-bold text-sm">Not Billed</span>
                               ) : (
                                 <span className={`font-black text-lg ${isCleared ? 'text-emerald-600' : 'text-rose-600'}`}>
                                   {isCleared ? 'Cleared' : formatINR(balanceDue)}
                                 </span>
                               )}
                            </td>
                            <td className="p-4 text-right">
                              <button 
                                onClick={() => openStudentModal(student)}
                                className="text-blue-600 hover:text-blue-800 font-bold text-sm inline-flex items-center transition-colors px-4 py-2 bg-blue-50 rounded-lg hover:bg-blue-100"
                              >
                                <History size={16} className="mr-2" /> Details
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* PAYMENT HISTORY MODAL */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 duration-300 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-black text-slate-900">Fee Details</h3>
                <button onClick={() => setSelectedStudent(null)} className="p-2 bg-slate-200 hover:bg-slate-300 rounded-full transition-colors">
                  <X size={18} className="text-slate-600" />
                </button>
              </div>

              <div className="flex items-center mt-2">
                 <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mr-4 shrink-0">
                    <GraduationCap size={28} className="text-blue-600" />
                 </div>
                 <div>
                    <h4 className="font-bold text-xl text-slate-900">{selectedStudent.full_name}</h4>
                    <p className="text-sm font-medium text-slate-500 mt-1">
                      Balance Due: <span className={`font-bold ${(Number(selectedStudent.balance_due) || 0) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {formatINR(Number(selectedStudent.balance_due) || 0)}
                      </span>
                    </p>
                 </div>
              </div>
            </div>

            {/* Modal Body: Payment History */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center">
                 <History size={14} className="mr-2" /> Recent Transactions
              </h5>
              
              {paymentsLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 size={32} className="animate-spin text-blue-600" />
                </div>
              ) : studentPayments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10">
                   <Receipt size={48} className="text-slate-200" />
                   <p className="text-sm font-medium text-slate-500 mt-4">No payment history found.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {studentPayments.map((payment, idx) => {
                      const isCash = !payment.payment_method || payment.payment_method.toUpperCase() === 'CASH';
                      
                      return (
                        <div key={payment.id || `pay-${idx}`} className="flex justify-between items-center p-4 rounded-2xl border border-slate-100 bg-slate-50">
                          <div className="flex-1">
                            <p className="font-bold text-slate-900 mb-1">
                              {new Date(payment.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                            
                            <div className="mb-3 space-y-1">
                              {!isCash ? (
                                <>
                                  <p className="text-[10px] uppercase font-bold text-slate-400">
                                    PAY ID: <span className="text-slate-700">{payment.razorpay_payment_id || 'N/A'}</span>
                                  </p>
                                  <p className="text-[10px] uppercase font-bold text-slate-400">
                                    ORD ID: <span className="text-slate-700">{payment.razorpay_order_id || 'N/A'}</span>
                                  </p>
                                </>
                              ) : (
                                <p className="text-[10px] uppercase font-bold text-slate-400">
                                  REF ID: <span className="text-slate-700">{payment.transaction_reference || payment.id || 'N/A'}</span>
                                </p>
                              )}
                            </div>
                            
                            <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${isCash ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                              {isCash ? '💵 Cash Payment' : '📱 Online Payment'}
                            </span>
                          </div>

                          <div className="text-right pl-4">
                            <p className="font-black text-xl text-slate-900">
                              +{formatINR(payment.amount)}
                            </p>
                          </div>
                        </div>
                      );
                  })}
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}