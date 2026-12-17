import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ApiService } from '../../services/api';
import { Product } from '../../types';

const TILE_CONFIG: Record<string, { accent: string; gradient: string; span: string; textSize: string }> = {
  Electronics: { accent: '#7c3aed', gradient: 'from-violet-600/60', span: 'md:col-span-1 md:row-span-2', textSize: 'text-3xl' },
  Home:        { accent: '#d97706', gradient: 'from-amber-600/60',  span: 'md:col-span-2 md:row-span-1', textSize: 'text-2xl' },
  Mobiles:     { accent: '#0ea5e9', gradient: 'from-sky-600/60',    span: 'md:col-span-1 md:row-span-1', textSize: 'text-xl' },
  Fashion:     { accent: '#ec4899', gradient: 'from-pink-600/60',   span: 'md:col-span-1 md:row-span-1', textSize: 'text-xl' },
};

const FALLBACK_TILES = [
  { name: 'Electronics', desc: 'Laptops, Audio & Gadgets', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=1200&auto=format&fit=crop', link: '/products?category=Electronics', accent: '#7c3aed', gradient: 'from-violet-600/60', span: 'md:col-span-1 md:row-span-2', textSize: 'text-3xl' },
  { name: 'Home',        desc: 'Furniture & Decor',        image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1200&auto=format&fit=crop', link: '/products?category=Home',        accent: '#d97706', gradient: 'from-amber-600/60',  span: 'md:col-span-2 md:row-span-1', textSize: 'text-2xl' },
  { name: 'Mobiles',     desc: 'Smartphones & Accessories', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200&auto=format&fit=crop', link: '/products?category=Mobiles',     accent: '#0ea5e9', gradient: 'from-sky-600/60',    span: 'md:col-span-1 md:row-span-1', textSize: 'text-xl' },
  { name: 'Fashion',     desc: 'Clothing & Accessories',   image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=1200&auto=format&fit=crop', link: '/products?category=Fashion',     accent: '#ec4899', gradient: 'from-pink-600/60',   span: 'md:col-span-1 md:row-span-1', textSize: 'text-xl' },
];

export const CategoryHighlights = () => {
  const [tiles, setTiles] = useState(FALLBACK_TILES);

  useEffect(() => {
    const TARGET_CATS = ['Electronics', 'Home', 'Mobiles', 'Fashion'];
    Promise.all(
      TARGET_CATS.map(cat =>
        ApiService.getProducts({ category: cat, limit: 1 })
          .then(res => ({ cat, product: res.products?.[0] as Product | undefined }))
          .catch(() => ({ cat, product: undefined }))
      )
    ).then(results => {
      const built = results
        .filter(r => r.product)
        .map((r, i) => {
          const p = r.product as Product;
          const cfg = TILE_CONFIG[r.cat] || FALLBACK_TILES[i];
          return {
            name: r.cat,
            desc: p.name,
            image: p.images?.[0] || p.image || FALLBACK_TILES[i]?.image || '',
            link: `/products?category=${r.cat}`,
            ...cfg,
          };
        });
      if (built.length >= 3) setTiles(built as typeof FALLBACK_TILES);
    });
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-3 md:h-[560px]">
      {tiles.slice(0, 4).map((tile, i) => (
        <Link
          key={i}
          to={tile.link}
          className={`relative group overflow-hidden rounded-3xl min-h-[220px] md:min-h-0 ${tile.span} cursor-pointer`}
        >
          {/* IMAGE */}
          <img
            src={tile.image}
            alt={tile.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />

          {/* GRADIENT OVERLAYS */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className={`absolute inset-0 bg-gradient-to-t ${tile.gradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

          {/* INNER BORDER GLOW */}
          <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/0 group-hover:ring-white/20 transition-all duration-500" />

          {/* CONTENT */}
          <div className="absolute inset-0 p-6 flex flex-col justify-end">
            {/* CATEGORY LABEL */}
            <div className="mb-2 overflow-hidden">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.25em] translate-y-0 group-hover:-translate-y-0.5 transition-transform duration-300"
                style={{ color: tile.accent }}
              >
                {tile.desc}
              </p>
            </div>

            {/* TITLE */}
            <div className="mb-4 overflow-hidden">
              <h3 className={`text-white font-black font-heading leading-tight ${tile.textSize} translate-y-1 group-hover:translate-y-0 transition-transform duration-300`}>
                {tile.name}
              </h3>
            </div>

            {/* CTA */}
            <div className="flex items-center gap-2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 delay-75">
              <span className="bg-white text-gray-900 text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                Shop Now
              </span>
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full border border-white/30">
                <ArrowUpRight className="h-3.5 w-3.5 text-white" />
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};
