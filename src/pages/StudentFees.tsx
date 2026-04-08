import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Tag, Receipt, CheckCircle2, X, Loader2 } from "lucide-react";
import { api } from "../api/client";

export default function StudentFees() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const student_id = state?.student_id;
  const student_name = state?.student_name;

  // --- STATE ---
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<any>(null);
  const [lineItems, setLineItems] = useState<any[]>([]);

  // Modal State for Discount
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [discountValue, setDiscountValue] = useState('');
  const [applying, setApplying] = useState(false);

  // --- LOGIC: Fetch Invoice ---
  const fetchInvoiceDetails = async () => {
    try {
      setLoading(true);
      // Hardcoded academic year for now
      const res = await api.get(`/fees/student-invoice?student_id=${student_id}&academic_year=2025-26`);
      setInvoice(res.data.invoice);
      setLineItems(res.data.lineItems);
    } catch (err: any) {
      if (err.response?.status !== 404) {
        alert("Error: Could not fetch fee details.");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (student_id) fetchInvoiceDetails();
    else setLoading(false); // Failsafe if accessed without state
  }, [student_id]);

  // --- LOGIC: Discount Handling ---
  const openDiscountModal = (item: any) => {
    setSelectedItem(item);
    setDiscountValue(item.discount_amount > 0 ? item.discount_amount.toString() : '');
    setModalVisible(true);
  };

  const handleApplyDiscount = async () => {
    if (!selectedItem) return;
    const val = parseFloat(discountValue) || 0;

    // Validation
    if (val > parseFloat(selectedItem.base_amount)) {
      return alert("Invalid: Discount cannot be greater than the base fee.");
    }

    try {
      setApplying(true);
      await api.post('/fees/apply-discount', {
        line_item_id: selectedItem.id,
        discount_amount: val
      });
      setModalVisible(false);
      fetchInvoiceDetails(); // Refresh the data to get the new backend calculations
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to apply discount.");
      console.error(err);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-blue-600 h-8 w-8" />
      </div>
    );
  }

  if (!student_id) {
    return (
      <div className="text-center mt-20 text-slate-500 font-medium">
        No student selected. Please navigate from the Students Directory.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors border border-slate-100">
          <ArrowLeft size={20} className="text-slate-700" />
        </button>
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">{student_name}</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-0.5">Fee Management</p>
        </div>
      </div>

      {!invoice ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="bg-slate-50 p-6 rounded-full mb-4">
            <Receipt size={40} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-slate-900">No Invoice Found</h3>
          <p className="text-slate-500 font-medium mt-2 max-w-sm">No invoice generated for this student yet. Please run the Bulk Generator first.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* SUMMARY CARD */}
          <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-2xl shadow-sm">
            <div className="flex justify-between items-end mb-6">
              <div>
                <p className="text-blue-600 text-[10px] font-black uppercase tracking-widest mb-1">Total Payable</p>
                <h3 className="text-4xl font-black text-slate-900">₹{parseFloat(invoice.net_payable).toFixed(0)}</h3>
              </div>
              <div className="bg-blue-600 px-3 py-1 rounded-full">
                <span className="text-white text-[10px] font-black uppercase tracking-wider">Active</span>
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-blue-200/60">
              <div>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-0.5">Base Amount</p>
                <p className="font-bold text-slate-900">₹{parseFloat(invoice.total_base_amount).toFixed(0)}</p>
              </div>
              <div>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-0.5">Total Discount</p>
                <p className="font-bold text-green-600">-₹{parseFloat(invoice.total_discount).toFixed(0)}</p>
              </div>
              <div>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-0.5">Paid</p>
                <p className="font-bold text-emerald-600">₹{parseFloat(invoice.total_paid).toFixed(0)}</p>
              </div>
            </div>
          </div>

          {/* LINE ITEMS */}
          <div>
            <h3 className="text-lg font-black text-slate-900 mb-3 ml-1 uppercase tracking-tighter">Fee Breakdown</h3>
            
            <div className="space-y-3">
              {lineItems.map((item) => (
                <div key={item.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between transition-all hover:shadow-md">
                  
                  <div className="flex-1 pr-4">
                    <h4 className="font-bold text-slate-900 text-base">{item.category_name}</h4>
                    <p className="text-slate-500 text-[10px] font-bold mt-1 uppercase tracking-wider">
                      Base: ₹{parseFloat(item.base_amount).toFixed(0)}
                    </p>
                  </div>
                  
                  <div className="text-right mr-4">
                    <p className="font-black text-slate-900 text-lg">₹{parseFloat(item.net_amount).toFixed(0)}</p>
                    {parseFloat(item.discount_amount) > 0 && (
                      <p className="text-[10px] font-bold text-green-600 uppercase mt-0.5 tracking-tight">
                        Includes -₹{parseFloat(item.discount_amount).toFixed(0)} Off
                      </p>
                    )}
                  </div>

                  <button 
                    onClick={() => openDiscountModal(item)}
                    className={`p-3 rounded-xl transition-colors border ${
                      parseFloat(item.discount_amount) > 0 
                        ? 'bg-green-50 hover:bg-green-100 border-green-200' 
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                    }`}
                    title="Apply Discount"
                  >
                    <Tag size={18} className={parseFloat(item.discount_amount) > 0 ? "text-green-600" : "text-slate-500"} />
                  </button>

                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DISCOUNT MODAL */}
      {modalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900">Apply Discount</h3>
              <button onClick={() => setModalVisible(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">
                <X size={18} className="text-slate-600" />
              </button>
            </div>

            <div className="mb-6 text-center">
              <p className="text-slate-500 font-bold text-sm mb-1">Discount for {selectedItem?.category_name}</p>
              <p className="text-slate-900 text-3xl font-black">Base: ₹{parseFloat(selectedItem?.base_amount || 0).toFixed(0)}</p>
            </div>

            <div className="mb-6">
              <label className="block text-slate-500 font-black text-[10px] uppercase mb-2 ml-1 tracking-widest text-center">
                Discount Amount (₹)
              </label>
              <input
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                autoFocus
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-black text-2xl text-center p-4 rounded-xl outline-none focus:ring-2 focus:ring-green-500 transition-all"
                placeholder="0"
              />
            </div>

            <button 
              onClick={handleApplyDiscount}
              disabled={applying}
              className={`w-full h-12 rounded-xl flex items-center justify-center transition-all ${
                applying ? 'bg-slate-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 shadow-md shadow-green-500/20 text-white'
              }`}
            >
              {applying ? <Loader2 className="animate-spin text-white h-5 w-5" /> : (
                <>
                  <CheckCircle2 size={18} className="mr-2" />
                  <span className="font-black uppercase tracking-wider text-xs">Confirm Discount</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}