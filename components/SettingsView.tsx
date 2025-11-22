
import React from 'react';
import { Download, Trash2, Globe, Database, Check } from 'lucide-react';
import { CURRENCY_MAP } from '../types';

interface Props {
  currency: string;
  onCurrencyChange: (code: string) => void;
  onExport: () => void;
  onClear: () => void;
}

const SettingsView: React.FC<Props> = ({ currency, onCurrencyChange, onExport, onClear }) => {
  return (
    <div className="space-y-6">
      {/* Preferences Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Globe size={20} className="text-indigo-500" /> 
          Preferences
        </h3>
        
        <div className="max-w-sm">
          <label className="block text-sm font-medium text-slate-600 mb-2">
            Display Currency
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.keys(CURRENCY_MAP).map((code) => (
              <button
                key={code}
                onClick={() => onCurrencyChange(code)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border transition-all
                  ${currency === code 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-500' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                  }`}
              >
                <span>{CURRENCY_MAP[code]}</span>
                <span>{code}</span>
                {currency === code && <Check size={14} />}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-2">
            This changes the display symbol only. It does not convert values.
          </p>
        </div>
      </div>

      {/* Data Management Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Database size={20} className="text-slate-500" /> 
          Data Management
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div>
              <h4 className="font-medium text-slate-900">Export Data</h4>
              <p className="text-sm text-slate-500">Download your subscriptions as a JSON file.</p>
            </div>
            <button 
              onClick={onExport}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors shadow-sm"
            >
              <Download size={16} /> Export
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-rose-50 rounded-xl border border-rose-100">
            <div>
              <h4 className="font-medium text-rose-900">Clear All Data</h4>
              <p className="text-sm text-rose-600">Permanently remove all local data.</p>
            </div>
            <button 
              onClick={() => {
                if (confirm("Are you sure you want to delete all subscriptions? This cannot be undone.")) {
                  onClear();
                }
              }}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-rose-200 rounded-lg text-rose-600 hover:bg-rose-50 font-medium text-sm transition-colors shadow-sm"
            >
              <Trash2 size={16} /> Clear
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
