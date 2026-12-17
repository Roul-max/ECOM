import React, { useEffect, useState } from 'react';
import { Tag, CreditCard, Truck, Zap } from 'lucide-react';
import { ApiService } from '../../services/api';

const ICON_MAP: Record<string, React.ElementType> = { Zap, CreditCard, Truck, Tag };

const FALLBACK = [
  { icon: 'Zap', text: 'Flash Sale — Up to 80% OFF today only' },
  { icon: 'CreditCard', text: 'Extra 10% off on HDFC & ICICI Bank Cards' },
  { icon: 'Truck', text: 'Free delivery on orders above ₹499' },
  { icon: 'Tag', text: 'Use code IMPULSE10 for ₹100 off your first order' },
];

export const AnnouncementBar = () => {
  const [offers, setOffers] = useState(FALLBACK);

  useEffect(() => {
    ApiService.getAnnouncements()
      .then(data => { if (data?.length > 0) setOffers(data); })
      .catch(() => {});
  }, []);

  const doubled = [...offers, ...offers];

  return (
    <div className="bg-gray-950 text-white py-2 overflow-hidden relative z-40 border-b border-white/5">
      <div className="flex animate-marquee whitespace-nowrap">
        {doubled.map((offer, i) => {
          const Icon = ICON_MAP[offer.icon] || Tag;
          return (
            <span key={i} className="inline-flex items-center gap-2 mx-8 text-xs font-medium text-white/70">
              <Icon className="h-3 w-3 text-primary-400 flex-shrink-0" />
              {offer.text}
              <span className="text-white/20 mx-2">·</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
