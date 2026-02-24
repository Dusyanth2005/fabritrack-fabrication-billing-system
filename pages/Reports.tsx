
import React, { useState, useEffect } from 'react';
import { Download, FileSpreadsheet, FileText, Filter, Calendar, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { dbService } from '../services/db';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Reports = () => {
  const [data, setData] = useState({
    totalSales: 0,
    totalExpenses: 0,
    netProfit: 0,
    categoryExpenses: [],
    monthlyPerformance: []
  });

  useEffect(() => {
    const invoices = dbService.getInvoices();
    const expenses = dbService.getExpenses();
    const payments = dbService.getPayments();
    
    const totalSales = invoices.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const totalPaymentsReceived = payments.reduce((acc, curr) => acc + curr.amount, 0);

    // Dynamic Expense Categorization
    const expCats: Record<string, number> = {};
    expenses.forEach(e => {
      expCats[e.category] = (expCats[e.category] || 0) + e.amount;
    });

    const categoryExpenses = Object.entries(expCats).map(([name, value]) => ({ name, value }));

    // Mock Monthly Data for visualization
    const monthlyPerformance = [
      { name: 'Prev Month', sales: totalSales * 0.8, expenses: totalExpenses * 0.9 },
      { name: 'Current Month', sales: totalSales, expenses: totalExpenses },
    ];

    setData({
      totalSales,
      totalExpenses,
      netProfit: totalSales - totalExpenses,
      categoryExpenses: categoryExpenses as any,
      monthlyPerformance: monthlyPerformance as any
    });
  }, []);

  const exportCSV = () => {
    const invoices = dbService.getInvoices();
    const headers = "Invoice Number,Customer,Total Amount,Paid Amount,Status,Date\n";
    const rows = invoices.map(i => `${i.invoiceNumber},${i.customerName},${i.totalAmount},${i.paidAmount},${i.status},${i.date}`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Business Intelligence</h1>
          <p className="text-gray-500">Real-time financial performance tracking.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={exportCSV}
            className="bg-white border border-gray-200 text-gray-600 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-gray-50 transition-all shadow-sm"
          >
            <FileSpreadsheet className="w-5 h-5" />
            Export Ledger
          </button>
          <button className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
            <Download className="w-5 h-5" />
            PDF Summary
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Total Invoiced</p>
           <div className="flex items-end justify-between">
              <h2 className="text-3xl font-black text-gray-900">₹{data.totalSales.toLocaleString('en-IN')}</h2>
              <div className="flex items-center gap-1 text-green-500 text-xs font-bold mb-1">
                 <ArrowUpRight className="w-3 h-3" />
                 12%
              </div>
           </div>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Total Expenses</p>
           <div className="flex items-end justify-between">
              <h2 className="text-3xl font-black text-red-600">₹{data.totalExpenses.toLocaleString('en-IN')}</h2>
              <div className="flex items-center gap-1 text-red-500 text-xs font-bold mb-1">
                 <ArrowUpRight className="w-3 h-3" />
                 5%
              </div>
           </div>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Net Workshop Profit</p>
           <div className="flex items-end justify-between">
              <h2 className="text-3xl font-black text-emerald-600">₹{data.netProfit.toLocaleString('en-IN')}</h2>
              <div className="flex items-center gap-1 text-emerald-500 text-xs font-bold mb-1">
                 <TrendingUp className="w-3 h-3" />
                 High
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
            <h3 className="text-xl font-black text-gray-900 mb-8">Profitability Benchmark</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyPerformance}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                   <YAxis hide />
                   <Tooltip 
                     cursor={{fill: '#f8fafc'}}
                     contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                     formatter={(value) => [`₹${value}`, 'Amount']}
                   />
                   <Bar dataKey="sales" name="Workshop Sales" fill="#6366f1" radius={[12, 12, 0, 0]} barSize={50} />
                   <Bar dataKey="expenses" name="Overhead Costs" fill="#f43f5e" radius={[12, 12, 0, 0]} barSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
            <h3 className="text-xl font-black text-gray-900 mb-8">Recent Ledger Events</h3>
            <div className="space-y-4">
              {dbService.getPayments().slice(0, 5).map((pay) => (
                <div key={pay.id} className="flex items-center justify-between p-6 rounded-3xl border border-gray-50 hover:bg-gray-50 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">Payment Received via {pay.method}</p>
                      <p className="text-xs text-gray-400">{new Date(pay.paymentDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p className="font-black text-lg text-emerald-600">+₹{pay.amount.toLocaleString('en-IN')}</p>
                </div>
              ))}
              {dbService.getPayments().length === 0 && (
                 <div className="text-center py-20 bg-gray-50/50 rounded-[2.5rem] border-2 border-dashed border-gray-100">
                    <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">No ledger activities yet</p>
                 </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 h-full">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 h-full">
            <h3 className="text-xl font-black text-gray-900 mb-8">Expense Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categoryExpenses}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {data.categoryExpenses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                    formatter={(value) => [`₹${value}`, 'Amount']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-8 space-y-4">
               {data.categoryExpenses.map((item: any, idx) => (
                 <div key={idx} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl">
                   <div className="flex items-center gap-3">
                     <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                     <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">{item.name}</span>
                   </div>
                   <span className="text-sm font-black text-gray-900">₹{item.value.toLocaleString('en-IN')}</span>
                 </div>
               ))}
               {data.categoryExpenses.length === 0 && (
                 <p className="text-center text-xs text-gray-400 italic">No categorized expenses</p>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
