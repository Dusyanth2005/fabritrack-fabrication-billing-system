
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, CreditCard, Search, Calendar, IndianRupee, X, ArrowUpDown, Filter, ChevronDown, Download, User, Copy, QrCode, Share2, Scan } from 'lucide-react';
import { dbService } from '../services/db';
import { Payment, Invoice } from '../types';

const Payments = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');

  // Filtering and Sorting States
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('Cash');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: 'paymentDate' | 'amount'; direction: 'asc' | 'desc' }>({
    key: 'paymentDate',
    direction: 'desc'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setPayments(dbService.getPayments());
    setInvoices(dbService.getInvoices());
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const amount = Number(formData.get('amount'));
    const invoiceId = formData.get('invoiceId') as string;

    dbService.addPayment({
      invoiceId,
      amount,
      paymentDate: new Date().toISOString(),
      method: selectedMethod,
      bankName: selectedMethod === 'Bank Transfer' ? selectedBank : undefined,
      accountNumber: selectedMethod === 'Bank Transfer' ? accountNumber : undefined,
      ifscCode: selectedMethod === 'Bank Transfer' ? ifscCode : undefined,
    });

    setShowModal(false);
    loadData();
  };

  const getInvoiceDetails = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    return inv ? { number: inv.invoiceNumber, customer: inv.customerName } : { number: 'N/A', customer: 'Unknown' };
  };

  const filteredAndSortedPayments = useMemo(() => {
    let result = [...payments].map(p => ({
      ...p,
      ...getInvoiceDetails(p.invoiceId)
    }));

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.number.toLowerCase().includes(q) ||
        p.customer.toLowerCase().includes(q)
      );
    }

    // Method filter
    if (methodFilter !== 'All') {
      result = result.filter(p => p.method === methodFilter);
    }

    // Sorting
    result.sort((a, b) => {
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];

      if (sortConfig.key === 'paymentDate') {
        valA = new Date(valA as string).getTime();
        valB = new Date(valB as string).getTime();
      }

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [payments, invoices, searchQuery, methodFilter, sortConfig]);

  const toggleSort = (key: 'paymentDate' | 'amount') => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Payments & Ledger</h1>
          <p className="text-gray-500">History of customer contributions and outstanding settlements.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Record New Payment
        </button>
      </div>

      {/* Filters Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
        <div className="md:col-span-5 space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Search Records</label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Invoice # or Customer Name..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="md:col-span-3 space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Method</label>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              className="w-full pl-11 pr-10 py-3 rounded-xl border border-gray-100 bg-gray-50/50 appearance-none focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            >
              <option value="All">All Methods</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Check">Check</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="md:col-span-4 flex items-center gap-2">
          <button
            onClick={() => toggleSort('paymentDate')}
            className={`flex-1 py-3 px-4 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 transition-all ${sortConfig.key === 'paymentDate' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
              }`}
          >
            <Calendar className="w-4 h-4" />
            Date {sortConfig.key === 'paymentDate' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => toggleSort('amount')}
            className={`flex-1 py-3 px-4 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 transition-all ${sortConfig.key === 'amount' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
              }`}
          >
            <IndianRupee className="w-4 h-4" />
            Amount {sortConfig.key === 'amount' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
          </button>
        </div>
      </div>

      {/* Payment History Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Transaction Date</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer & Invoice</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount Received</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Payment Method</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredAndSortedPayments.map((p) => (
                <tr key={p.id} className="hover:bg-indigo-50/30 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-white transition-colors shadow-sm">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{new Date(p.paymentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{new Date(p.paymentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                        {p.customer.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 leading-none mb-1">{p.customer}</p>
                        <p className="text-xs text-indigo-600 font-bold tracking-tight">#{p.number}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-lg font-black text-emerald-600">+ ₹{p.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      <span className="text-[10px] text-gray-400 font-bold uppercase">Settled</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-xl text-gray-600 font-bold text-xs group-hover:bg-white transition-colors">
                      <CreditCard className="w-3 h-3" />
                      {p.method}
                      {p.bankName && <span className="text-gray-400 font-normal">({p.bankName} {p.accountNumber ? `...${p.accountNumber.slice(-4)}` : ''})</span>}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Recorded</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAndSortedPayments.length === 0 && (
            <div className="p-32 text-center">
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200">
                <CreditCard className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">No payment records found</h3>
              <p className="text-gray-500 max-w-xs mx-auto mt-2">Try adjusting your filters or record a new customer payment.</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[200] p-6">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900">Record Payment</h2>
                  <p className="text-xs text-gray-500">Update ledger for specific invoice</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="bg-white p-2 rounded-xl text-gray-400 hover:text-gray-600 shadow-sm border border-gray-200 hover:rotate-90 transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Target Invoice</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                  <select
                    name="invoiceId"
                    className="w-full pl-10 pr-8 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer font-bold text-gray-700 text-sm"
                    onChange={(e) => setSelectedInvoiceId(e.target.value)}
                    required
                  >
                    <option value="">Select a pending invoice...</option>
                    {invoices.filter(inv => inv.pendingAmount > 0).map(inv => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNumber} — {inv.customerName} (Due: ₹{inv.pendingAmount.toFixed(2)})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Payment Amount</label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5" />
                  <input
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none text-xl font-black text-gray-900"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Transaction Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Cash', 'UPI', 'Card', 'Bank Transfer', 'Check'].map(m => (
                    <label key={m} className="relative group cursor-pointer">
                      <input
                        type="radio"
                        name="method"
                        value={m}
                        checked={selectedMethod === m}
                        onChange={(e) => setSelectedMethod(e.target.value)}
                        className="peer absolute opacity-0"
                      />
                      <div className="py-2.5 px-3 rounded-xl border border-gray-100 bg-gray-50 text-center font-bold text-gray-500 text-xs peer-checked:bg-indigo-600 peer-checked:text-white peer-checked:border-indigo-600 transition-all active:scale-95 group-hover:border-indigo-200">
                        {m}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {selectedMethod === 'UPI' && (
                <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="bg-[#f8faff] rounded-[2rem] p-6 border border-blue-50/50 shadow-sm relative overflow-hidden">
                    {/* User Header */}
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-[#e91e63] rounded-full flex items-center justify-center text-white text-lg font-bold shadow-md">
                        D
                      </div>
                      <h3 className="text-xl font-bold text-[#3c4043]">Dusyanth J</h3>
                    </div>

                    {/* QR Code Section */}
                    <div className="bg-white rounded-2xl p-4 shadow-xl shadow-blue-900/5 mb-6 flex flex-col items-center">
                      <div className="w-48 h-48 bg-white border-4 border-white rounded-lg relative flex items-center justify-center mb-2">
                        <QrCode className="w-full h-full text-[#3c4043]" strokeWidth={1} />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow shadow-blue-100 border border-gray-50">
                            <div className="flex gap-0.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                              <div className="w-1.5 h-1.5 rounded-full bg-orange-600" />
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-[#5f6368]">Scan to pay with any UPI app</p>
                    </div>

                    {/* Bank Info */}
                    <div className="flex items-center justify-center gap-2 mb-4 bg-white/50 py-2 rounded-xl border border-white">
                      <div className="w-6 h-6 bg-orange-100 rounded-md flex items-center justify-center">
                        <IndianRupee className="w-3 h-3 text-orange-600" />
                      </div>
                      <span className="font-bold text-[#3c4043] text-sm">Indian Bank 9548</span>
                      <ChevronDown className="w-3 h-3 text-gray-400" />
                    </div>

                    {/* UPI ID */}
                    <div className="flex flex-col items-center gap-1 mb-8">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-gray-100 shadow-sm">
                        <span className="text-xs font-bold text-[#3c4043]">UPI ID: dusyanth8@oksbi</span>
                        <button type="button" className="p-0.5 hover:bg-gray-50 rounded-full transition-colors">
                          <Copy className="w-3 h-3 text-indigo-600" />
                        </button>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button" className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-full font-bold text-[#1a73e8] text-sm hover:bg-white transition-all">
                        <Scan className="w-4 h-4" />
                        Open scanner
                      </button>
                      <button type="button" className="flex items-center justify-center gap-2 py-3 px-4 bg-[#1a73e8] text-white rounded-full font-bold text-sm shadow-lg shadow-blue-200 hover:bg-[#1557b0] transition-all">
                        <Share2 className="w-4 h-4" />
                        Share QR code
                      </button>
                    </div>

                    {/* Footer Branding */}
                    <div className="flex flex-col items-center gap-1 mt-8">
                      <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest italic">Powered by</span>
                      <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg shadow-sm border border-gray-50">
                        <span className="font-black text-[10px] text-gray-800 tracking-tighter">UPI</span>
                        <div className="flex gap-0.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-600" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedMethod === 'Bank Transfer' && (
                <div className="animate-in fade-in slide-in-from-top-4 duration-500 space-y-4">
                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-gray-800">Receiver's bank details</h3>

                    <div className="space-y-3">
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <CreditCard className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                        </div>
                        <input
                          type="text"
                          placeholder="Bank account number"
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value.replace(/[^0-9]/g, ''))}
                          pattern="[0-9]{9,18}"
                          title="Account number must be 9-18 digits"
                          className="block w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                          required
                        />
                      </div>

                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Search className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                        </div>
                        <input
                          type="text"
                          placeholder="IFSC code"
                          value={ifscCode}
                          onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                          pattern="^[A-Z]{4}0[A-Z0-9]{6}$"
                          title="Invalid IFSC code format (e.g., SBIN0123456)"
                          className="block w-full pl-10 pr-24 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all uppercase text-sm"
                          required
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <button type="button" className="text-indigo-600 font-bold text-[10px] hover:text-indigo-700">Search for IFSC</button>
                        </div>
                      </div>
                    </div>

                    <div className="relative">
                      <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1.5 px-1">Select Bank Name</label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full pl-3.5 pr-8 py-2.5 rounded-xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer font-bold text-gray-700 text-xs"
                        required
                      >
                        <option value="">Choose bank...</option>
                        {[
                          'State Bank of India (SBI)', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
                          'Punjab National Bank (PNB)', 'Bank of Baroda', 'Kotak Mahindra Bank',
                          'IndusInd Bank', 'Canara Bank', 'Union Bank of India', 'IDFC First Bank',
                          'Yes Bank', 'Federal Bank', 'Indian Bank', 'Central Bank of India'
                        ].map(bank => (
                          <option key={bank} value={bank}>{bank}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 bottom-2.5 w-3 h-3 text-gray-400 pointer-events-none" />
                    </div>

                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex flex-col items-center gap-1.5">
                        <p className="text-[9px] text-gray-400 text-center leading-relaxed">
                          This information will be securely saved as per<br />
                          FabriTrack Terms of Service and Privacy Policy
                        </p>
                        <div className="flex items-center gap-1.5 mt-2">
                          <span className="text-[7px] font-black text-gray-300 uppercase tracking-widest italic">Powered by</span>
                          <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded shadow-sm border border-gray-50">
                            <span className="font-black text-[9px] text-gray-800 tracking-tighter">UPI</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-600" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3.5 bg-gray-50 text-gray-500 rounded-xl font-bold text-sm hover:bg-gray-100 transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95">Save Transaction</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
