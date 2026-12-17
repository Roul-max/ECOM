import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Star, Zap, ArrowRight, ShoppingCart, Check } from 'lucide-react';
import { cn } from '../../utils/cn';

const getPrice = (price: any): number => {
  if (typeof price === 'number') return price;
  if (price?.$numberDecimal) return Number(price.$numberDecimal);
  return Number(price) || 0;
};

const useCountdown = (seconds: number) => {
  const [t, setT] = useState(seconds);
  useEffect(() => {
    const i = setInterval(() => setT(s => s > 0 ? s - 1 : seconds), 1000);
    return () => clearInterval(i);
  }, []);
  return [
    String(Math.floor(t / 3600)).padStart(2, '0'),
    String(Math.floor((t % 3600) / 60)).padStart(2, '0'),
    String(t % 60).padStart(2, '0'),
  ];
};

interface Props { products: Product[] }

export const DealOfTheDay: React.FC<Props> = ({ products }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [h, m, s] = useCountdown(8 * 3600 + 23 * 60 + 41);

  const main = products?.[0];
  const sides = products?.slice(1, 5) || [];

  if (!main) return null;

  const mainPrice = getPrice(main.price);
  const mainDiscounted = main.discountedPrice ? getPrice(main.discountedPrice) : null;
  const displayPrice = mainDiscounted || mainPrice;
  const originalPrice = mainDiscounted ? mainPrice : Math.round(mainPrice * 1.4);
  const discount = Math.round(((originalPrice - displayPrice) / originalPrice) * 100);

  const handleAdd = () => {
    addToCart(main);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-white dark:bg-dark-card shadow-xl">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/30 dark:to-orange-950/20 border-b border-red-100 dark:border-red-900/20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
            <Zap className="h-3 w-3 fill-current" /> Flash Deal
          </div>
          <span className="text-sm font-bold text-gray-900 dark:text-white">Ends in</span>
          <div className="flex items-center gap-1">
            {[h, m, s].map((v, i) => (
              <React.Fragment key={i}>
                <span className="bg-gray-900 dark:bg-gray-700 text-white font-mono font-bold text-sm px-2 py-1 rounded-lg min-w-[32px] text-center">{v}</span>
                {i < 2 && <span className="text-gray-400 font-bold text-sm">:</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
        <Link to="/products" className="text-sm font-semibold text-primary-600 dark:text-primary-400 flex items-center gap-1 hover:gap-2 transition-all">
          View all deals <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">

        {/* MAIN DEAL */}
        <div className="lg:col-span-5 p-8 lg:border-r border-gray-100 dark:border-gray-800 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
              {typeof main.category === 'object' ? main.category.name : main.category}
            </span>
            <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-lg">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{Number(main.averageRating || 0).toFixed(1)}</span>
              <span className="text-xs text-gray-400">({Number(main.totalReviews || 0).toLocaleString()})</span>
            </div>
          </div>

          {/* IMAGE */}
          <Link to={`/product/${main._id}`} className="group flex items-center justify-center h-56 mb-6 rounded-2xl bg-gray-50 dark:bg-gray-800/50 overflow-hidden">
            <img
              src={main.images?.[0] || ''}
              alt={main.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          {/* INFO */}
          <Link to={`/product/${main._id}`}>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 hover:text-primary-600 transition-colors line-clamp-2">
              {main.name}
            </h3>
          </Link>

          {/* FEATURES */}
          {main.features?.slice(0, 3).map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
              <Check className="h-3 w-3 text-green-500 flex-shrink-0" /> {f}
            </div>
          ))}

          {/* PRICE */}
          <div className="flex items-baseline gap-3 mt-4 mb-6">
            <span className="text-3xl font-black text-gray-900 dark:text-white">
              ₹{displayPrice.toLocaleString('en-IN')}
            </span>
            <span className="text-sm text-gray-400 line-through">
              ₹{originalPrice.toLocaleString('en-IN')}
            </span>
            <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
              {discount}% OFF
            </span>
          </div>

          {/* CTA */}
          <button
            onClick={handleAdd}
            className={cn(
              "w-full h-12 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 active:scale-95",
              added
                ? "bg-green-500 text-white"
                : "bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-primary-600 dark:hover:bg-primary-500 dark:hover:text-white shadow-lg hover:shadow-xl"
            )}
          >
            {added ? <><Check className="h-4 w-4" /> Added to Cart</> : <><ShoppingCart className="h-4 w-4" /> Add to Cart</>}
          </button>
        </div>

        {/* SIDE DEALS */}
        <div className="lg:col-span-7 grid grid-cols-2 divide-x divide-y divide-gray-100 dark:divide-gray-800">
          {sides.map((product) => {
            const p = getPrice(product.price);
            const pd = product.discountedPrice ? getPrice(product.discountedPrice) : null;
            const dp = pd || p;
            const op = pd ? p : Math.round(p * 1.3);
            const disc = Math.round(((op - dp) / op) * 100);
            return (
              <Link key={product._id} to={`/product/${product._id}`}
                className="group p-5 bg-white dark:bg-dark-card hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all duration-200 flex flex-col gap-3">
                <div className="relative h-36 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-800">
                  <img src={product.images?.[0] || ''} alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  {disc > 0 && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {disc}% OFF
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">
                    {typeof product.category === 'object' ? product.category.name : product.category}
                  </p>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-primary-600 transition-colors mb-2">
                    {product.name}
                  </h4>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-base font-bold text-gray-900 dark:text-white">₹{dp.toLocaleString('en-IN')}</span>
                      <span className="text-xs text-gray-400 line-through ml-2">₹{op.toLocaleString('en-IN')}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
