import React, { useEffect, useState } from 'react';
import { Plus, School, X, Layers, Edit2, Trash2, Check, Loader2 } from 'lucide-react';
import { api } from '../api/client';

export default function ManageClasses() {
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals Visibility
  const [isModalVisible, setModalVisible] = useState(false);
  const [isSectionModalVisible, setSectionModalVisible] = useState(false);
  const [isCleanupModalVisible, setCleanupModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Class/Edit State
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingClassName, setEditingClassName] = useState("");
  const [newClassName, setNewClassName] = useState('');
  const [newSection, setNewSection] = useState('');
  
  // Subjects State
  const [newSubjects, setNewSubjects] = useState<string[]>([]);
  const [subjectInput, setSubjectInput] = useState('');
  const [tempSubjects, setTempSubjects] = useState<string[]>([]);

  // Add Section State
  const [targetClassForSection, setTargetClassForSection] = useState("");
  const [newSectionName, setNewSectionName] = useState("");

  // Cleanup / Reassign State
  const [cleanupData, setCleanupData] = useState<{ id: string, name: string, type: 'section' | 'group', count: number } | null>(null);
  const [selectedTargetSection, setSelectedTargetSection] = useState("");

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/classes");
      setClasses(res.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // --- LOGIC HANDLERS ---
  const handleAddClass = async () => {
    if (!newClassName) return alert("Class Name is mandatory.");
    if (newSubjects.length === 0) return alert("Please add at least one subject.");
    
    setIsSubmitting(true);
    try {
      await api.post('/admin/classes', {
        name: newClassName,
        section: newSection || "A",
        subjects: newSubjects,
      });
      setTempSubjects([...newSubjects]);
      setModalVisible(false);
      setNewClassName('');
      setNewSection('');
      setNewSubjects([]);
      fetchClasses();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add class.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateCurriculum = async () => {
    if (!newClassName) return alert("Class name cannot be empty.");
    setIsSubmitting(true);
    try {
      await api.put('/admin/classes/curriculum', {
        oldName: editingClassName,
        newName: newClassName,
        subjects: newSubjects
      });
      setModalVisible(false);
      setIsEditMode(false);
      setNewClassName('');
      setNewSubjects([]);
      fetchClasses();
    } catch (err) {
      alert("Failed to update class.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddExtraSection = async () => {
    if (!newSectionName) return;
    setIsSubmitting(true);
    try {
      await api.post('/admin/classes', {
        name: targetClassForSection,
        section: newSectionName,
        subjects: []
      });
      setSectionModalVisible(false);
      setNewSectionName('');
      fetchClasses();
    } catch (err) {
      alert("Section already exists or failed to add.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSubject = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!subjectInput.trim()) return;
    if (newSubjects.includes(subjectInput.trim())) return;
    setNewSubjects([...newSubjects, subjectInput.trim()]);
    setSubjectInput('');
  };

  const removeSubject = (sub: string) => {
    setNewSubjects(newSubjects.filter((s) => s !== sub));
  };

  const openEditModal = (item: any) => {
    setIsEditMode(true);
    setNewClassName(item.class_name);
    setEditingClassName(item.class_name);
    setNewSubjects(item.class_subjects || []);
    setModalVisible(true);
  };

  // --- DELETION & CLEANUP LOGIC ---
  const performDelete = async (type: 'section' | 'group', id: string, force: boolean) => {
    try {
      const endpoint = type === 'section' ? `/admin/sections/${id}` : `/admin/classes/group/${id}`;
      await api.delete(`${endpoint}${force ? '?force=true' : ''}`);
      fetchClasses();
      setCleanupModalVisible(false);
    } catch (err) {
      alert("Could not delete. Ensure students are reassigned.");
    }
  };

  const confirmDeleteSection = (section: any) => {
    const count = section.student_count || 0; 
    if (count > 0) {
      if (window.confirm(`Section ${section.section} has ${count} students. Do you want to reassign them? \n\nClick OK to Move Students, or Cancel to Force Delete.`)) {
        setCleanupData({ id: section.id, name: section.section, type: 'section', count });
        setCleanupModalVisible(true);
      } else {
        if (window.confirm(`WARNING: This will delete ${count} students permanently. Are you absolutely sure?`)) {
          performDelete('section', section.id, true);
        }
      }
    } else {
      if (window.confirm("Are you sure you want to delete this section?")) performDelete('section', section.id, false);
    }
  };

  const confirmDeleteClass = (className: string) => {
    const group = classes.find(c => c.class_name === className);
    const totalCount = group?.sections.reduce((acc: number, s: any) => acc + (s.student_count || 0), 0) || 0;

    if (totalCount > 0) {
      if (window.confirm(`${className} has ${totalCount} students. Do you want to reassign them? \n\nClick OK to Move Students, or Cancel to Force Delete.`)) {
        setCleanupData({ id: className, name: className, type: 'group', count: totalCount });
        setCleanupModalVisible(true);
      } else {
        if (window.confirm(`WARNING: This will delete the entire class and ${totalCount} students permanently. Are you absolutely sure?`)) {
          performDelete('group', className, true);
        }
      }
    } else {
      if (window.confirm("Are you sure you want to delete this entire class group?")) performDelete('group', className, false);
    }
  };

  const handleBulkMoveAndDelete = async () => {
    if(!selectedTargetSection) return;
    setIsSubmitting(true);
    try {
      await api.post('/admin/bulk-move-students', {
        sourceId: cleanupData?.id,
        type: cleanupData?.type,
        targetClassId: selectedTargetSection
      });
      await performDelete(cleanupData!.type, cleanupData!.id, false);
    } catch(e) { 
      alert("Move failed"); 
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="space-y-6 pb-10 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Manage Classes</h2>
          <p className="text-slate-500 font-medium mt-1">View and organize school sections</p>
        </div>
        <button
          onClick={() => { setIsEditMode(false); setModalVisible(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl transition-colors shadow-lg shadow-blue-500/30"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* CLASS LIST */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
           <Loader2 className="animate-spin text-blue-600 h-10 w-10" />
        </div>
      ) : classes.length === 0 ? (
        <div className="bg-white rounded-[32px] border border-slate-200 p-12 text-center flex flex-col items-center">
          <School size={48} className="text-slate-300 mb-4" />
          <h3 className="text-xl font-black text-slate-900">No Classes Found</h3>
          <p className="text-slate-500 mt-2">Get started by adding your first class.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {classes.map((item, idx) => (
            <div key={idx} className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              
              {/* Class Header */}
              <div className="bg-slate-50 border-b border-slate-200 p-6">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center">
                    <div className="bg-blue-50 p-3 rounded-xl mr-4 border border-blue-100">
                      <School size={24} className="text-blue-600" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900">{item.class_name}</h3>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button onClick={() => openEditModal(item)} className="p-3 bg-white border border-slate-200 hover:bg-slate-100 rounded-full transition-colors">
                      <Edit2 size={16} className="text-slate-500" />
                    </button>
                    <button onClick={() => confirmDeleteClass(item.class_name)} className="p-3 bg-red-50 border border-red-100 hover:bg-red-100 rounded-full transition-colors">
                      <Trash2 size={16} className="text-red-500" />
                    </button>
                  </div>
                </div>

                {/* Subjects Pill List */}
                <div className="flex flex-wrap gap-2">
                  {item.class_subjects?.map((sub: string, subIdx: number) => (
                    <span key={subIdx} className="bg-white border border-slate-200 text-slate-500 text-[10px] font-black uppercase px-3 py-1.5 rounded-lg shadow-sm">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              {/* Sections Grid */}
              <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white flex-1 content-start">
                {item.sections.map((sec: any, secIdx: number) => (
                  <div key={secIdx} className="border border-slate-200 p-4 rounded-2xl flex flex-col justify-between hover:border-blue-200 transition-colors bg-slate-50/50">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center">
                        <Layers size={16} className="text-blue-600 mr-2" />
                        <span className="font-bold text-slate-900 text-sm uppercase">Sec {sec.section}</span>
                      </div>
                      <button onClick={() => confirmDeleteSection(sec)} className="text-slate-400 hover:text-red-500 transition-colors">
                        <X size={16} />
                      </button>
                    </div>
                    
                    <div className={`px-2.5 py-1 rounded-md self-start ${sec.student_count > 0 ? 'bg-amber-100' : 'bg-slate-200'}`}>
                      <span className={`text-[10px] font-black uppercase tracking-wide ${sec.student_count > 0 ? 'text-amber-700' : 'text-slate-500'}`}>
                        {sec.student_count} Students
                      </span>
                    </div>
                  </div>
                ))}
                
                <button 
                  onClick={() => {
                    setTargetClassForSection(item.class_name);
                    setSectionModalVisible(true);
                  }}
                  className="border-2 border-dashed border-blue-200 hover:border-blue-400 hover:bg-blue-50 bg-slate-50 p-4 rounded-2xl flex flex-col items-center justify-center transition-all min-h-[90px]"
                >
                  <Plus size={20} className="text-blue-500 mb-1" />
                  <span className="text-blue-600 font-black text-[10px] uppercase tracking-wider">Add Sec</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* --- ADD / EDIT CLASS MODAL --- */}
      {isModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
              <h3 className="text-2xl font-black text-slate-900">
                {isEditMode ? "Update Class" : "New Class"}
              </h3>
              <button onClick={() => { setModalVisible(false); setIsEditMode(false); }} className="p-2 bg-slate-200 hover:bg-slate-300 rounded-full transition-colors">
                <X size={20} className="text-slate-700" />
              </button>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar">
              <div className="space-y-6">
                <div>
                  <label className="block text-slate-500 font-black text-[10px] uppercase mb-2 ml-1 tracking-wider">Class Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Class 1"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>

                {!isEditMode && (
                  <div>
                    <label className="block text-slate-500 font-black text-[10px] uppercase mb-2 ml-1 tracking-wider">Section Name</label>
                    <input
                      type="text"
                      placeholder="e.g. A"
                      value={newSection}
                      onChange={(e) => setNewSection(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-slate-500 font-black text-[10px] uppercase ml-1 tracking-wider">
                      Subjects ({newSubjects.length})
                    </label>
                    {tempSubjects.length > 0 && !isEditMode && (
                      <button type="button" onClick={() => setNewSubjects([...tempSubjects])} className="text-[10px] font-black text-blue-600 uppercase hover:underline">
                        Paste Last Used
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleAddSubject} className="flex space-x-2 mb-4">
                    <input
                      type="text"
                      placeholder="Add Subject"
                      value={subjectInput}
                      onChange={(e) => setSubjectInput(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 text-slate-900 font-bold p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-2xl transition-colors shadow-md flex items-center justify-center">
                      <Plus size={24} />
                    </button>
                  </form>

                  <div className="flex flex-wrap gap-2">
                    {newSubjects.map((sub, idx) => (
                      <div key={idx} className="flex items-center bg-blue-50 border border-blue-200 px-4 py-2 rounded-full">
                        <span className="text-[11px] font-black text-blue-700 uppercase mr-2 tracking-wide">{sub}</span>
                        <button type="button" onClick={() => removeSubject(sub)} className="text-blue-400 hover:text-blue-700 transition-colors">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 border-t border-slate-100 bg-white shrink-0">
              <button
                onClick={isEditMode ? handleUpdateCurriculum : handleAddClass}
                disabled={isSubmitting}
                className={`w-full py-4 rounded-2xl shadow-lg flex items-center justify-center transition-colors ${
                  isSubmitting ? 'bg-slate-400 cursor-not-allowed' : isEditMode ? 'bg-slate-800 hover:bg-slate-900' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/30'
                }`}
              >
                {isSubmitting ? <Loader2 className="animate-spin text-white" /> : (
                  <span className="text-white font-black uppercase tracking-wider">
                    {isEditMode ? "Update Curriculum" : "Create Class"}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --- ADD SECTION MODAL --- */}
      {isSectionModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] w-full max-w-sm overflow-hidden shadow-2xl p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-black text-slate-900">New Section</h3>
                <p className="text-slate-500 text-xs font-black uppercase mt-1 tracking-wider">For {targetClassForSection}</p>
              </div>
              <button onClick={() => setSectionModalVisible(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">
                <X size={20} className="text-slate-600" />
              </button>
            </div>

            <label className="block text-slate-500 font-black text-[10px] uppercase mb-2 ml-1 tracking-wider">Section Label</label>
            <input
              type="text"
              placeholder="e.g. B"
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value.toUpperCase())}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-lg font-black p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all mb-8 uppercase"
            />

            <button
              onClick={handleAddExtraSection}
              disabled={isSubmitting || !newSectionName}
              className={`w-full py-4 rounded-2xl shadow-lg flex items-center justify-center transition-all ${
                isSubmitting || !newSectionName ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/30 active:scale-95'
              }`}
            >
               {isSubmitting ? <Loader2 className="animate-spin text-white" /> : <span className="text-white font-black uppercase tracking-wider">Add Section</span>}
            </button>
          </div>
        </div>
      )}

      {/* --- REASSIGN STUDENTS (CLEANUP) MODAL --- */}
      {isCleanupModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl p-8 flex flex-col max-h-[85vh]">
            <h3 className="text-2xl font-black text-slate-900 mb-2">Reassign Students</h3>
            <p className="text-slate-600 font-medium mb-6">
              Moving <span className="font-black">{cleanupData?.count} students</span> from {cleanupData?.type === 'section' ? 'Section' : 'Class'} <span className="font-black">{cleanupData?.name}</span>.
            </p>

            <label className="block text-slate-500 font-black text-[10px] uppercase mb-2 ml-1 tracking-wider">Select Destination Section</label>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-y-auto mb-8 flex-1 custom-scrollbar min-h-[200px]">
              {classes.map((c) => (
                <div key={c.class_name}>
                  <div className="px-4 py-2 bg-slate-200/50 sticky top-0 z-10 border-b border-slate-200">
                     <span className="text-[10px] font-black uppercase text-slate-600 tracking-wider">{c.class_name}</span>
                  </div>
                  {c.sections.filter((s:any) => s.id !== cleanupData?.id).map((s: any) => (
                    <button 
                      key={s.id}
                      onClick={() => setSelectedTargetSection(s.id)}
                      className={`w-full p-4 border-b border-slate-100 flex justify-between items-center transition-colors text-left ${selectedTargetSection === s.id ? 'bg-blue-50 hover:bg-blue-100' : 'hover:bg-white'}`}
                    >
                      <span className={`font-bold ${selectedTargetSection === s.id ? 'text-blue-700' : 'text-slate-700'}`}>Section {s.section}</span>
                      {selectedTargetSection === s.id && <Check size={18} className="text-blue-600" />}
                    </button>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex space-x-3 shrink-0">
              <button onClick={() => setCleanupModalVisible(false)} className="flex-1 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black uppercase tracking-wider transition-colors">
                Cancel
              </button>
              <button 
                onClick={handleBulkMoveAndDelete}
                disabled={isSubmitting || !selectedTargetSection}
                className={`flex-1 flex items-center justify-center py-4 rounded-2xl shadow-lg transition-colors ${
                  isSubmitting || !selectedTargetSection ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-blue-500/30'
                }`}
              >
                {isSubmitting ? <Loader2 className="animate-spin text-white" /> : <span className="font-black uppercase tracking-wider">Move & Delete</span>}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}