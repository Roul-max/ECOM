import React, { useState } from 'react';
import { Product } from '../../types';
import { useCart } from '../context/CartContext';
import { Star, ShoppingCart, Heart, Truck, Zap, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QuickView } from './QuickView';
import { cn } from '../../utils/cn';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart } = useCart();
  const [showQuickView, setShowQuickView] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const numericPrice =
    typeof product.price === 'number'
      ? product.price
      : Number((product.price as any)?.$numberDecimal || product.price || 0);

  const numericDiscounted = product.discountedPrice
    ? typeof product.discountedPrice === 'number'
      ? product.discountedPrice
      : Number((product.discountedPrice as any)?.$numberDecimal || 0)
    : null;

  const displayPrice = numericDiscounted || numericPrice;
  const originalPrice = numericDiscounted ? numericPrice : Math.round(numericPrice * 1.3);
  const discount = Math.round(((originalPrice - displayPrice) / originalPrice) * 100);

  const displayImage = product.image || product.images?.[0] || 'https://via.placeholder.com/300';
  const hoverImage = product.images?.[1] || displayImage;
  const isLowStock = typeof product.stock === 'number' && product.stock < 10 && product.stock > 0;
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    addToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1500);
  };

  return (
    <>
      <div className={cn(
        "group relative flex flex-col h-full overflow-hidden rounded-2xl bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-800/60",
        "shadow-sm hover:shadow-2xl hover:shadow-gray-200/60 dark:hover:shadow-black/30",
        "transition-all duration-300 hover:-translate-y-1"
      )}>

        {/* IMAGE */}
        <div className="relative aspect-[4/5] overflow-hidden bg-gray-50 dark:bg-gray-800/50">
          <Link to={`/product/${product._id}`}>
            <img
              src={displayImage}
              alt={product.name}
              onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop'; }}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0"
              loading="lazy"
            />
            <img
              src={hoverImage}
              alt={product.name}
              onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop'; }}
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 scale-105"
              loading="lazy"
            />
          </Link>

          {/* TOP BADGES */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
            {discount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                {discount}% OFF
              </span>
            )}
            {isLowStock && (
              <span className="bg-orange-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                Only {product.stock} left
              </span>
            )}
            {isOutOfStock && (
              <span className="bg-gray-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                Out of Stock
              </span>
            )}
          </div>

          {/* WISHLIST */}
          <button
            onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted); }}
            className={cn(
              "absolute top-3 right-3 z-10 p-2 rounded-full shadow-md transition-all duration-200",
              "opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0",
              wishlisted
                ? "bg-red-500 text-white"
                : "bg-white/90 dark:bg-gray-800/90 text-gray-500 hover:text-red-500"
            )}
          >
            <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
          </button>

          {/* QUICK VIEW — desktop hover */}
          <div className="hidden lg:block absolute inset-x-3 bottom-3 z-10 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={cn(
                "w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all",
                addedToCart
                  ? "bg-green-500 text-white"
                  : isOutOfStock
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-primary-600 dark:hover:bg-primary-500 dark:hover:text-white"
              )}
            >
              <ShoppingCart className="h-4 w-4" />
              {addedToCart ? "Added!" : isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </button>
          </div>

          {/* MOBILE ADD BUTTON */}
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={cn(
              "lg:hidden absolute bottom-3 right-3 z-10 p-2.5 rounded-full shadow-lg transition-all",
              addedToCart
                ? "bg-green-500 text-white"
                : "bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400"
            )}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex flex-1 flex-col p-4 gap-2">

          {/* CATEGORY */}
          <span className="text-[10px] font-semibold uppercase tracking-widest text-primary-500 dark:text-primary-400">
            {typeof product.category === 'object' ? product.category.name : product.category}
          </span>

          {/* NAME */}
          <Link to={`/product/${product._id}`}>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* RATING */}
          <div className="flex items-center gap-1.5">
            <div className="flex">
              {[1,2,3,4,5].map(i => (
                <Star key={i} className={cn("h-3 w-3", i <= Math.round(product.averageRating || 0) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200")} />
              ))}
            </div>
            <span className="text-[11px] text-gray-400 font-medium">
              ({Number(product.totalReviews || 0).toLocaleString()})
            </span>
          </div>

          {/* PRICE */}
          <div className="mt-auto pt-2 flex items-end justify-between">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold text-gray-900 dark:text-white">
                  ₹{displayPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-gray-400 line-through">
                  ₹{originalPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-400">
                <Truck className="h-3 w-3" />
                <span>Free delivery</span>
                <span className="mx-1">·</span>
                <Zap className="h-3 w-3 text-yellow-500" />
                <span>2 days</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <QuickView product={product} isOpen={showQuickView} onClose={() => setShowQuickView(false)} />
    </>
  );
};
