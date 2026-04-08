import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Plus, ChevronDown, ChevronRight, User, GraduationCap, 
  Mail, Phone, Hash, MapPin, Calendar, Edit2, Trash2, X, 
  User2, Receipt, Loader2
} from "lucide-react";
import { api } from "../api/client";

export default function ManageStudents() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Accordion & Lazy Loading State
  const [expandedClass, setExpandedClass] = useState<string | null>(null);
  const [studentsByClass, setStudentsByClass] = useState<any>({});
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Modal State
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/classes");
      setClasses(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleClass = async (classId: string) => {
    if (expandedClass === classId) {
      setExpandedClass(null);
      return;
    }
    setExpandedClass(classId);

    if (!studentsByClass[classId]) {
      setLoadingStudents(true);
      try {
        const res = await api.get(`/admin/classes/${classId}/students`);
        setStudentsByClass({ ...studentsByClass, [classId]: res.data });
      } catch (e) {
        console.error("Failed to load students");
      } finally {
        setLoadingStudents(false);
      }
    }
  };

  const openDetails = (student: any) => {
    setSelectedStudent(student);
    setModalVisible(true);
  };

  const handleCall = (phone: string) => phone && (window.location.href = `tel:${phone}`);
  const handleEmail = (email: string) => email && (window.location.href = `mailto:${email}`);

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to permanently delete ${name}? This will also remove the associated parent account.`)) {
      api.delete(`/admin/students/${id}`)
        .then(() => {
          if (expandedClass) {
            setStudentsByClass(prev => ({
              ...prev,
              [expandedClass]: prev[expandedClass].filter((s: any) => s.id !== id)
            }));
          }
          setModalVisible(false);
        })
        .catch((e: any) => {
          console.error("Delete failed", e);
          alert(e.response?.data?.message || "Could not delete student.");
        });
    }
  };

  return (
    <div className="space-y-6 pb-10 max-w-5xl mx-auto">
      
      {/* HEADER */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Students</h2>
          <p className="text-slate-500 font-medium mt-1">Directory by Class</p>
        </div>
        <button 
          onClick={() => navigate("/add-student")}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl transition-colors shadow-lg shadow-blue-500/30 flex items-center"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* DIRECTORY LIST */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
           <Loader2 className="animate-spin text-blue-600 h-10 w-10" />
        </div>
      ) : classes.length === 0 ? (
        <div className="bg-white rounded-[32px] border border-slate-200 p-12 text-center flex flex-col items-center">
          <GraduationCap size={48} className="text-slate-300 mb-4" />
          <h3 className="text-xl font-black text-slate-900">No Classes Found</h3>
          <p className="text-slate-500 mt-2">Add classes first to start enrolling students.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {classes.map((classGroup: any) => (
            <div key={classGroup.class_name}>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">
                {classGroup.class_name}
              </h3>
              
              <div className="space-y-3">
                {classGroup.sections.map((sec: any) => {
                  const isExpanded = expandedClass === sec.id;
                  
                  return (
                    <div key={sec.id} className="bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden">
                      
                      <button 
                        onClick={() => toggleClass(sec.id)}
                        className={`w-full flex items-center justify-between p-5 transition-colors ${
                          isExpanded ? 'bg-blue-50 border-b border-blue-100' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center">
                          <div className="bg-white p-2.5 rounded-xl mr-4 shadow-sm border border-slate-100">
                            <GraduationCap size={20} className="text-blue-600" />
                          </div>
                          <span className="font-bold text-slate-900 text-lg">Section {sec.section}</span>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
                            sec.student_count > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {sec.student_count} Students
                          </span>
                          {isExpanded ? <ChevronDown size={20} className="text-slate-400" /> : <ChevronRight size={20} className="text-slate-400" />}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="bg-white">
                          {loadingStudents ? (
                            <div className="flex justify-center py-8">
                              <Loader2 className="animate-spin text-blue-600" />
                            </div>
                          ) : (!studentsByClass[sec.id] || studentsByClass[sec.id].length === 0) ? (
                            <div className="py-8 text-center text-slate-500 italic font-medium">
                              No students in this section.
                            </div>
                          ) : (
                            <div className="divide-y divide-slate-50">
                              {studentsByClass[sec.id].map((student: any) => (
                                <button 
                                  key={student.id} 
                                  onClick={() => openDetails(student)}
                                  className="w-full flex items-center justify-between p-3 hover:bg-slate-50 transition-colors text-left"
                                >
                                  <div className="flex items-center">
                                    {/* Web-optimized list image size: w-10 h-10 and rounded-full */}
                                    <div className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center mr-4 overflow-hidden shrink-0 border border-blue-100 flex">
                                      {student.profile_url ? (
                                        <img src={student.profile_url} alt={student.full_name} className="w-full h-full object-cover" />
                                      ) : (
                                        <User size={18} className="text-blue-600 m-auto" />
                                      )}
                                    </div>
                                    <div>
                                      <h4 className="font-black text-slate-900 text-sm">{student.full_name}</h4>
                                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Roll No: {student.roll_no}</span>
                                    </div>
                                  </div>
                                  <ChevronRight size={16} className="text-slate-300" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STUDENT DETAIL MODAL */}
      {modalVisible && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-8 duration-300">
            
            <div className="flex justify-end p-4 shrink-0 absolute top-0 right-0 w-full z-10">
              <button onClick={() => setModalVisible(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">
                <X size={18} className="text-slate-600" />
              </button>
            </div>

            <div className="overflow-y-auto custom-scrollbar p-6 pt-10">
              
              {/* Web-optimized modal image size: h-24 w-24 and rounded-full */}
              <div className="flex flex-col items-center mb-6">
                <div className="h-24 w-24 rounded-full bg-blue-50 overflow-hidden border-4 border-white shadow-md mb-4 flex items-center justify-center">
                  {selectedStudent?.profile_url ? (
                    <img src={selectedStudent.profile_url} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <User size={40} className="text-blue-600" />
                  )}
                </div>
                <h3 className="text-2xl font-black text-slate-900 text-center">{selectedStudent?.full_name}</h3>
                <div className="bg-slate-100 px-3 py-1 rounded-full mt-2 border border-slate-200">
                  <span className="text-blue-600 font-black uppercase tracking-widest text-[10px]">ROLL NO: {selectedStudent?.roll_no}</span>
                </div>
              </div>

              {/* Info Grid */}
              <div className="bg-slate-50 border border-slate-200 rounded-[24px] p-2 flex flex-wrap mb-6">
                 <InfoCell icon={<Hash size={14} className="text-blue-600"/>} label="ADM NO" value={selectedStudent?.admission_no} />
                 <InfoCell icon={<Calendar size={14} className="text-blue-600"/>} label="DOB" value={selectedStudent?.dob} />
                 <InfoCell icon={<Mail size={14} className="text-blue-600"/>} label="Email" value={selectedStudent?.student_email} />
                 <InfoCell icon={<User2 size={14} className="text-blue-600"/>} label="Parent Name" value={selectedStudent?.parent_name} />
                 <InfoCell icon={<MapPin size={14} className="text-blue-600"/>} label="Address" value={selectedStudent?.address} full />
              </div>

              {/* Contact Actions */}
              <div className="flex gap-3 mb-6">
                <button 
                  onClick={() => handleCall(selectedStudent?.parent_phone)} 
                  className="flex-1 flex items-center justify-center bg-green-600 hover:bg-green-700 transition-colors h-12 rounded-[16px] shadow-sm"
                >
                  <Phone size={16} className="text-white" />
                  <span className="ml-2 font-black text-white uppercase text-[10px] tracking-wider">Call Parent</span>
                </button>
                <button 
                  onClick={() => handleEmail(selectedStudent?.parent_email)} 
                  className="flex-1 flex items-center justify-center bg-blue-600 hover:bg-blue-700 transition-colors h-12 rounded-[16px] shadow-sm"
                >
                  <Mail size={16} className="text-white" />
                  <span className="ml-2 font-black text-white uppercase text-[10px] tracking-wider">Email</span>
                </button>
              </div>

              {/* Management Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button 
                  onClick={() => {
                    setModalVisible(false);
                    navigate("/add-student", { 
                      state: { 
                        editId: selectedStudent.id,
                        name: selectedStudent.full_name,
                        rollNumber: selectedStudent.roll_no,
                        classId: expandedClass,
                        dob: selectedStudent.dob,
                        gender: selectedStudent.gender,
                        address: selectedStudent.address,
                        email: selectedStudent.student_email,
                        admissionNumber: selectedStudent.admission_no,
                        parentName: selectedStudent.parent_name,
                        parentPhone: selectedStudent.parent_phone,
                        parentEmail: selectedStudent.parent_email,
                        profile_url: selectedStudent.profile_url
                      } 
                    });
                  }}
                  className="flex-1 h-12 flex items-center justify-center bg-slate-100 hover:bg-slate-200 transition-colors rounded-[16px]"
                >
                  <Edit2 size={14} className="text-slate-600" />
                  <span className="ml-2 font-black text-slate-700 uppercase text-[10px] tracking-wider">Edit</span>
                </button>
                
                <button 
                  onClick={() => handleDelete(selectedStudent.id, selectedStudent.full_name)} 
                  className="flex-1 h-12 flex items-center justify-center bg-red-50 hover:bg-red-100 transition-colors border border-red-100 rounded-[16px]"
                >
                  <Trash2 size={14} className="text-red-500" />
                  <span className="ml-2 font-black text-red-600 uppercase text-[10px] tracking-wider">Remove</span>
                </button>
                
                <button 
                  onClick={() => {
                    setModalVisible(false);
                    navigate("/student-fees", { 
                      state: { student_id: selectedStudent.id, student_name: selectedStudent.full_name } 
                    });
                  }} 
                  className="flex-1 h-12 flex items-center justify-center bg-blue-50 hover:bg-blue-100 transition-colors border border-blue-100 rounded-[16px]"
                >
                  <Receipt size={14} className="text-blue-600" />
                  <span className="ml-2 font-black text-blue-700 uppercase text-[10px] tracking-wider">Fees</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoCell({ icon, label, value, full }: { icon: React.ReactNode, label: string, value: any, full?: boolean }) {
  return (
    <div className={`${full ? 'w-full' : 'w-1/2'} p-3`}>
      <div className="flex items-center mb-1">
        {icon}
        <span className="text-[10px] font-black text-blue-600 uppercase ml-2 tracking-wider">{label}</span>
      </div>
      <p className="font-bold text-slate-800 text-sm truncate" title={value || '—'}>
        {value || '—'}
      </p>
    </div>
  );
}