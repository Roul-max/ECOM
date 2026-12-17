import React, { useState } from 'react';
import { APP_NAME } from '../../constants';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, ArrowRight, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { Logo } from './Logo';
import { Link } from 'react-router-dom';

const links = {
  Shop: [
    { label: 'New Arrivals', href: '/products' },
    { label: 'Best Sellers', href: '/products' },
    { label: 'Deals & Offers', href: '/products' },
    { label: 'All Categories', href: '/products' },
  ],
  Support: [
    { label: 'Track Order', href: '/orders' },
    { label: 'Returns & Refunds', href: '#' },
    { label: 'Shipping Policy', href: '#' },
    { label: 'FAQs', href: '#' },
  ],
  Company: [
    { label: 'About Us', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Press', href: '#' },
    { label: 'Contact', href: '#' },
  ],
};

const socials = [
  { icon: Facebook, href: '#', color: 'hover:bg-blue-600' },
  { icon: Twitter, href: '#', color: 'hover:bg-sky-500' },
  { icon: Instagram, href: '#', color: 'hover:bg-pink-600' },
  { icon: Youtube, href: '#', color: 'hover:bg-red-600' },
];

export const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setSubscribed(true); setEmail(''); }
  };

  return (
    <footer className="bg-gray-950 text-gray-400">

      {/* NEWSLETTER STRIP */}
      <div className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-white font-bold text-xl font-heading mb-1">Stay in the loop</h3>
              <p className="text-sm text-gray-500">Get exclusive deals, new arrivals and style tips in your inbox.</p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 text-green-400 font-semibold text-sm">
                <ShieldCheck className="h-5 w-5" /> You're subscribed!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 md:w-72 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                  required
                />
                <button type="submit" className="bg-primary-600 hover:bg-primary-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap">
                  Subscribe <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* MAIN FOOTER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 mb-12">

          {/* BRAND */}
          <div className="lg:col-span-2 space-y-5">
            <Logo color="white" />
            <p className="text-sm leading-relaxed text-gray-500 max-w-xs">
              India's fastest growing e-commerce platform. AI-powered shopping, real-time deals, and premium brands — all in one place.
            </p>
            <div className="space-y-2.5 text-sm">
              {[
                { icon: MapPin, text: '123 Commerce Tower, Bangalore 560001' },
                { icon: Phone, text: '+91 1800-123-4567' },
                { icon: Mail, text: 'support@impulse.com' },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} className="flex items-start gap-3 text-gray-500 hover:text-gray-300 transition-colors">
                  <Icon className="h-4 w-4 text-primary-500 mt-0.5 flex-shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* LINKS */}
          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <h4 className="font-bold text-white text-sm mb-5 uppercase tracking-widest">{section}</h4>
              <ul className="space-y-3">
                {items.map(({ label, href }) => (
                  <li key={label}>
                    <Link to={href} className="text-sm text-gray-500 hover:text-white transition-colors hover:translate-x-0.5 inline-block">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* SOCIAL */}
          <div>
            <h4 className="font-bold text-white text-sm mb-5 uppercase tracking-widest">Follow Us</h4>
            <div className="flex gap-2 flex-wrap">
              {socials.map(({ icon: Icon, href, color }, i) => (
                <a key={i} href={href}
                  className={`h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white ${color} hover:border-transparent transition-all duration-200`}>
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>

            <div className="mt-6">
              <h4 className="font-bold text-white text-sm mb-3 uppercase tracking-widest">We Accept</h4>
              <div className="flex flex-wrap gap-2">
                {['UPI', 'Visa', 'Mastercard', 'RuPay', 'EMI'].map(p => (
                  <span key={p} className="bg-white/5 border border-white/10 text-gray-400 text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap justify-center md:justify-start gap-6 text-xs text-gray-600">
            {[
              { icon: ShieldCheck, text: '100% Secure Payments' },
              { icon: Truck, text: 'Free Delivery above ₹499' },
              { icon: RefreshCw, text: '7-Day Easy Returns' },
            ].map(({ icon: Icon, text }, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-primary-500" /> {text}
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
