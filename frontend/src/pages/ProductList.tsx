import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ApiService } from '../../services/api';
import { Product } from '../../types';
import { ProductCard } from '../components/ProductCard';
import { Skeleton } from '../components/Skeleton';
import { cn } from '../../utils/cn';
import { Search, SlidersHorizontal, X, ChevronDown, PackageSearch } from 'lucide-react';

const SORT_OPTIONS = [
  { label: 'Relevance', value: '' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Newest', value: 'newest' },
];

export const ProductList = () => {
  const location = useLocation();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState('');
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Read category + search from URL on every navigation
  const urlParams = new URLSearchParams(location.search);
  const categoryFromUrl = urlParams.get('category') || '';
  const searchFromUrl = urlParams.get('search') || '';

  // Reset page + keyword when URL changes
  useEffect(() => {
    setPage(1);
    setKeyword(searchFromUrl);
  }, [location.search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchProducts(), 300);
    return () => clearTimeout(timer);
  }, [keyword, page, sort, location.search]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const params: any = { pageNumber: page, sort };
      if (keyword) params.keyword = keyword;
      if (categoryFromUrl) params.category = categoryFromUrl;
      const res = await ApiService.getProducts(params);
      setProducts(res.products);
      setPages(res.pages);
      setTotal((res as any).total || res.products.length);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentSort = SORT_OPTIONS.find(o => o.value === sort)?.label || 'Relevance';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      {/* PAGE HEADER */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-heading">
                {categoryFromUrl ? categoryFromUrl : keyword ? `Results for "${keyword}"` : 'All Products'}
              </h1>
              {!isLoading && (
                <p className="text-sm text-gray-500 mt-1">
                  {total > 0 ? `${total} products found` : 'No products found'}
                  {categoryFromUrl && !keyword && ` in ${categoryFromUrl}`}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* SEARCH */}
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 py-2.5 pl-9 pr-8 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 dark:text-white transition-all"
                  placeholder="Search products..."
                />
                {keyword && (
                  <button onClick={() => setKeyword('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* SORT */}
              <div className="relative">
                <button
                  onClick={() => setShowSortMenu(!showSortMenu)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span className="hidden sm:inline">{currentSort}</span>
                  <ChevronDown className={cn("h-4 w-4 transition-transform", showSortMenu && "rotate-180")} />
                </button>
                {showSortMenu && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden animate-fade-in">
                    {SORT_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => { setSort(opt.value); setShowSortMenu(false); setPage(1); }}
                        className={cn(
                          "w-full text-left px-4 py-2.5 text-sm transition-colors",
                          sort === opt.value
                            ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-semibold"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCTS GRID */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-2xl bg-white dark:bg-dark-card p-3 border border-gray-100 dark:border-gray-800">
                <Skeleton className="aspect-[4/5] w-full rounded-xl" />
                <div className="px-1 space-y-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-6 w-1/3 mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-full mb-6">
              <PackageSearch className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No products found</h3>
            <p className="text-gray-500 max-w-sm">Try adjusting your search or clearing the filters to find what you're looking for.</p>
            {keyword && (
              <button onClick={() => setKeyword('')} className="mt-6 px-6 py-2.5 rounded-full bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors">
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {/* PAGINATION */}
        {pages > 1 && !isLoading && (
          <div className="mt-12 flex justify-center items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Previous
            </button>
            {[...Array(pages).keys()].map(x => (
              <button
                key={x + 1}
                onClick={() => setPage(x + 1)}
                className={cn(
                  "h-10 w-10 rounded-xl text-sm font-bold transition-all border",
                  page === x + 1
                    ? "bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-500/20"
                    : "bg-white dark:bg-dark-card text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                )}
              >
                {x + 1}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(pages, p + 1))}
              disabled={page === pages}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
