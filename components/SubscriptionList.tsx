
import React from 'react';
import { Subscription, Category, UsageStatus, CURRENCY_MAP } from '../types';
import { Trash2, Edit3, MoreHorizontal } from 'lucide-react';

interface Props {
  subscriptions: Subscription[];
  onDelete: (id: string) => void;
  onEdit: (sub: Subscription) => void;
  currency: string;
}

const CategoryIcon: React.FC<{ category: Category }> = ({ category }) => {
  const icon = {
    [Category.ENTERTAINMENT]: '🎬',
    [Category.SOFTWARE]: '💻',
    [Category.FITNESS]: '🏋️',
    [Category.UTILITIES]: '💡',
    [Category.OTHER]: '📦',
  }[category] || '📦';
  return <span>{icon}</span>;
}

const SubscriptionList: React.FC<Props> = ({ subscriptions, onDelete, onEdit, currency }) => {
  const symbol = CURRENCY_MAP[currency] || '$';

  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
        <p className="text-slate-400 mb-2">No subscriptions yet.</p>
        <p className="text-sm text-slate-400">Click "Add New" to get started.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase font-medium tracking-wider">
            <th className="p-4">Service</th>
            <th className="p-4">Cost</th>
            <th className="p-4 hidden sm:table-cell">Frequency</th>
            <th className="p-4 hidden md:table-cell">Next Due</th>
            <th className="p-4 text-center">Status</th>
            <th className="p-4"></th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((sub) => (
            <tr key={sub.id} className="border-b border-slate-50 last:border-none hover:bg-slate-50/50 transition-colors group">
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-lg">
                    <CategoryIcon category={sub.category} />
                  </div>
                  <div>
                     <p className="font-medium text-slate-900">{sub.name}</p>
                     <p className="text-xs text-slate-500 md:hidden">{sub.category}</p>
                  </div>
                </div>
              </td>
              <td className="p-4 font-medium text-slate-900">{symbol}{sub.price}</td>
              <td className="p-4 text-slate-600 text-sm hidden sm:table-cell">{sub.frequency}</td>
              <td className="p-4 text-slate-600 text-sm hidden md:table-cell">
                 {new Date(sub.nextDueDate).toLocaleDateString()}
              </td>
              <td className="p-4 text-center">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                  ${sub.usageStatus === UsageStatus.USED_OFTEN ? 'bg-emerald-100 text-emerald-800' : ''}
                  ${sub.usageStatus === UsageStatus.USED_RARELY ? 'bg-amber-100 text-amber-800' : ''}
                  ${sub.usageStatus === UsageStatus.UNUSED ? 'bg-rose-100 text-rose-800' : ''}
                `}>
                  {sub.usageStatus}
                </span>
              </td>
              <td className="p-4 text-right">
                <button onClick={() => onDelete(sub.id)} className="text-slate-300 hover:text-rose-500 p-2 transition-colors">
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SubscriptionList;
