
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  FileText, 
  CreditCard, 
  PieChart, 
  Settings as SettingsIcon, 
  LogOut, 
  Menu, 
  X, 
  Sparkles,
  DollarSign,
  Receipt,
  FolderOpen
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Materials from './pages/Materials';
import Invoices from './pages/Invoices';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import Expenses from './pages/Expenses';
import Documents from './pages/Documents';
import AISettings from './pages/AISettings';
import ImageGen from './components/ImageGen';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('fabritrack_token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isImageGenOpen, setImageGenOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Customers', icon: Users, path: '/customers' },
    { name: 'Materials', icon: Package, path: '/materials' },
    { name: 'Invoices', icon: FileText, path: '/invoices' },
    { name: 'Payments', icon: CreditCard, path: '/payments' },
    { name: 'Expenses', icon: Receipt, path: '/expenses' },
    { name: 'Documents', icon: FolderOpen, path: '/documents' },
    { name: 'Reports', icon: PieChart, path: '/reports' },
    { name: 'Settings', icon: SettingsIcon, path: '/settings' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('fabritrack_token');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className={`bg-slate-900 text-white w-64 flex-shrink-0 transition-all duration-300 z-30 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'}`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Package className="w-6 h-6" />
            </div>
            {isSidebarOpen && <span className="text-xl font-bold tracking-tight">FabriTrack</span>}
          </div>
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="lg:hidden text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-6 px-4 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                location.pathname === item.path 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isSidebarOpen && <span className="font-medium">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-8 w-full px-4">
          <button 
            onClick={handleLogout}
            className={`flex items-center gap-4 px-4 py-3 w-full rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all`}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 z-20">
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="lg:hidden">
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setImageGenOpen(true)}
              className="flex items-center gap-2 bg-purple-50 text-purple-600 px-4 py-2 rounded-full font-medium hover:bg-purple-100 transition-colors border border-purple-200"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">AI Designer</span>
            </button>
            <div className="h-8 w-px bg-gray-200 mx-2" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold">Alex Smith</p>
                <p className="text-xs text-gray-500">Workshop Admin</p>
              </div>
              <img src="https://picsum.photos/seed/user/40/40" className="w-10 h-10 rounded-full border-2 border-indigo-100" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gray-50">
          {children}
        </div>

        {isImageGenOpen && <ImageGen onClose={() => setImageGenOpen(false)} />}
      </main>
    </div>
  );
};

const Login = () => {
  const navigate = useNavigate();
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('fabritrack_token', 'mock_jwt_token_123');
    navigate('/');
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 to-slate-900 p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">
        <div className="flex flex-col items-center mb-10">
          <div className="bg-indigo-600 p-4 rounded-2xl mb-4 shadow-xl shadow-indigo-600/40">
            <Package className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">FabriTrack</h1>
          <p className="text-gray-500 mt-2">Fabrication Excellence Management</p>
        </div>
        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
            <input type="email" defaultValue="admin@fabritrack.com" className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input type="password" defaultValue="password123" className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" required />
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95">
            Sign In
          </button>
        </form>
        <p className="text-center mt-8 text-gray-500">
          New here? <Link to="/register" className="text-indigo-600 font-bold">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

const Register = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 to-slate-900 p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8">Register Workshop</h1>
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); navigate('/login'); }}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">First Name</label>
              <input className="w-full p-3 border rounded-xl" placeholder="John" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Last Name</label>
              <input className="w-full p-3 border rounded-xl" placeholder="Doe" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Workshop Name</label>
            <input className="w-full p-3 border rounded-xl" placeholder="Elite Fabrication Works" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input className="w-full p-3 border rounded-xl" placeholder="contact@elitefab.com" />
          </div>
          <button className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold">Register Now</button>
        </form>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/materials" element={<Materials />} />
                <Route path="/invoices" element={<Invoices />} />
                <Route path="/payments" element={<Payments />} />
                <Route path="/expenses" element={<Expenses />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<AISettings />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;
