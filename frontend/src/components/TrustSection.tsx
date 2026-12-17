import React from 'react';
import { Truck, RefreshCw, ShieldCheck, CreditCard } from 'lucide-react';

const items = [
  { icon: Truck,       title: 'Free & Fast Delivery', desc: 'Ships within 24 hours',   iconClass: 'text-blue-500',   bgClass: 'bg-blue-50 dark:bg-blue-900/20',   glow: 'group-hover:shadow-blue-100 dark:group-hover:shadow-blue-900/30' },
  { icon: RefreshCw,   title: '7-Day Easy Returns',   desc: 'No questions asked',       iconClass: 'text-emerald-500',bgClass: 'bg-emerald-50 dark:bg-emerald-900/20', glow: 'group-hover:shadow-emerald-100 dark:group-hover:shadow-emerald-900/30' },
  { icon: ShieldCheck, title: 'Secure Payments',      desc: '256-bit SSL encrypted',    iconClass: 'text-violet-500', bgClass: 'bg-violet-50 dark:bg-violet-900/20',  glow: 'group-hover:shadow-violet-100 dark:group-hover:shadow-violet-900/30' },
  { icon: CreditCard,  title: 'Pay Your Way',         desc: 'UPI, Cards, Netbanking',   iconClass: 'text-orange-500', bgClass: 'bg-orange-50 dark:bg-orange-900/20',  glow: 'group-hover:shadow-orange-100 dark:group-hover:shadow-orange-900/30' },
];

export const TrustSection = () => (
  <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-100/80 dark:shadow-black/20 overflow-hidden">
    <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-gray-100 dark:divide-gray-800">
      {items.map(({ icon: Icon, title, desc, iconClass, bgClass, glow }, i) => (
        <div key={i} className={`group flex items-center gap-4 p-5 lg:p-6 hover:bg-gray-50/80 dark:hover:bg-white/[0.02] transition-all duration-300 hover:shadow-lg ${glow}`}>
          <div className={`${bgClass} p-3 rounded-xl flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
            <Icon className={`h-5 w-5 ${iconClass}`} />
          </div>
          <div>
            <p className="font-bold text-gray-900 dark:text-white text-sm leading-tight">{title}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{desc}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);
