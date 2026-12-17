import React, { useEffect, useState } from 'react';
import { ArrowRight, Flame, Zap, TrendingUp, Star, Package, BadgePercent, Truck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { CategoryNav } from '../components/CategoryNav';
import { HeroBanner } from '../components/HeroBanner';
import { DealOfTheDay } from '../components/DealOfTheDay';
import { CategoryHighlights } from '../components/CategoryHighlights';
import { TrustSection } from '../components/TrustSection';
import { ApiService } from '../../services/api';
import { Product } from '../../types';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MOCK_PRODUCTS } from '../../constants';
import { Skeleton } from '../components/Skeleton';

/* ─── helpers ─────────────────────────────────────────────────────────── */
const getPrice = (p: any) => {
  if (typeof p === 'number') return p;
  if (p?.$numberDecimal) return Number(p.$numberDecimal);
  return Number(p) || 0;
};

/* ─── section header ───────────────────────────────────────────────────── */
const SectionHeader = ({
  label, title, subtitle, href, accent = 'bg-primary-500'
}: { label?: string; title: string; subtitle?: string; href?: string; accent?: string }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
    <div>
      {label && (
        <div className="flex items-center gap-2 mb-3">
          <span className={`h-1 w-8 rounded-full ${accent}`} />
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">{label}</span>
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white font-heading leading-tight">{title}</h2>
      {subtitle && <p className="text-gray-400 dark:text-gray-500 mt-1.5 text-sm">{subtitle}</p>}
    </div>
    {href && (
      <Link to={href} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:gap-3 transition-all whitespace-nowrap shrink-0">
        View all <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    )}
  </div>
);

/* ─── skeleton card ────────────────────────────────────────────────────── */
const ProductSkeleton = () => (
  <div className="flex flex-col gap-3 rounded-2xl bg-white dark:bg-dark-card p-3 border border-gray-100 dark:border-gray-800">
    <Skeleton className="aspect-[4/5] w-full rounded-xl" />
    <div className="space-y-2 px-1">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-6 w-1/3 mt-2" />
    </div>
  </div>
);

/* ─── category shop strip ──────────────────────────────────────────────── */
const CATEGORY_STRIP = [
  { name: 'Mobiles',     image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop', color: '#2563eb', bg: 'bg-blue-600' },
  { name: 'Electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=400&auto=format&fit=crop', color: '#7c3aed', bg: 'bg-violet-600' },
  { name: 'Fashion',     image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=400&auto=format&fit=crop', color: '#db2777', bg: 'bg-pink-600' },
  { name: 'Home',        image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop', color: '#d97706', bg: 'bg-amber-600' },
  { name: 'Beauty',      image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=400&auto=format&fit=crop', color: '#e11d48', bg: 'bg-rose-600' },
  { name: 'Grocery',     image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=400&auto=format&fit=crop', color: '#16a34a', bg: 'bg-green-600' },
  { name: 'Appliances',  image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?q=80&w=400&auto=format&fit=crop', color: '#0891b2', bg: 'bg-cyan-600' },
  { name: 'Sports',      image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop', color: '#ea580c', bg: 'bg-orange-600' },
];

/* fixed brand names — never pulled from product tags */
const BRAND_NAMES = ['Apple', 'Samsung', 'Nike', 'Sony', 'LG', 'Dyson', 'boAt', "Levi's", 'OnePlus', 'IKEA', 'Lakme', 'IFB', 'Yonex', 'Amul', 'Prestige', 'Canon', 'Dell', 'Philips', 'Voltas', 'Decathlon'];

/* stats are always marketing numbers — never raw DB counts */
const STATS = [
  { value: '2M+',  label: 'Happy Customers', icon: Star,        color: 'text-primary-600', bg: 'bg-primary-50 dark:bg-primary-900/20',  border: 'border-primary-100 dark:border-primary-900/30' },
  { value: '50K+', label: 'Products Listed',  icon: Package,     color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-100 dark:border-emerald-900/30' },
  { value: '500+', label: 'Top Brands',       icon: BadgePercent,color: 'text-orange-500',  bg: 'bg-orange-50 dark:bg-orange-900/20',   border: 'border-orange-100 dark:border-orange-900/30' },
  { value: '4.8★', label: 'Average Rating',   icon: TrendingUp,  color: 'text-amber-500',   bg: 'bg-amber-50 dark:bg-amber-900/20',     border: 'border-amber-100 dark:border-amber-900/30' },
];

/* ─── main component ───────────────────────────────────────────────────── */
export const Home = () => {
  const { user } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [topRated, setTopRated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let all: Product[] = [];
        try {
          const res = await ApiService.getProducts({ limit: 40 });
          if (res.products?.length > 0) all = res.products;
        } catch { all = MOCK_PRODUCTS; }
        if (all.length === 0) all = MOCK_PRODUCTS;

        setFeaturedProducts(all.slice(0, 5));
        setTrendingProducts(all.slice(5, 9));
        setNewArrivals(all.slice(9, 13));

        // top rated = sort by rating desc
        const sorted = [...all].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        setTopRated(sorted.slice(0, 4));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  return (
    <div className="min-h-screen bg-[#f8f8fb] dark:bg-dark-bg pb-20 md:pb-0">

      {/* ── CATEGORY NAV ── */}
      <CategoryNav />

      {/* ── HERO ── */}
      <HeroBanner />

      {/* ── TRUST BAR ── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-0 lg:-mt-10 relative z-20 mb-16">
        <TrustSection />
      </div>

      {/* ── CATEGORY QUICK-SHOP STRIP ── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-16">
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {CATEGORY_STRIP.map(cat => (
            <Link
              key={cat.name}
              to={`/products?category=${cat.name}`}
              className="group relative overflow-hidden rounded-2xl aspect-square cursor-pointer"
            >
              {/* photo */}
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              {/* dark gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              {/* color tint on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-300"
                style={{ background: cat.color }}
              />
              {/* label */}
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-2.5 px-1">
                <span className="text-white text-[10px] sm:text-[11px] font-bold text-center leading-tight drop-shadow-sm">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── STATS + BRANDS COMBINED ── */}
      <div className="bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800 mb-20 overflow-hidden">
        {/* stats row */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-gray-100 dark:divide-gray-800">
            {STATS.map(({ value, label, icon: Icon, color, bg, border }, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-8 group">
                <div className={`${bg} border ${border} p-3 rounded-2xl flex-shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div>
                  <p className={`text-2xl font-black font-heading leading-none ${color}`}>{value}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 font-medium mt-1">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* divider */}
        <div className="border-t border-gray-100 dark:border-gray-800" />
        {/* brands marquee */}
        <div className="py-4 overflow-hidden">
          <p className="text-center text-[10px] font-bold uppercase tracking-[0.25em] text-gray-300 dark:text-gray-600 mb-3">Trusted Brands</p>
          <div className="flex animate-marquee whitespace-nowrap">
            {[...BRAND_NAMES, ...BRAND_NAMES].map((b, i) => (
              <span key={i} className="inline-flex items-center gap-3 mx-8 text-xs font-black text-gray-300 dark:text-gray-600 uppercase tracking-[0.2em] hover:text-gray-500 dark:hover:text-gray-400 transition-colors cursor-default">
                {b}
                <span className="h-1 w-1 rounded-full bg-gray-200 dark:bg-gray-700" />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-24 lg:gap-32">

        {/* ── DEAL OF THE DAY ── */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            label="Limited Time"
            title="Deal of the Day"
            subtitle="Handpicked offers that expire soon — don't miss out."
            href="/products"
            accent="bg-red-500"
          />
          <DealOfTheDay products={featuredProducts} />
        </section>

        {/* ── TRENDING NOW ── */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            label="Hot Right Now"
            title="Trending This Week"
            subtitle="What everyone is buying right now."
            href="/products"
            accent="bg-orange-500"
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {loading
              ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
              : trendingProducts.map(p => <ProductCard key={p._id} product={p} />)
            }
          </div>
        </section>

        {/* ── FLASH SALE BANNER ── */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 p-8 md:p-12">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
            </div>
            <div className="absolute -right-10 -top-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="h-5 w-5 text-yellow-300 fill-yellow-300" />
                  <span className="text-yellow-200 text-xs font-bold uppercase tracking-widest">Flash Sale</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-white font-heading leading-tight mb-2">
                  Up to 70% Off<br />Today Only
                </h2>
                <p className="text-white/70 text-sm">Grab the best deals before they're gone.</p>
              </div>
              <Link to="/products" className="shrink-0">
                <button className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-red-600 font-black text-sm hover:bg-gray-50 transition-all hover:scale-105 active:scale-95 shadow-2xl">
                  Shop Now <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </div>
        </section>

        {/* ── TOP RATED ── */}
        <section className="bg-white dark:bg-gray-900/40 border-y border-gray-100 dark:border-gray-800 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              label="Customer Favourites"
              title="Top Rated Products"
              subtitle="Highest rated across all categories."
              href="/products?sort=rating"
              accent="bg-amber-400"
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {loading
                ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
                : topRated.map(p => <ProductCard key={p._id} product={p} />)
              }
            </div>
          </div>
        </section>

        {/* ── NEW ARRIVALS ── */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            label="Just Landed"
            title="New Arrivals"
            subtitle="Fresh products added to our catalogue."
            href="/products"
            accent="bg-emerald-500"
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {loading
              ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
              : newArrivals.map(p => <ProductCard key={p._id} product={p} />)
            }
          </div>
        </section>

        {/* ── CURATED COLLECTIONS ── */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            label="Collections"
            title="Shop by Category"
            subtitle="Handpicked categories worth exploring."
            href="/products"
            accent="bg-primary-500"
          />
          <CategoryHighlights />
        </section>

        {/* ── DELIVERY PROMISE STRIP ── */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: Truck, title: 'Free Delivery', desc: 'On orders above ₹499', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
              { icon: Zap, title: '2-Day Shipping', desc: 'Express delivery available', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
              { icon: Flame, title: 'Daily Deals', desc: 'New offers every day', color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
            ].map(({ icon: Icon, title, desc, color, bg }, i) => (
              <div key={i} className="flex items-center gap-4 p-5 rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-800">
                <div className={`${bg} p-3 rounded-xl`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── BOTTOM CTA ── */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mb-8">
          <div className="relative overflow-hidden rounded-3xl bg-gray-950 p-10 md:p-16">
            {/* GRID PATTERN */}
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
            {/* GLOW ORBS */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-600/30 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-accent/20 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
              <div className="max-w-lg">
                <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white/70 text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-5">
                  <Flame className="h-3 w-3 text-orange-400" /> Exclusive Members Offer
                </span>
                <h2 className="text-3xl md:text-5xl font-black font-heading text-white leading-tight mb-4">
                  Get ₹200 off<br />your first order
                </h2>
                <p className="text-white/40 text-sm leading-relaxed">
                  Sign up today and unlock exclusive deals, early access to sales, and personalised recommendations.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link to="/register">
                  <button className="px-8 py-4 rounded-full bg-white text-gray-900 font-bold text-sm hover:bg-gray-100 transition-all hover:scale-105 active:scale-95 shadow-2xl whitespace-nowrap">
                    Create Free Account
                  </button>
                </Link>
                <Link to="/products">
                  <button className="px-8 py-4 rounded-full bg-white/8 border border-white/15 text-white font-bold text-sm hover:bg-white/15 transition-all whitespace-nowrap backdrop-blur-sm">
                    Browse Products
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
