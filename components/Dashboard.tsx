
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Subscription, UsageStatus, Frequency, CURRENCY_MAP } from '../types';
import { TrendingUp, AlertCircle, CheckCircle, Wallet } from 'lucide-react';

interface DashboardProps {
  subscriptions: Subscription[];
  insight?: string;
  isLoadingInsight: boolean;
  currency: string;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444']; // Green, Amber, Red

const Dashboard: React.FC<DashboardProps> = ({ subscriptions, insight, isLoadingInsight, currency }) => {
  
  const symbol = CURRENCY_MAP[currency] || '$';

  // Calculate Monthly Total (rough estimate)
  const totalMonthlyCost = subscriptions.reduce((acc, sub) => {
    let monthlyPrice = sub.price;
    if (sub.frequency === Frequency.YEARLY) monthlyPrice = sub.price / 12;
    if (sub.frequency === Frequency.WEEKLY) monthlyPrice = sub.price * 4;
    return acc + monthlyPrice;
  }, 0);

  const usageData = [
    { name: 'Used Often', value: subscriptions.filter(s => s.usageStatus === UsageStatus.USED_OFTEN).length },
    { name: 'Used Rarely', value: subscriptions.filter(s => s.usageStatus === UsageStatus.USED_RARELY).length },
    { name: 'Unused', value: subscriptions.filter(s => s.usageStatus === UsageStatus.UNUSED).length },
  ].filter(d => d.value > 0);

  const upcoming = subscriptions
    .map(s => ({ ...s, daysUntil: Math.ceil((new Date(s.nextDueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) }))
    .filter(s => s.daysUntil >= 0 && s.daysUntil <= 14)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-sm font-medium">Monthly Spend</p>
            <h3 className="text-2xl font-bold text-slate-900">{symbol}{totalMonthlyCost.toFixed(2)}</h3>
          </div>
          <div className="bg-indigo-50 p-3 rounded-full text-indigo-600">
            <Wallet size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-sm font-medium">Active Subs</p>
            <h3 className="text-2xl font-bold text-slate-900">{subscriptions.length}</h3>
          </div>
          <div className="bg-emerald-50 p-3 rounded-full text-emerald-600">
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-sm font-medium">Wasted Value</p>
             {/* Rough calc: sum of unused items */}
            <h3 className="text-2xl font-bold text-slate-900">
              {symbol}{subscriptions
                .filter(s => s.usageStatus === UsageStatus.UNUSED)
                .reduce((acc, s) => acc + (s.frequency === Frequency.YEARLY ? s.price/12 : s.price), 0)
                .toFixed(2)}
              <span className="text-xs font-normal text-slate-400">/mo</span>
            </h3>
          </div>
          <div className="bg-rose-50 p-3 rounded-full text-rose-600">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="text-lg font-semibold text-slate-800 mb-4">Usage Breakdown</h4>
          {usageData.length > 0 ? (
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={usageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {usageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="ml-8 space-y-2">
                 {usageData.map((entry, index) => (
                   <div key={entry.name} className="flex items-center gap-2">
                     <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></div>
                     <span className="text-sm text-slate-600">{entry.name} ({entry.value})</span>
                   </div>
                 ))}
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">No data yet</div>
          )}
          
          {/* AI Insight */}
          <div className="mt-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex items-start gap-3">
              <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600 mt-1">
                 <TrendingUp size={18} />
              </div>
              <div>
                 <h5 className="text-sm font-semibold text-slate-900">Gemini Spending Insight</h5>
                 <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                   {isLoadingInsight ? <span className="animate-pulse">Analyzing your subscriptions...</span> : insight || "Add API Key and subscriptions to see insights."}
                 </p>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Bills */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
           <h4 className="text-lg font-semibold text-slate-800 mb-4">Due Soon</h4>
           <div className="space-y-3">
             {upcoming.length === 0 && <p className="text-sm text-slate-400">No bills due in next 14 days.</p>}
             {upcoming.map(sub => (
               <div key={sub.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-lg">
                     {sub.category === 'Entertainment' ? '🎬' : sub.category === 'Software' ? '💻' : '📄'}
                   </div>
                   <div>
                     <p className="font-medium text-slate-900">{sub.name}</p>
                     <p className="text-xs text-slate-500">{sub.daysUntil === 0 ? 'Due Today' : `In ${sub.daysUntil} days`}</p>
                   </div>
                 </div>
                 <span className="font-semibold text-slate-700">{symbol}{sub.price}</span>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
