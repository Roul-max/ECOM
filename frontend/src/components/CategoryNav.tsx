import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingBasket, Smartphone, Shirt, Laptop, Armchair, Tv,
  Sparkles, Dumbbell, ChevronRight, ArrowUpRight, Grid, Tag, Flame
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { ApiService } from '../../services/api';

/* ─── per-category static config ──────────────────────────────────────── */
const CAT_CONFIG: Record<string, {
  icon: React.ElementType;
  color: string; textColor: string; borderColor: string;
  bg: string; activeBg: string; hoverBg: string;
  gradient: string;
  subcategories: string[];
  featuredImage: string;
  promoText: string;
  picks: { name: string; tag: string; img: string }[];
}> = {
  Mobiles: {
    icon: Smartphone, color: '#2563eb', textColor: 'text-blue-600 dark:text-blue-400',
    borderColor: 'border-blue-200 dark:border-blue-800',
    bg: 'bg-blue-50 dark:bg-blue-900/20', activeBg: 'bg-blue-100 dark:bg-blue-900/40', hoverBg: 'hover:bg-blue-50 dark:hover:bg-blue-900/10',
    gradient: 'from-blue-600',
    subcategories: ['Apple', 'Samsung', 'OnePlus', 'Google Pixel', 'Redmi', 'Accessories', 'Tablets'],
    featuredImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop',
    promoText: 'Exchange & save up to ₹15,000',
    picks: [{ name: 'iPhone 15 Pro', tag: 'Best Seller', img: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=400&auto=format&fit=crop' }, { name: 'Galaxy S24 Ultra', tag: 'Top Rated', img: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=400&auto=format&fit=crop' }],
  },
  Electronics: {
    icon: Laptop, color: '#7c3aed', textColor: 'text-violet-600 dark:text-violet-400',
    borderColor: 'border-violet-200 dark:border-violet-800',
    bg: 'bg-violet-50 dark:bg-violet-900/20', activeBg: 'bg-violet-100 dark:bg-violet-900/40', hoverBg: 'hover:bg-violet-50 dark:hover:bg-violet-900/10',
    gradient: 'from-violet-600',
    subcategories: ['Laptops', 'Headphones', 'Cameras', 'Smart TVs', 'Gaming', 'Smart Home', 'Printers'],
    featuredImage: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=800&auto=format&fit=crop',
    promoText: 'No-cost EMI on orders above ₹5,000',
    picks: [{ name: 'MacBook Pro M3', tag: "Editor's Pick", img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=400&auto=format&fit=crop' }, { name: 'Sony WH-1000XM5', tag: 'Best Seller', img: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=400&auto=format&fit=crop' }],
  },
  Fashion: {
    icon: Shirt, color: '#db2777', textColor: 'text-pink-600 dark:text-pink-400',
    borderColor: 'border-pink-200 dark:border-pink-800',
    bg: 'bg-pink-50 dark:bg-pink-900/20', activeBg: 'bg-pink-100 dark:bg-pink-900/40', hoverBg: 'hover:bg-pink-50 dark:hover:bg-pink-900/10',
    gradient: 'from-pink-600',
    subcategories: ["Men's Wear", "Women's Wear", 'Kids', 'Footwear', 'Watches', 'Bags & Wallets', 'Sunglasses'],
    featuredImage: 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=800&auto=format&fit=crop',
    promoText: 'New season arrivals — up to 60% off',
    picks: [{ name: "Men's Casuals", tag: 'Trending', img: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=400&auto=format&fit=crop' }, { name: "Women's Wear", tag: 'New Arrivals', img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=400&auto=format&fit=crop' }],
  },
  Home: {
    icon: Armchair, color: '#d97706', textColor: 'text-amber-600 dark:text-amber-400',
    borderColor: 'border-amber-200 dark:border-amber-800',
    bg: 'bg-amber-50 dark:bg-amber-900/20', activeBg: 'bg-amber-100 dark:bg-amber-900/40', hoverBg: 'hover:bg-amber-50 dark:hover:bg-amber-900/10',
    gradient: 'from-amber-600',
    subcategories: ['Furniture', 'Decor', 'Kitchen & Dining', 'Lighting', 'Storage', 'Bedding', 'Tools'],
    featuredImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=800&auto=format&fit=crop',
    promoText: 'Free installation on furniture orders',
    picks: [{ name: 'Minimal Sofa', tag: 'Top Rated', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=400&auto=format&fit=crop' }, { name: 'Pendant Light', tag: 'Trending', img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=400&auto=format&fit=crop' }],
  },
  Beauty: {
    icon: Sparkles, color: '#e11d48', textColor: 'text-rose-600 dark:text-rose-400',
    borderColor: 'border-rose-200 dark:border-rose-800',
    bg: 'bg-rose-50 dark:bg-rose-900/20', activeBg: 'bg-rose-100 dark:bg-rose-900/40', hoverBg: 'hover:bg-rose-50 dark:hover:bg-rose-900/10',
    gradient: 'from-rose-600',
    subcategories: ['Makeup', 'Skincare', 'Haircare', 'Fragrances', 'Grooming', 'Wellness', 'Combos'],
    featuredImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop',
    promoText: 'Buy 2 get 1 free on skincare',
    picks: [{ name: 'Glow Serum', tag: 'Bestseller', img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=400&auto=format&fit=crop' }, { name: 'Matte Lipstick', tag: 'New Shade', img: 'https://images.unsplash.com/photo-1586495777744-4e6232bf2f9a?q=80&w=400&auto=format&fit=crop' }],
  },
  Grocery: {
    icon: ShoppingBasket, color: '#16a34a', textColor: 'text-green-600 dark:text-green-400',
    borderColor: 'border-green-200 dark:border-green-800',
    bg: 'bg-green-50 dark:bg-green-900/20', activeBg: 'bg-green-100 dark:bg-green-900/40', hoverBg: 'hover:bg-green-50 dark:hover:bg-green-900/10',
    gradient: 'from-green-600',
    subcategories: ['Fruits & Veggies', 'Dairy & Eggs', 'Snacks', 'Beverages', 'Staples', 'Household Care', 'Organic'],
    featuredImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop',
    promoText: 'Fresh delivery in 2 hours',
    picks: [{ name: 'Organic Basket', tag: 'Fresh Daily', img: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=400&auto=format&fit=crop' }, { name: 'Dairy Essentials', tag: 'Farm Fresh', img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=400&auto=format&fit=crop' }],
  },
  Appliances: {
    icon: Tv, color: '#0891b2', textColor: 'text-cyan-600 dark:text-cyan-400',
    borderColor: 'border-cyan-200 dark:border-cyan-800',
    bg: 'bg-cyan-50 dark:bg-cyan-900/20', activeBg: 'bg-cyan-100 dark:bg-cyan-900/40', hoverBg: 'hover:bg-cyan-50 dark:hover:bg-cyan-900/10',
    gradient: 'from-cyan-600',
    subcategories: ['Televisions', 'Washing Machines', 'Air Conditioners', 'Refrigerators', 'Microwaves', 'Vacuum Cleaners'],
    featuredImage: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?q=80&w=800&auto=format&fit=crop',
    promoText: 'Extended warranty on all appliances',
    picks: [{ name: 'OLED Smart TV', tag: '4K Ultra HD', img: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?q=80&w=400&auto=format&fit=crop' }, { name: 'Front Load Washer', tag: 'Best Seller', img: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?q=80&w=400&auto=format&fit=crop' }],
  },
  Sports: {
    icon: Dumbbell, color: '#ea580c', textColor: 'text-orange-600 dark:text-orange-400',
    borderColor: 'border-orange-200 dark:border-orange-800',
    bg: 'bg-orange-50 dark:bg-orange-900/20', activeBg: 'bg-orange-100 dark:bg-orange-900/40', hoverBg: 'hover:bg-orange-50 dark:hover:bg-orange-900/10',
    gradient: 'from-orange-600',
    subcategories: ['Fitness Equipment', 'Cricket', 'Football', 'Badminton', 'Yoga', 'Running', 'Cycling'],
    featuredImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop',
    promoText: 'Free protein shaker on orders above ₹999',
    picks: [{ name: 'Yoga Mat Pro', tag: 'Top Rated', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop' }, { name: 'Running Shoes', tag: 'Trending', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400&auto=format&fit=crop' }],
  },
};

const DEFAULT_CONFIG = {
  icon: Grid, color: '#6b7280', textColor: 'text-gray-600', borderColor: 'border-gray-200',
  bg: 'bg-gray-50 dark:bg-gray-800', activeBg: 'bg-gray-100 dark:bg-gray-700', hoverBg: 'hover:bg-gray-50',
  gradient: 'from-gray-600',
  subcategories: [], featuredImage: '', promoText: '', picks: [],
};

/* ─── component ────────────────────────────────────────────────────────── */
export const CategoryNav = () => {
  const location = useLocation();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<{ name: string; slug: string; image?: string; description?: string }[]>([]);
  const [catProducts, setCatProducts] = useState<Record<string, any[]>>({});
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    ApiService.getCategories()
      .then(cats => {
        setCategories(cats);
        cats.forEach(cat => {
          ApiService.getProducts({ category: cat.name, limit: 2 })
            .then(res => {
              if (res.products?.length > 0)
                setCatProducts(prev => ({ ...prev, [cat.name]: res.products }));
            })
            .catch(() => {});
        });
      })
      .catch(() => {
        setCategories(Object.keys(CAT_CONFIG).map(name => ({ name, slug: name.toLowerCase() })));
      });
  }, []);

  // close mega menu on route change
  useEffect(() => { setActiveCategory(null); }, [location.pathname, location.search]);

  const handleMouseEnter = (name: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveCategory(name);
  };

  const handleMouseLeave = () => {
    closeTimer.current = setTimeout(() => setActiveCategory(null), 120);
  };

  const active = categories.find(c => c.name === activeCategory);
  const activeCfg = active ? (CAT_CONFIG[active.name] || DEFAULT_CONFIG) : null;

  const getPicks = () => {
    if (!active) return [];
    const db = catProducts[active.name];
    if (db?.length > 0) {
      return db.map((p: any) => ({
        name: p.name,
        tag: p.averageRating >= 4.5 ? 'Top Rated' : 'Popular',
        img: p.images?.[0] || p.image || '',
        id: p._id,
      }));
    }
    return (activeCfg?.picks || []).map((p: any) => ({ ...p, id: null }));
  };

  const activeUrlCat = new URLSearchParams(location.search).get('category');

  return (
    <div
      className="bg-white dark:bg-dark-card border-b border-gray-100 dark:border-gray-800 relative z-30"
      onMouseLeave={handleMouseLeave}
    >
      {/* ── PILL ROW ── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-0.5 overflow-x-auto py-2 scrollbar-hide">
          {categories.map(cat => {
            const cfg = CAT_CONFIG[cat.name] || DEFAULT_CONFIG;
            const isActive = activeCategory === cat.name;
            const isCurrent = activeUrlCat === cat.name;

            return (
              <div key={cat.name} onMouseEnter={() => handleMouseEnter(cat.name)}>
                <Link
                  to={`/products?category=${cat.name}`}
                  className={cn(
                    'relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 group select-none',
                    isActive
                      ? `${cfg.activeBg} ${cfg.textColor}`
                      : isCurrent
                      ? `${cfg.bg} ${cfg.textColor}`
                      : `text-gray-500 dark:text-gray-400 ${cfg.hoverBg} hover:text-gray-800 dark:hover:text-gray-100`
                  )}
                >
                  {/* icon */}
                  <span className={cn(
                    'flex items-center justify-center h-6 w-6 rounded-lg transition-all duration-200 flex-shrink-0',
                    isActive || isCurrent ? cfg.bg : 'bg-gray-100 dark:bg-gray-800 group-hover:' + cfg.bg.split(' ')[0]
                  )}>
                    <cfg.icon className={cn('h-3.5 w-3.5', isActive || isCurrent ? cfg.textColor : 'text-gray-400 group-hover:' + cfg.textColor.split(' ')[0])} />
                  </span>

                  {cat.name}

                  {/* active underline */}
                  {(isActive || isCurrent) && (
                    <span
                      className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                      style={{ background: cfg.color }}
                    />
                  )}
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── MEGA MENU ── */}
      <div
        className={cn(
          'absolute left-0 top-full w-full bg-white dark:bg-[#111827] border-b border-gray-100 dark:border-gray-800 z-40 hidden md:block',
          'transition-all duration-200 origin-top',
          activeCategory && activeCfg
            ? 'opacity-100 visible translate-y-0 shadow-2xl shadow-gray-200/60 dark:shadow-black/40'
            : 'opacity-0 invisible -translate-y-2 pointer-events-none'
        )}
        onMouseEnter={() => { if (closeTimer.current) clearTimeout(closeTimer.current); }}
        onMouseLeave={handleMouseLeave}
      >
        {active && activeCfg && (() => {
          const picks = getPicks();
          return (
            <div className="mx-auto max-w-7xl px-6 lg:px-8 py-8">
              <div className="grid grid-cols-12 gap-8">

                {/* ── COL 1: subcategories ── */}
                <div className="col-span-3">
                  {/* header */}
                  <div className="flex items-center gap-2.5 mb-5">
                    <div className={cn('p-2 rounded-xl', activeCfg.bg)}>
                      <activeCfg.icon className={cn('h-4 w-4', activeCfg.textColor)} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500">Browse</p>
                      <p className={cn('text-sm font-black', activeCfg.textColor)}>{active.name}</p>
                    </div>
                  </div>

                  <ul className="space-y-0.5">
                    {activeCfg.subcategories.map((sub: string, i: number) => (
                      <li key={i}>
                        <Link
                          to={`/products?category=${active.name}`}
                          className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-all group/sub"
                        >
                          <span className="flex items-center gap-2">
                            <ChevronRight className="h-3 w-3 text-gray-300 dark:text-gray-600 group-hover/sub:text-gray-500 group-hover/sub:translate-x-0.5 transition-all" />
                            {sub}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <Link
                      to={`/products?category=${active.name}`}
                      className={cn(
                        'inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition-all',
                        activeCfg.textColor, activeCfg.bg
                      )}
                    >
                      View All {active.name} <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* ── COL 2: product picks ── */}
                <div className="col-span-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500 mb-4">
                    Popular in {active.name}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {picks.map((pick: any, i: number) => (
                      <Link
                        key={i}
                        to={pick.id ? `/product/${pick.id}` : `/products?category=${active.name}`}
                        className="group/pick flex flex-col rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 hover:shadow-lg transition-all duration-200 bg-white dark:bg-gray-900"
                      >
                        <div className="h-32 overflow-hidden bg-gray-50 dark:bg-gray-800 relative">
                          <img
                            src={pick.img}
                            alt={pick.name}
                            className="h-full w-full object-cover group-hover/pick:scale-105 transition-transform duration-500"
                          />
                          <span
                            className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                            style={{ background: activeCfg.color }}
                          >
                            {pick.tag}
                          </span>
                        </div>
                        <div className="p-3">
                          <p className="text-xs font-bold text-gray-900 dark:text-white leading-snug line-clamp-2 group-hover/pick:text-primary-600 dark:group-hover/pick:text-primary-400 transition-colors">
                            {pick.name}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* ── COL 3: featured banner ── */}
                <div className="col-span-4 flex flex-col gap-3">
                  <div className="relative flex-1 min-h-[200px] rounded-2xl overflow-hidden group/feat">
                    <img
                      src={active.image || activeCfg.featuredImage}
                      alt={active.name}
                      className="absolute inset-0 h-full w-full object-cover group-hover/feat:scale-105 transition-transform duration-700"
                    />
                    {/* gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                    <div className={cn('absolute inset-0 bg-gradient-to-t opacity-40 to-transparent', activeCfg.gradient)} />

                    <div className="absolute inset-0 p-5 flex flex-col justify-end">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.18em] mb-1.5"
                        style={{ color: activeCfg.color === '#7c3aed' ? '#a78bfa' : '#fbbf24' }}
                      >
                        Featured Collection
                      </span>
                      <h4 className="text-white font-black text-xl leading-tight mb-1 font-heading">
                        {active.name}
                      </h4>
                      <p className="text-white/55 text-xs mb-4 leading-relaxed">
                        {active.description || 'Discover the latest trends and best deals.'}
                      </p>
                      <Link to={`/products?category=${active.name}`}>
                        <button className="bg-white text-gray-900 text-xs font-bold px-4 py-2 rounded-xl hover:bg-gray-100 transition-colors inline-flex items-center gap-1.5 w-fit shadow-lg">
                          Explore Now <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </Link>
                    </div>
                  </div>

                  {/* promo strip */}
                  {activeCfg.promoText && (
                    <div
                      className="flex items-center gap-2.5 px-4 py-3 rounded-xl border"
                      style={{ background: `${activeCfg.color}10`, borderColor: `${activeCfg.color}25` }}
                    >
                      <div className="p-1.5 rounded-lg" style={{ background: `${activeCfg.color}20` }}>
                        <Tag className="h-3.5 w-3.5" style={{ color: activeCfg.color }} />
                      </div>
                      <p className="text-xs font-semibold" style={{ color: activeCfg.color }}>
                        {activeCfg.promoText}
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
