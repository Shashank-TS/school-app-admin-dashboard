import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Save, BookOpen, ChevronDown, Check, X, Search, Edit3, Lock, Loader2 } from 'lucide-react';
import { api } from '../api/client';

export default function AdminFeeManager() {
  const [loading, setLoading] = useState(false);
  const [fetchingFees, setFetchingFees] = useState(false);
  
  const [classes, setClasses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  const [selectedClassName, setSelectedClassName] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [academicYear, setAcademicYear] = useState('2025-26');
  
  const [feeRows, setFeeRows] = useState([{ category_name: '', amount: '' }]);
  const [hasExistingFees, setHasExistingFees] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

  // LOGIC PRESERVED: Real-time calculation of total
  const totalFeeAmount = feeRows.reduce((sum, row) => sum + (parseFloat(row.amount) || 0), 0);

  // LOGIC PRESERVED: Initial Data Fetch
  useEffect(() => {
    const initData = async () => {
      try {
        const [classRes, catRes] = await Promise.all([
          api.get("/admin/classes"),
          api.get("/fees/categories")
        ]);
        setClasses(classRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error("Init Error:", err);
      }
    };
    initData();
  }, []);

  // LOGIC PRESERVED: Fetch existing fees for target
  useEffect(() => {
    const fetchExistingFees = async () => {
      if (!selectedSectionId) return;
      
      try {
        setFetchingFees(true);
        const res = await api.get(`/fees/class-fees?class_id=${selectedSectionId}&academic_year=${academicYear}`);
        
        if (res.data && res.data.length > 0) {
          const existingFees = res.data.map((f: any) => ({
            category_name: f.category_name,
            amount: f.amount.toString()
          }));
          setFeeRows(existingFees);
          setHasExistingFees(true);
          setIsReadOnly(true); 
        } else {
          setFeeRows([{ category_name: '', amount: '' }]);
          setHasExistingFees(false);
          setIsReadOnly(false);
        }
      } catch (err) {
        console.error("Fetch Fees Error:", err);
      } finally {
        setFetchingFees(false);
      }
    };

    fetchExistingFees();
  }, [selectedSectionId, academicYear]);

  const availableSections = useMemo(() => {
    const classObj = classes.find(c => c.class_name === selectedClassName);
    return classObj ? classObj.sections : [];
  }, [selectedClassName, classes]);

  // Row management logic
  const addRow = () => setFeeRows([...feeRows, { category_name: '', amount: '' }]);
  const removeRow = (i: number) => setFeeRows(feeRows.filter((_, idx) => idx !== i));
  const updateRow = (i: number, f: string, v: string) => {
    const n = [...feeRows] as any;
    n[i][f] = v;
    setFeeRows(n);
  };

  // LOGIC PRESERVED: Save handler with validation
  const handleSave = async () => {
    if (!selectedSectionId || feeRows.some(r => !r.category_name || !r.amount || parseFloat(r.amount) <= 0)) {
      return alert("Hold on: Please fill all categories and ensure all amounts are greater than 0.");
    }

    try {
      setLoading(true);
      const formattedFees = feeRows.map(row => ({
          category_name: row.category_name,
          amount: parseFloat(row.amount)
      }));

      await api.post('/fees/set-class-fees', {
        class_id: selectedSectionId,
        academic_year: academicYear,
        fees: formattedFees
      });
      
      alert(hasExistingFees ? "Fees updated successfully!" : "Fees assigned successfully!");
      setHasExistingFees(true);
      setIsReadOnly(true); 
    } catch (err) {
      console.error(err);
      alert("Error: Failed to save fees.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Fee Management</h2>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-0.5">Configure base fees for classes</p>
      </div>

      {/* SETUP CARD */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center mb-2">
          <div className="bg-blue-50 p-2 rounded-lg mr-3">
            <BookOpen size={18} className="text-blue-600" />
          </div>
          <span className="font-bold text-slate-900 text-base">Class Target</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Academic Year</label>
            <input 
              value={academicYear} 
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Select Class</label>
            <select 
              value={selectedClassName}
              onChange={(e) => { setSelectedClassName(e.target.value); setSelectedSectionId(''); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
            >
              <option value="">Choose a Class</option>
              {classes.map(c => <option key={c.class_name} value={c.class_name}>{c.class_name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Select Section</label>
            <select 
              value={selectedSectionId}
              disabled={!selectedClassName}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer disabled:opacity-50"
            >
              <option value="">Choose a Section</option>
              {availableSections.map((s: any) => <option key={s.id} value={s.id}>Section {s.section}</option>)}
            </select>
          </div>
        </div>
      </div>
      
      {fetchingFees ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-blue-600 h-8 w-8" /></div>
      ) : selectedSectionId !== '' && (
        <div className="space-y-4">
          
          <div className="flex justify-between items-center mb-2 px-1">
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Fee Structure</h3>
            
            {hasExistingFees && (
              <button 
                onClick={() => setIsReadOnly(!isReadOnly)}
                className={`flex items-center px-3 py-1.5 rounded-full border transition-colors ${
                  isReadOnly ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-amber-50 border-amber-200 text-amber-600'
                }`}
              >
                {isReadOnly ? <Lock size={14} /> : <Edit3 size={14} />}
                <span className="font-bold ml-1.5 text-xs uppercase">{isReadOnly ? "Locked" : "Editing"}</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {feeRows.map((row, index) => (
              <div key={index} className="flex flex-col sm:flex-row items-end gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm relative group">
                <div className="flex-1 w-full">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Category Name</label>
                  <div className="relative">
                    <input 
                      disabled={isReadOnly}
                      value={row.category_name}
                      list="fee-categories"
                      onChange={(e) => updateRow(index, 'category_name', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-bold p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:opacity-60"
                      placeholder="Select or Type..."
                    />
                    <datalist id="fee-categories">
                      {categories.map(cat => <option key={cat.id} value={cat.name} />)}
                    </datalist>
                  </div>
                </div>
                
                <div className="w-full sm:w-32">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 ml-1">Amount (₹)</label>
                  <input 
                    type="number"
                    readOnly={isReadOnly}
                    value={row.amount}
                    onChange={(e) => updateRow(index, 'amount', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-black text-center p-3 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all read-only:opacity-60"
                    placeholder="0.00"
                  />
                </div>

                {!isReadOnly && (
                  <button 
                    onClick={() => removeRow(index)} 
                    className="p-3 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {!isReadOnly && (
            <button 
              onClick={addRow} 
              className="w-full border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50 p-4 rounded-xl flex items-center justify-center transition-all text-slate-500 hover:text-blue-600 group"
            >
              <Plus size={18} className="mr-2" />
              <span className="font-bold text-xs uppercase tracking-widest">Add Fee Component</span>
            </button>
          )}

          {/* TOTAL AMOUNT DISPLAY */}
          <div className="bg-blue-600 p-5 rounded-2xl flex justify-between items-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-black uppercase text-xs tracking-widest">Total Class Fee</span>
            <span className="text-white font-black text-2xl">₹{totalFeeAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>

          {!isReadOnly && (
            <button 
              onClick={handleSave}
              disabled={loading}
              className={`w-full p-4 rounded-xl flex items-center justify-center transition-all shadow-md mt-4 ${
                loading 
                  ? 'bg-slate-300 cursor-not-allowed' 
                  : hasExistingFees 
                    ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-white'
                    : 'bg-blue-700 hover:bg-blue-800 shadow-blue-500/20 text-white'
              }`}
            >
              {loading ? (
                <Loader2 className="animate-spin h-5 w-5" />
              ) : (
                <>
                  <Save size={18} className="mr-2" />
                  <span className="font-black uppercase tracking-widest text-sm">
                    {hasExistingFees ? "Update Class Fees" : "Confirm & Save Fees"}
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}