
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Plus, Search, FileText, Download, Printer, Eye, X, Calculator, ShieldCheck, Edit2, Save, RotateCcw, Trash2, History, Filter } from 'lucide-react';
import { dbService } from '../services/db';
import { Invoice, Customer, JobItem, Material, PaymentStatus } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const DRAFT_KEY = 'fabritrack_invoice_draft';

const Invoices = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [items, setItems] = useState<JobItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-save states
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [showDraftBanner, setShowDraftBanner] = useState(false);
  const autoSaveIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    loadData();
    checkExistingDraft();
  }, []);

  // Setup/Cleanup Auto-save Interval
  useEffect(() => {
    if (showModal) {
      autoSaveIntervalRef.current = window.setInterval(saveDraft, 5000);
    } else {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current);
      }
    }
    return () => {
      if (autoSaveIntervalRef.current) clearInterval(autoSaveIntervalRef.current);
    };
  }, [showModal, items, selectedCustomerId, editingInvoice]);

  const loadData = () => {
    setInvoices(dbService.getInvoices());
    setCustomers(dbService.getCustomers());
  };

  const checkExistingDraft = () => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      setShowDraftBanner(true);
    }
  };

  const saveDraft = () => {
    // Only save if there's actually something to save
    if (items.length > 0 || selectedCustomerId) {
      const draftData = {
        selectedCustomerId,
        items,
        editingInvoiceId: editingInvoice?.id || null,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
      setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }
  };

  const restoreDraft = () => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      const { selectedCustomerId, items, editingInvoiceId } = JSON.parse(draft);

      if (editingInvoiceId) {
        const inv = invoices.find(i => i.id === editingInvoiceId);
        if (inv) setEditingInvoice(inv);
      } else {
        setEditingInvoice(null);
      }

      setSelectedCustomerId(selectedCustomerId);
      setItems(items);
      setShowModal(true);
      setShowDraftBanner(false);
    }
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setShowDraftBanner(false);
    setLastSaved(null);
  };

  const addItem = () => {
    const newItem: JobItem = {
      id: Math.random().toString(),
      name: '',
      height: 0,
      width: 0,
      length: 0,
      ratePerUnit: 0,
      labourCost: 0,
      totalCost: 0
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof JobItem, value: any) => {
    const newItems = items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        const area = (updated.height || 0) * (updated.width || 0);
        const multiplier = area > 0 ? area : 1;
        updated.totalCost = (multiplier * (updated.ratePerUnit || 0)) + (updated.labourCost || 0);
        return updated;
      }
      return item;
    });
    setItems(newItems);
  };

  const removeItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const handleOpenCreate = () => {
    setEditingInvoice(null);
    setSelectedCustomerId('');
    setItems([]);
    addItem();
    setShowModal(true);
    setLastSaved(null);
  };

  const handleOpenEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setSelectedCustomerId(invoice.customerId);
    setItems(invoice.items);
    setShowModal(true);
    setLastSaved(null);
  };

  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find(c => c.id === selectedCustomerId);
    if (!customer) return;

    const subTotal = items.reduce((acc, curr) => acc + curr.totalCost, 0);
    const gstPercent = 18;
    const discount = 0;
    const totalAmount = subTotal + (subTotal * gstPercent / 100) - discount;

    if (editingInvoice) {
      const pendingAmount = Math.max(0, totalAmount - editingInvoice.paidAmount);
      const status = pendingAmount <= 0 ? PaymentStatus.PAID : (editingInvoice.paidAmount > 0 ? PaymentStatus.PARTIAL : PaymentStatus.PENDING);

      dbService.updateInvoice(editingInvoice.id, {
        customerId: selectedCustomerId,
        customerName: customer.name,
        items,
        subTotal,
        gstPercent,
        discount,
        totalAmount,
        pendingAmount,
        status,
      });
    } else {
      dbService.addInvoice({
        customerId: selectedCustomerId,
        customerName: customer.name,
        items,
        subTotal,
        gstPercent,
        discount,
        totalAmount,
        paidAmount: 0,
        pendingAmount: totalAmount,
        status: PaymentStatus.PENDING,
        date: new Date().toISOString()
      });
    }

    discardDraft(); // Clear draft on success
    setShowModal(false);
    setItems([]);
    setSelectedCustomerId('');
    setEditingInvoice(null);
    loadData();
  };

  const filteredInvoices = useMemo(() => {
    if (!searchQuery.trim()) return invoices;
    const q = searchQuery.toLowerCase();
    return invoices.filter(inv =>
      inv.invoiceNumber.toLowerCase().includes(q) ||
      inv.customerName.toLowerCase().includes(q) ||
      inv.status.toLowerCase().includes(q)
    );
  }, [invoices, searchQuery]);

  const downloadInvoicePDF = (invoice: Invoice) => {
    try {
      const doc = new jsPDF();
      const customer = customers.find(c => c.id === invoice.customerId);
      const primaryColor = [79, 70, 229];

      // Header
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(28);
      doc.setFont('helvetica', 'bold');
      doc.text('FABRITRACK', 20, 25);
      doc.setFontSize(10);
      doc.text('INDUSTRIAL FABRICATION & WORKSHOP SOLUTIONS', 20, 32);

      doc.setFontSize(22);
      doc.text('INVOICE', 145, 25);
      doc.setFontSize(10);
      doc.text(`# ${invoice.invoiceNumber}`, 145, 32);

      // Info Section
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('FROM:', 20, 55);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('FabriTrack HQ Workshop', 20, 62);
      doc.text('123 Industrial Estate, Sector 5', 20, 67);
      doc.text('GSTIN: 27AAACE1234F1Z1', 20, 72);

      doc.setFont('helvetica', 'bold');
      doc.text('BILL TO:', 120, 55);
      doc.setFont('helvetica', 'normal');
      doc.text(invoice.customerName, 120, 62);
      if (customer) {
        doc.text(customer.address, 120, 67, { maxWidth: 70 });
        doc.text(`Phone: ${customer.phone}`, 120, 80);
      }

      const tableData = invoice.items.map((item, index) => [
        index + 1,
        item.name,
        `${item.height || 0} x ${item.width || 0} ft`,
        `INR ${item.ratePerUnit || 0}`,
        `INR ${item.labourCost || 0}`,
        `INR ${(item.totalCost || 0).toFixed(2)}`
      ]);

      autoTable(doc, {
        startY: 95,
        head: [['#', 'Job Description', 'Measurement', 'Rate', 'Labour', 'Total']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: primaryColor as [number, number, number], textColor: [255, 255, 255], fontStyle: 'bold' },
        styles: { fontSize: 9 },
        margin: { left: 20, right: 20 }
      });

      const finalY = (doc as any).lastAutoTable.finalY + 15;
      doc.setFontSize(10);
      doc.text('Subtotal:', 135, finalY);
      doc.text(`INR ${invoice.subTotal.toFixed(2)}`, 190, finalY, { align: 'right' });
      doc.text(`GST (18%):`, 135, finalY + 7);
      doc.text(`INR ${(invoice.subTotal * 0.18).toFixed(2)}`, 190, finalY + 7, { align: 'right' });

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text('Grand Total:', 135, finalY + 18);
      doc.text(`INR ${invoice.totalAmount.toFixed(2)}`, 190, finalY + 18, { align: 'right' });

      doc.save(`${invoice.invoiceNumber}.pdf`);
    } catch (error) {
      console.error('PDF Generation Error:', error);
      alert('Failed to generate PDF. Please check the items and try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Draft Recovery Banner */}
      {showDraftBanner && !showModal && (
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-4 rounded-3xl shadow-xl flex items-center justify-between animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-2 rounded-xl">
              <History className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold">Unsaved draft found!</p>
              <p className="text-sm text-indigo-100 opacity-90">Would you like to continue where you left off?</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={discardDraft}
              className="px-4 py-2 text-sm font-bold text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-all"
            >
              Discard
            </button>
            <button
              onClick={restoreDraft}
              className="bg-white text-indigo-600 px-6 py-2 rounded-xl font-bold text-sm shadow-lg hover:bg-indigo-50 transition-all active:scale-95"
            >
              Restore Draft
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Invoices</h1>
          <p className="text-gray-500">Manage billing and fabrication quotes.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-5 h-5" />
          Create Invoice
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Invoice #, Customer, or Status..."
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
            <Filter className="w-4 h-4" />
            {filteredInvoices.length} Invoices Found
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Invoice #</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-5">
                    <span className="font-bold text-indigo-600">{inv.invoiceNumber}</span>
                  </td>
                  <td className="px-6 py-5">
                    <p className="font-bold text-gray-900">{inv.customerName}</p>
                    <p className="text-xs text-gray-500">{inv.items.length} items</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="font-bold text-gray-900">₹{inv.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                    {inv.pendingAmount > 0 && (
                      <p className="text-xs text-red-500 font-medium">Pending: ₹{inv.pendingAmount.toLocaleString('en-IN')}</p>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${inv.status === PaymentStatus.PAID ? 'bg-green-100 text-green-700' :
                        inv.status === PaymentStatus.PARTIAL ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                      }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm text-gray-500">
                    {new Date(inv.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(inv)}
                        className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all border border-transparent hover:border-indigo-50"
                        title="Edit Invoice"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => downloadInvoicePDF(inv)}
                        className="p-2.5 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all border border-indigo-50 flex items-center gap-2"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                        <span className="text-xs font-bold hidden sm:block">PDF</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredInvoices.length === 0 && (
            <div className="p-20 text-center">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="w-10 h-10 text-gray-300" />
              </div>
              <h3 className="text-gray-900 font-bold text-lg">
                {searchQuery ? 'No matching invoices' : 'No invoices generated'}
              </h3>
              {searchQuery && <p className="text-gray-500 text-sm mt-1">Try a different search term.</p>}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-6 overflow-y-auto">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-4xl my-8 overflow-hidden">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{editingInvoice ? 'Edit Invoice' : 'New Fabrication Invoice'}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {editingInvoice ? `Updating ${editingInvoice.invoiceNumber}` : 'Measurement-based automated billing system'}
                  </p>
                </div>
                {lastSaved && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-full border border-green-100">
                    <Save className="w-3.5 h-3.5 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Draft Saved at {lastSaved}</span>
                  </div>
                )}
              </div>
              <button onClick={() => setShowModal(false)} className="bg-white p-2 rounded-xl text-gray-400 hover:text-gray-600 shadow-sm border border-gray-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSaveInvoice} className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">Select Customer</label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-2xl border border-gray-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                    required
                  >
                    <option value="">Choose a customer...</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="bg-indigo-50 p-6 rounded-[24px] border border-indigo-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-600 rounded-lg">
                      <ShieldCheck className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest">Billing Info</p>
                      <p className="text-sm font-bold text-gray-900">GST Compliance Active</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Date</p>
                    <p className="font-bold text-gray-900">
                      {editingInvoice ? new Date(editingInvoice.date).toLocaleDateString() : new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold flex items-center gap-2 text-gray-900">
                    <Calculator className="w-5 h-5 text-indigo-600" />
                    Project Measurements & Jobs
                  </h3>
                  <button type="button" onClick={addItem} className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-all border border-indigo-100">
                    + Add New Item
                  </button>
                </div>

                <div className="space-y-6">
                  {items.map((item) => (
                    <div key={item.id} className="p-8 bg-white border border-gray-100 rounded-3xl relative shadow-sm hover:shadow-md transition-shadow group">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="absolute -top-3 -right-3 p-2 bg-red-50 text-red-500 rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-sm border border-red-100 hover:bg-red-500 hover:text-white"
                        type="button"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-5">
                          <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest">Job Name / Specification</label>
                          <input
                            placeholder="e.g. Iron Gate, Staircase Railing"
                            className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={item.name}
                            onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                            required
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest text-center">Height (ft)</label>
                          <input
                            type="number" step="0.01"
                            className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-center"
                            value={item.height || ''}
                            onChange={(e) => updateItem(item.id, 'height', Number(e.target.value))}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest text-center">Width (ft)</label>
                          <input
                            type="number" step="0.01"
                            className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-center"
                            value={item.width || ''}
                            onChange={(e) => updateItem(item.id, 'width', Number(e.target.value))}
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest">Rate (₹/sqft)</label>
                          <input
                            type="number"
                            className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={item.ratePerUnit || ''}
                            onChange={(e) => updateItem(item.id, 'ratePerUnit', Number(e.target.value))}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6 pt-6 border-t border-gray-50">
                        <div className="md:col-span-4">
                          <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest">Labour Cost</label>
                          <input
                            type="number"
                            className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={item.labourCost || ''}
                            onChange={(e) => updateItem(item.id, 'labourCost', Number(e.target.value))}
                          />
                        </div>
                        <div className="md:col-span-8 flex items-center justify-end">
                          <div className="bg-gray-50 px-6 py-4 rounded-2xl flex items-center gap-10">
                            <div className="text-right">
                              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Area</p>
                              <p className="text-sm font-bold text-gray-900">{(item.height * item.width).toFixed(2)} SQFT</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Item Total</p>
                              <p className="text-xl font-black text-indigo-600">₹{item.totalCost.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-100 pt-8 flex flex-col items-end">
                <div className="w-full max-sm:px-4 max-w-sm space-y-4">
                  <div className="flex justify-between items-center text-gray-500">
                    <span className="text-sm font-medium uppercase tracking-widest">Subtotal</span>
                    <span className="font-bold text-gray-900 text-lg">₹{items.reduce((acc, curr) => acc + curr.totalCost, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-500">
                    <span className="text-sm font-medium uppercase tracking-widest">GST (18%)</span>
                    <span className="font-bold text-gray-900 text-lg">₹{(items.reduce((acc, curr) => acc + curr.totalCost, 0) * 0.18).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center pt-5 border-t border-gray-100">
                    <span className="text-sm font-black uppercase tracking-widest text-gray-900 text-right">Total Payable</span>
                    <span className="text-3xl font-black text-indigo-600">₹{(items.reduce((acc, curr) => acc + curr.totalCost, 0) * 1.18).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => { if (confirm('Discard this draft and close?')) { discardDraft(); setShowModal(false); } }} className="flex-1 py-4 bg-gray-50 text-gray-600 rounded-2xl font-bold hover:bg-gray-100 transition-all border border-gray-200">Discard & Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-2xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all">
                  {editingInvoice ? 'Update Invoice' : 'Generate & Save Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;
