
import React, { useState, useEffect } from 'react';
import { Plus, FolderOpen, File, Image as ImageIcon, Trash2, Search, Link as LinkIcon, Download, X, UploadCloud, FileText } from 'lucide-react';
import { dbService } from '../services/db';
import { WorkshopDocument, Customer } from '../types';

const Documents = () => {
  const [documents, setDocuments] = useState<WorkshopDocument[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setDocuments(dbService.getDocuments());
    setCustomers(dbService.getCustomers());
  };

  const handleUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const customerId = formData.get('customerId') as string;
    const customer = customers.find(c => c.id === customerId);

    dbService.addDocument({
      name: formData.get('name') as string,
      type: 'PDF',
      size: '1.2 MB',
      customerId,
      customerName: customer?.name,
      url: 'https://placehold.co/600x400/png?text=Blueprint+Placeholder'
    });

    setShowModal(false);
    loadData();
  };

  const handleDelete = (id: string) => {
    if (confirm('Permanently delete this document?')) {
      dbService.deleteDocument(id);
      loadData();
    }
  };

  const filteredDocs = documents.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.customerName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Project Documents</h1>
          <p className="text-gray-500">Blueprints, PDF orders, and technical specifications.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg"
        >
          <UploadCloud className="w-5 h-5" />
          Upload File
        </button>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by file name or customer..." 
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50/50 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest hidden md:flex">
          <FolderOpen className="w-4 h-4" />
          {documents.length} Files Stored
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredDocs.map((doc) => (
          <div key={doc.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:border-indigo-500 transition-all group relative overflow-hidden">
            <div className="flex items-start justify-between mb-6">
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-[24px] group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                {doc.type === 'PDF' ? <FileText className="w-8 h-8" /> : <ImageIcon className="w-8 h-8" />}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => handleDelete(doc.id)} className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                    <Trash2 className="w-4 h-4" />
                 </button>
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 truncate pr-4">{doc.name}</h3>
            <div className="mt-2 space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                <LinkIcon className="w-3 h-3 text-indigo-500" />
                <span className="truncate">{doc.customerName || 'General Document'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">{doc.size} • {new Date(doc.uploadDate).toLocaleDateString()}</span>
              </div>
            </div>

            <a 
              href={doc.url} 
              target="_blank" 
              rel="noreferrer"
              className="mt-6 w-full py-3 bg-gray-50 text-gray-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-indigo-600 hover:text-white transition-all"
            >
              <Download className="w-4 h-4" />
              Download File
            </a>
          </div>
        ))}

        {filteredDocs.length === 0 && (
          <div className="col-span-full py-32 text-center bg-gray-50/50 rounded-[3rem] border-2 border-dashed border-gray-200">
             <UploadCloud className="w-16 h-16 text-gray-200 mx-auto mb-4" />
             <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Drop files here to start uploading</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in zoom-in-95 duration-200">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-10 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
               <div>
                  <h2 className="text-2xl font-black text-gray-900">Upload Project File</h2>
                  <p className="text-sm text-gray-500 mt-1">Store blueprints and site images safely</p>
               </div>
               <button onClick={() => setShowModal(false)} className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-indigo-600 transition-all shadow-sm">
                  <X className="w-6 h-6" />
               </button>
            </div>
            <form onSubmit={handleUpload} className="p-10 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">File Display Name</label>
                <input name="name" placeholder="e.g. Iron Gate Design V2" className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-indigo-500 font-bold" required />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Link to Customer (Optional)</label>
                <select name="customerId" className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-gray-700 cursor-pointer appearance-none">
                  <option value="">Workshop General</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="border-2 border-dashed border-indigo-100 rounded-[2rem] p-8 text-center bg-indigo-50/30 hover:bg-indigo-50 transition-colors cursor-pointer group">
                  <input type="file" className="hidden" id="file-upload" />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <UploadCloud className="w-12 h-12 text-indigo-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                    <p className="text-sm font-bold text-indigo-600">Click to browse blueprints</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Supports PDF, PNG, JPG (Max 10MB)</p>
                  </label>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 bg-gray-50 text-gray-500 rounded-2xl font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 active:scale-95 transition-all">Start Upload</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
