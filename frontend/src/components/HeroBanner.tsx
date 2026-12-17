import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, Timer, Sparkles, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cn } from '../../utils/cn';
import { ApiService } from '../../services/api';

const FALLBACK_SLIDES = [
  { _id: '1', tag: 'Flash Sale — Ends Tonight', title: 'The Big\nImpulse Sale', subtitle: 'Up to 80% off on Electronics, Fashion & more. Limited time only.', cta: 'Shop the Sale', ctaLink: '/products', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop', accent: '#7c3aed', badge: '80% OFF', countdown: true },
  { _id: '2', tag: 'New Arrivals', title: 'Flagship\nPhones Are Here', subtitle: 'iPhone 15 Pro, Galaxy S24 Ultra & more. Exchange your old phone today.', cta: 'Explore Mobiles', ctaLink: '/products?category=Mobiles', image: 'https://images.unsplash.com/photo-1555529733-0e670560f7e1?q=80&w=2070&auto=format&fit=crop', accent: '#0ea5e9', badge: 'NEW', countdown: false },
  { _id: '3', tag: 'Season Collection', title: 'Fashion\nRefreshed', subtitle: 'New season arrivals from top brands. Style that speaks for itself.', cta: 'View Collection', ctaLink: '/products?category=Fashion', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop', accent: '#f43f5e', badge: 'TRENDING', countdown: false },
];

const useCountdown = (targetSeconds: number) => {
  const [time, setTime] = useState(targetSeconds);
  useEffect(() => {
    const t = setInterval(() => setTime(s => s > 0 ? s - 1 : targetSeconds), 1000);
    return () => clearInterval(t);
  }, []);
  return [
    String(Math.floor(time / 3600)).padStart(2, '0'),
    String(Math.floor((time % 3600) / 60)).padStart(2, '0'),
    String(time % 60).padStart(2, '0'),
  ];
};

const CountdownTimer = ({ accent }: { accent: string }) => {
  const [h, m, s] = useCountdown(9 * 3600 + 14 * 60 + 59);
  const labels = ['HRS', 'MIN', 'SEC'];
  return (
    <div className="flex items-center gap-3 mb-8">
      <div className="flex items-center gap-1.5">
        <Timer className="h-3.5 w-3.5 animate-pulse" style={{ color: accent }} />
        <span className="text-[11px] text-white/50 uppercase tracking-[0.15em] font-semibold">Ends in</span>
      </div>
      <div className="flex items-center gap-2">
        {[h, m, s].map((val, i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl px-3 py-2 min-w-[52px] text-center">
                <span className="text-2xl font-black text-white font-mono leading-none tabular-nums">{val}</span>
              </div>
              <span className="text-[9px] text-white/30 font-bold tracking-widest mt-1">{labels[i]}</span>
            </div>
            {i < 2 && <span className="text-white/30 font-bold text-xl mb-4">:</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const HeroBanner = () => {
  const [slides, setSlides] = useState<any[]>(FALLBACK_SLIDES);
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  const [animating, setAnimating] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    ApiService.getBanners()
      .then(data => { if (data?.length > 0) setSlides(data); })
      .catch(() => {});
  }, []);

  const goTo = useCallback((idx: number, direction: 'next' | 'prev' = 'next') => {
    if (animating) return;
    setDir(direction);
    setPrev(current);
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setPrev(null);
      setAnimating(false);
    }, 600);
  }, [animating, current]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => goTo((current + 1) % slides.length, 'next'), 6000);
    return () => clearInterval(t);
  }, [current, slides.length, goTo]);

  const slide = slides[current];

  return (
    <div className="relative w-full overflow-hidden bg-gray-950" style={{ minHeight: '640px' }}>

      {/* BG SLIDES */}
      {slides.map((s, i) => (
        <div
          key={s._id || i}
          className={cn(
            'absolute inset-0 transition-all duration-700 ease-in-out',
            i === current ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
          )}
        >
          <img src={s.image} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-gray-950/20" />
        </div>
      ))}

      {/* ANIMATED ACCENT ORB */}
      <div
        className="absolute top-1/2 right-[15%] -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 transition-all duration-1000 pointer-events-none"
        style={{ background: slide?.accent || '#7c3aed' }}
      />

      {/* CONTENT */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 lg:px-12 flex items-center min-h-[640px]">
        <div className={cn(
          'max-w-xl transition-all duration-500',
          animating ? 'opacity-0 translate-y-6' : 'opacity-100 translate-y-0'
        )}>

          {/* TAG */}
          <div className="flex items-center gap-3 mb-6">
            {user ? (
              <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 text-white text-xs font-semibold px-4 py-1.5 rounded-full">
                <Sparkles className="h-3.5 w-3.5 text-yellow-400" />
                Welcome back, {user.name.split(' ')[0]}
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] px-4 py-1.5 rounded-full border"
                style={{ color: slide?.accent, borderColor: `${slide?.accent}50`, background: `${slide?.accent}18` }}
              >
                <span className="h-1.5 w-1.5 rounded-full animate-pulse inline-block" style={{ background: slide?.accent }} />
                {slide?.tag}
              </span>
            )}
          </div>

          {/* HEADLINE */}
          <h1 className="text-5xl sm:text-6xl lg:text-[72px] font-black text-white leading-[1.0] tracking-tight font-heading mb-6 whitespace-pre-line">
            {slide?.title}
          </h1>

          {/* SUBTITLE */}
          <p className="text-base sm:text-lg text-white/55 leading-relaxed mb-6 max-w-md font-light">
            {slide?.subtitle}
          </p>

          {/* COUNTDOWN */}
          {slide?.countdown && <CountdownTimer accent={slide.accent} />}

          {/* TRUST PILLS */}
          <div className="flex flex-wrap gap-2 mb-8">
            {['Free Delivery', '7-Day Returns', 'Secure Payments'].map(t => (
              <span key={t} className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 text-white/50 text-[11px] px-3 py-1 rounded-full">
                <ShieldCheck className="h-3 w-3" /> {t}
              </span>
            ))}
          </div>

          {/* CTA */}
          <div className="flex items-center gap-4">
            <Link to={slide?.ctaLink || '/products'}>
              <button
                className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-sm font-bold text-white transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  background: `linear-gradient(135deg, ${slide?.accent}, ${slide?.accent}bb)`,
                  boxShadow: `0 8px 40px ${slide?.accent}50`,
                }}
              >
                {slide?.cta}
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <Link to="/products" className="text-sm font-semibold text-white/40 hover:text-white/80 transition-colors">
              Browse all →
            </Link>
          </div>
        </div>
      </div>

      {/* SLIDE COUNTER + DOTS */}
      <div className="absolute bottom-8 left-6 sm:left-12 z-20 flex items-center gap-4">
        <span className="text-[11px] font-bold text-white/30 tabular-nums tracking-widest">
          {String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-2">
          {slides.map((_, i) => (
            <button key={i} onClick={() => goTo(i, i > current ? 'next' : 'prev')}>
              <div className={cn(
                'rounded-full transition-all duration-500',
                i === current ? 'w-8 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/25 hover:bg-white/50'
              )} />
            </button>
          ))}
        </div>
      </div>

      {/* PREV / NEXT ARROWS */}
      <div className="absolute bottom-6 right-6 sm:right-12 z-20 flex items-center gap-2">
        <button
          onClick={() => goTo((current - 1 + slides.length) % slides.length, 'prev')}
          className="h-10 w-10 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => goTo((current + 1) % slides.length, 'next')}
          className="h-10 w-10 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* BADGE PILL — top right */}
      <div className="absolute top-8 right-8 z-20 hidden md:block">
        <div
          className="px-5 py-2.5 rounded-full font-black text-sm text-white backdrop-blur-md border border-white/20"
          style={{ background: `${slide?.accent}30` }}
        >
          {slide?.badge}
        </div>
      </div>
    </div>
  );
};
