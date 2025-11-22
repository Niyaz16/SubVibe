
import React, { useState } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { parseSubscriptionText } from '../services/geminiService';
import { Subscription, Frequency, Category, UsageStatus, CURRENCY_MAP } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sub: Omit<Subscription, 'id'>) => void;
  currency: string;
}

const SmartAddModal: React.FC<Props> = ({ isOpen, onClose, onSave, currency }) => {
  const [mode, setMode] = useState<'manual' | 'smart'>('smart');
  const [smartText, setSmartText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const symbol = CURRENCY_MAP[currency] || '$';
  
  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [frequency, setFrequency] = useState<Frequency>(Frequency.MONTHLY);
  const [category, setCategory] = useState<Category>(Category.ENTERTAINMENT);
  const [nextDueDate, setNextDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [usageStatus, setUsageStatus] = useState<UsageStatus>(UsageStatus.USED_OFTEN);

  if (!isOpen) return null;

  const handleSmartProcess = async () => {
    if (!smartText.trim()) return;
    setIsProcessing(true);
    try {
      const result = await parseSubscriptionText(smartText);
      setName(result.name);
      setPrice(result.price.toString());
      setFrequency(result.frequency as Frequency);
      setCategory(result.category as Category);
      if (result.dueDateCandidate) {
         try {
             const d = new Date(result.dueDateCandidate);
             if (!isNaN(d.getTime())) {
                 setNextDueDate(result.dueDateCandidate.split('T')[0]);
             }
         } catch(e) {}
      }
      setMode('manual');
    } catch (error) {
      alert('Failed to extract. Please enter manually.');
      setMode('manual');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = () => {
    onSave({
      name,
      price: parseFloat(price) || 0,
      currency: currency,
      frequency,
      category,
      nextDueDate,
      usageStatus
    });
    setSmartText('');
    setName('');
    setPrice('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b border-slate-100">
           <h2 className="text-lg font-semibold text-slate-800">Add Subscription</h2>
           <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20}/></button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Mode Toggles */}
          <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
            <button 
              onClick={() => setMode('smart')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${mode === 'smart' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Sparkles size={16} /> Smart Paste
            </button>
            <button 
              onClick={() => setMode('manual')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'manual' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Manual Entry
            </button>
          </div>

          {mode === 'smart' ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">Paste a transaction description or a snippet like "Netflix {symbol}15.99 monthly on the 14th".</p>
              <textarea
                value={smartText}
                onChange={(e) => setSmartText(e.target.value)}
                placeholder={`e.g. Spotify Premium ${symbol}11.99 monthly...`}
                className="w-full h-32 p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-slate-700"
              />
              <button
                onClick={handleSmartProcess}
                disabled={isProcessing || !smartText}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <><Sparkles size={20} /> Extract Details</>}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">Price</label>
                   <div className="relative">
                     <span className="absolute left-3 top-2.5 text-slate-400">{symbol}</span>
                     <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="w-full pl-7 p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                   </div>
                </div>
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">Cycle</label>
                   <select value={frequency} onChange={e => setFrequency(e.target.value as Frequency)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none">
                     {Object.values(Frequency).map(f => <option key={f} value={f}>{f}</option>)}
                   </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
                   <select value={category} onChange={e => setCategory(e.target.value as Category)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none">
                     {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">Next Due</label>
                   <input type="date" value={nextDueDate} onChange={e => setNextDueDate(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Usage Status</label>
                <div className="flex gap-2">
                   {[UsageStatus.USED_OFTEN, UsageStatus.USED_RARELY, UsageStatus.UNUSED].map((status) => (
                     <button
                       key={status}
                       onClick={() => setUsageStatus(status)}
                       className={`flex-1 py-2 px-1 rounded-lg text-xs font-medium transition-colors border ${
                         usageStatus === status 
                         ? status === UsageStatus.USED_OFTEN ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                         : status === UsageStatus.USED_RARELY ? 'bg-amber-50 border-amber-200 text-amber-700'
                         : 'bg-rose-50 border-rose-200 text-rose-700'
                         : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                       }`}
                     >
                       {status}
                     </button>
                   ))}
                </div>
              </div>

              <button
                onClick={handleSave}
                className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors"
              >
                Save Subscription
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartAddModal;
