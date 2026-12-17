import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ApiService } from '../../services/api';
import { Product } from '../../types';

const getPrice = (p: any) => {
  if (typeof p === 'number') return p;
  if (p?.$numberDecimal) return Number(p.$numberDecimal);
  return Number(p) || 0;
};

export const SponsoredSection = () => {
  const [featured, setFeatured] = useState<Product | null>(null);
  const [side, setSide] = useState<Product | null>(null);

  useEffect(() => {
    ApiService.getProducts({ limit: 6, sort: 'rating' })
      .then(res => {
        if (res.products?.length > 0) setFeatured(res.products[0]);
        if (res.products?.length > 1) setSide(res.products[1]);
      })
      .catch(() => {});
  }, []);

  const featuredImg = featured?.images?.[0] || 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=2101&auto=format&fit=crop';
  const sideImg = side?.images?.[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop';
  const featuredCat = typeof featured?.category === 'object' ? featured.category.name : featured?.category || 'Electronics';
  const sideCat = typeof side?.category === 'object' ? side.category.name : side?.category || 'Fashion';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="md:col-span-2 relative h-[300px] rounded-2xl overflow-hidden group">
        <img
          src={featuredImg}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          alt={featured?.name || 'Featured'}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent p-8 flex flex-col justify-center items-start text-white">
          <span className="bg-white/20 backdrop-blur-sm text-xs font-bold px-2 py-1 rounded mb-3 uppercase tracking-wider">Featured</span>
          <h3 className="text-2xl font-bold mb-2 font-heading line-clamp-2">{featured?.name || 'Top Picks'}</h3>
          <p className="text-gray-200 mb-4 text-sm max-w-md line-clamp-2">{featured?.description || 'Discover our best-rated products.'}</p>
          {featured && (
            <p className="text-white font-black text-xl mb-4">
              ₹{getPrice(featured.discountedPrice || featured.price).toLocaleString('en-IN')}
            </p>
          )}
          <Link to={featured ? `/product/${featured._id}` : `/products?category=${featuredCat}`}>
            <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-gray-900 text-sm font-bold hover:bg-gray-100 transition-colors">
              Shop Now <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </div>

      <div className="relative h-[300px] rounded-2xl overflow-hidden group bg-gray-100 dark:bg-gray-800">
        <img
          src={sideImg}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          alt={side?.name || 'Featured'}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent p-6 flex flex-col justify-end text-white">
          <h4 className="text-lg font-bold mb-1 line-clamp-1">{side?.name || 'New Arrivals'}</h4>
          <p className="text-sm text-gray-300 mb-3">{sideCat}</p>
          <Link to={side ? `/product/${side._id}` : `/products?category=${sideCat}`}
            className="flex items-center text-sm font-semibold text-white hover:text-primary-300 transition-colors">
            Shop Now <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
