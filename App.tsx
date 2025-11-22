
import React, { useState, useEffect } from 'react';
import { Plus, LayoutDashboard, List, Settings, Zap } from 'lucide-react';
import Dashboard from './components/Dashboard';
import SubscriptionList from './components/SubscriptionList';
import SmartAddModal from './components/SmartAddModal';
import SettingsView from './components/SettingsView';
import { Subscription } from './types';
import { analyzeSpending } from './services/geminiService';

const LOCAL_STORAGE_KEY = 'subvibe_data';
const CURRENCY_KEY = 'subvibe_currency';

function App() {
  const [view, setView] = useState<'dashboard' | 'list' | 'settings'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [currency, setCurrency] = useState('USD');
  const [insight, setInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState(false);

  // Load Data & Currency
  useEffect(() => {
    const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
    const savedCurrency = localStorage.getItem(CURRENCY_KEY);
    
    if (savedData) setSubscriptions(JSON.parse(savedData));
    if (savedCurrency) setCurrency(savedCurrency);
  }, []);

  // Save Data
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(subscriptions));
  }, [subscriptions]);

  // Save Currency
  useEffect(() => {
    localStorage.setItem(CURRENCY_KEY, currency);
  }, [currency]);

  // Auto-generate insight when subs change
  useEffect(() => {
    if (subscriptions.length > 0 && process.env.API_KEY) {
      const timer = setTimeout(async () => {
        setLoadingInsight(true);
        try {
          const text = await analyzeSpending(subscriptions);
          setInsight(text);
        } catch(e) { 
          console.error(e); 
        } finally {
          setLoadingInsight(false);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [subscriptions.length]);

  const handleAddSubscription = (subData: Omit<Subscription, 'id'>) => {
    const newSub: Subscription = {
      ...subData,
      id: crypto.randomUUID(),
    };
    setSubscriptions(prev => [...prev, newSub]);
  };

  const handleDelete = (id: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== id));
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(subscriptions, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `subvibe_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearData = () => {
    setSubscriptions([]);
    setInsight('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-30 bg-opacity-80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2" onClick={() => setView('dashboard')}>
            <div className="bg-indigo-600 p-1.5 rounded-lg cursor-pointer">
              <Zap className="text-white" size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800 cursor-pointer">SubVibe</span>
          </div>
          
          <div className="flex items-center gap-4">
             {!process.env.API_KEY && (
               <span className="hidden md:inline-block text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded border border-amber-200">
                 Demo Mode: No API Key
               </span>
             )}
             <button 
               onClick={() => setIsModalOpen(true)}
               className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
             >
               <Plus size={18} />
               <span className="hidden sm:inline">Add New</span>
             </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* View Switcher */}
        <div className="flex items-center gap-2 md:gap-4 mb-8 overflow-x-auto pb-2 no-scrollbar">
          <button 
            onClick={() => setView('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${view === 'dashboard' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button 
            onClick={() => setView('list')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${view === 'list' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <List size={18} /> Subscriptions
          </button>
          <button 
            onClick={() => setView('settings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${view === 'settings' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Settings size={18} /> Settings
          </button>
        </div>

        {view === 'dashboard' && (
          <Dashboard 
            subscriptions={subscriptions} 
            insight={insight} 
            isLoadingInsight={loadingInsight} 
            currency={currency}
          />
        )}
        
        {view === 'list' && (
          <SubscriptionList 
            subscriptions={subscriptions} 
            onDelete={handleDelete} 
            onEdit={() => {}} 
            currency={currency}
          />
        )}

        {view === 'settings' && (
          <SettingsView 
            currency={currency}
            onCurrencyChange={setCurrency}
            onExport={handleExportData}
            onClear={handleClearData}
          />
        )}
      </main>

      <SmartAddModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleAddSubscription} 
        currency={currency}
      />
    </div>
  );
}

export default App;
