
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, Package, AlertTriangle, X, Tag, Filter, ChevronDown, MoreVertical } from 'lucide-react';
import { dbService } from '../services/db';
import { Material, MaterialUnit } from '../types';

const CATEGORIES = ['Steel', 'Iron', 'Aluminum', 'Pipes', 'Sheets', 'Rods', 'Hardware', 'Consumables', 'Other'];

const Materials = () => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = () => {
    setMaterials(dbService.getMaterials());
  };

  const filteredMaterials = useMemo(() => {
    return materials.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                           m.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [materials, search, categoryFilter]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const materialData = {
      name: formData.get('name') as string,
      category: formData.get('category') as string,
      unit: formData.get('unit') as MaterialUnit,
      rate: Number(formData.get('rate')),
      stockQuantity: Number(formData.get('stockQuantity')),
      minStockLevel: Number(formData.get('minStockLevel')),
    };

    if (editingMaterial) {
      dbService.updateMaterial(editingMaterial.id, materialData);
    } else {
      dbService.addMaterial(materialData);
    }
    
    setShowModal(false);
    setEditingMaterial(null);
    loadMaterials();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this material from inventory?')) {
      dbService.deleteMaterial(id);
      loadMaterials();
    }
  };

  const lowStockCount = materials.filter(m => m.stockQuantity < m.minStockLevel).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Material Inventory</h1>
          <p className="text-gray-500">Track raw materials, pipes, and fabrication components.</p>
        </div>
        <div className="flex items-center gap-3">
          {lowStockCount > 0 && (
            <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-sm border border-red-100 animate-pulse">
              <AlertTriangle className="w-4 h-4" />
              {lowStockCount} items need restocking
            </div>
          )}
          <button 
            onClick={() => { setShowModal(true); setEditingMaterial(null); }}
            className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            New Material
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-6 space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Quick Search</label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by name, grade or category..." 
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50/50 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="md:col-span-4 space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Filter Category</label>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select 
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl border border-gray-100 bg-gray-50/50 appearance-none focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer font-medium text-gray-700"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="md:col-span-2">
           <div className="bg-gray-50/50 border border-gray-100 rounded-2xl p-3.5 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Total SKUs</p>
              <p className="text-xl font-black text-gray-900 leading-none mt-1">{filteredMaterials.length}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredMaterials.map((material) => (
          <div key={material.id} className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 hover:border-indigo-300 transition-all group relative overflow-hidden">
            <div className="flex items-start justify-between mb-6">
              <div className={`p-4 rounded-[2rem] transition-colors ${material.stockQuantity < material.minStockLevel ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'}`}>
                <Package className="w-8 h-8" />
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => { setEditingMaterial(material); setShowModal(true); }} 
                  className="p-3 bg-white text-gray-400 hover:text-indigo-600 rounded-2xl shadow-sm border border-gray-100 hover:rotate-12 transition-all"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(material.id)} 
                  className="p-3 bg-white text-gray-400 hover:text-red-600 rounded-2xl shadow-sm border border-gray-100 hover:-rotate-12 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 inline-block">
                  {material.category}
                </span>
                <h3 className="text-2xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors leading-tight">{material.name}</h3>
              </div>

              <div className="flex items-center gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Standard Rate</p>
                  <p className="font-black text-gray-900">₹{material.rate.toLocaleString('en-IN')}<span className="text-[10px] text-gray-400 font-medium ml-1">/ {material.unit}</span></p>
                </div>
                <div className="h-8 w-px bg-gray-100" />
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Min Stock</p>
                  <p className="font-bold text-gray-600">{material.minStockLevel} {material.unit}</p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-50 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Available Quantity</p>
                <p className={`text-4xl font-black ${material.stockQuantity < material.minStockLevel ? 'text-red-600' : 'text-gray-900'}`}>
                  {material.stockQuantity}<span className="text-sm font-bold text-gray-300 ml-1 uppercase">{material.unit}</span>
                </p>
              </div>
              {material.stockQuantity < material.minStockLevel && (
                <div className="flex items-center gap-1 text-red-500 bg-red-50 px-4 py-2 rounded-2xl font-bold text-xs border border-red-100">
                  <AlertTriangle className="w-4 h-4" />
                  RESTOCK
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredMaterials.length === 0 && (
          <div className="col-span-full py-32 text-center bg-gray-50/50 rounded-[4rem] border-2 border-dashed border-gray-100">
            <Package className="w-20 h-20 text-gray-200 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-900">No materials found</h3>
            <p className="text-gray-400 max-w-xs mx-auto mt-2">Try adjusting your search filters or add a new material to the catalog.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="p-10 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900">{editingMaterial ? 'Edit Material SKU' : 'Catalog New Material'}</h2>
                  <p className="text-sm text-gray-500">Inventory and pricing management</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-indigo-600 transition-all shadow-sm">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Material Name</label>
                  <input 
                    name="name" 
                    defaultValue={editingMaterial?.name} 
                    className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900" 
                    placeholder="e.g. Mild Steel Sheet 2mm"
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Category</label>
                  <div className="relative">
                    <select name="category" defaultValue={editingMaterial?.category || 'Steel'} className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none font-bold text-gray-700 cursor-pointer">
                      {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <Tag className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Billing Unit</label>
                  <select name="unit" defaultValue={editingMaterial?.unit || MaterialUnit.KG} className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none font-bold">
                    <option value={MaterialUnit.KG}>Kilogram (kg)</option>
                    <option value={MaterialUnit.FT}>Feet (ft)</option>
                    <option value={MaterialUnit.INCH}>Inch (in)</option>
                    <option value={MaterialUnit.PIECE}>Piece (pc)</option>
                    <option value={MaterialUnit.SQFT}>Sq Feet (sqft)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Rate (₹/Unit)</label>
                  <input name="rate" type="number" step="0.01" defaultValue={editingMaterial?.rate} className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none font-black" placeholder="0.00" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Min. Alert Level</label>
                  <input name="minStockLevel" type="number" defaultValue={editingMaterial?.minStockLevel || 50} className="w-full px-5 py-4 rounded-2xl border border-red-100 bg-red-50 focus:ring-2 focus:ring-red-500 outline-none font-bold text-red-600" required />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Initial Opening Stock</label>
                <input name="stockQuantity" type="number" defaultValue={editingMaterial?.stockQuantity} className="w-full px-5 py-5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none text-2xl font-black text-indigo-600" placeholder="0" required />
              </div>

              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 bg-gray-50 text-gray-500 rounded-[1.5rem] font-bold hover:bg-gray-100 transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-5 bg-indigo-600 text-white rounded-[1.5rem] font-bold shadow-2xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95">
                  {editingMaterial ? 'Update Inventory' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Materials;
