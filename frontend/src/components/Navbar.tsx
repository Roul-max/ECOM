import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search, LogOut, Package, LayoutDashboard, Sun, Moon, Mic, ChevronDown, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Logo } from './Logo';
import { cn } from '../../utils/cn';

export const Navbar = () => {
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setIsMobileMenuOpen(false);
    }
  };

  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    const SR = (window as any).webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const t = event.results[0][0].transcript;
      setSearchQuery(t);
      navigate(`/products?search=${encodeURIComponent(t)}`);
    };
    recognition.start();
  };

  return (
    <nav className={cn(
      "sticky top-0 z-[999] transition-all duration-300",
      isScrolled
        ? "bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-sm border-b border-gray-100 dark:border-gray-800"
        : "bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
    )}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center gap-4">

          {/* LOGO */}
          <Link to="/" className="flex-shrink-0">
            <Logo />
          </Link>

          {/* SEARCH — desktop */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-4">
            <div className={cn(
              "relative w-full transition-all duration-200",
              isSearchFocused ? "scale-[1.01]" : ""
            )}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className={cn(
                  "w-full rounded-full border py-2.5 pl-11 pr-11 text-sm transition-all duration-200 outline-none",
                  "bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400",
                  isSearchFocused
                    ? "border-primary-400 ring-4 ring-primary-500/10 bg-white dark:bg-gray-700"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                )}
                placeholder="Search products, brands and more..."
              />
              <button onClick={handleVoiceSearch} className="absolute right-4 top-1/2 -translate-y-1/2">
                <Mic className={cn("h-4 w-4 transition-colors", isListening ? "text-red-500 animate-pulse" : "text-gray-400 hover:text-primary-600")} />
              </button>
            </div>
          </div>

          {/* RIGHT ACTIONS */}
          <div className="hidden md:flex items-center gap-1 ml-auto">

            {/* THEME */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5 text-yellow-400" />}
            </button>

            {/* AUTH */}
            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 to-accent text-white flex items-center justify-center text-sm font-bold shadow-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:block text-sm font-semibold text-gray-700 dark:text-gray-200">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className={cn("h-4 w-4 text-gray-400 transition-transform duration-200", isProfileOpen && "rotate-180")} />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-[1000] animate-fade-in">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    {user.role === 'admin' && (
                      <Link to="/admin" onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <LayoutDashboard className="h-4 w-4 text-primary-500" /> Dashboard
                      </Link>
                    )}
                    <Link to="/orders" onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <Package className="h-4 w-4 text-primary-500" /> My Orders
                    </Link>
                    <div className="border-t border-gray-100 dark:border-gray-700">
                      <button onClick={() => { logout(); setIsProfileOpen(false); }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-semibold text-gray-700 dark:text-gray-200 px-4 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 px-4 py-2 rounded-full transition-colors shadow-sm">
                  Register
                </Link>
              </div>
            )}

            {/* CART */}
            <Link to="/cart" className="relative p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ml-1">
              <ShoppingBag className="h-5 w-5 text-gray-700 dark:text-gray-200" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-5 w-5 flex items-center justify-center rounded-full bg-primary-600 text-white text-[10px] font-bold shadow-sm animate-fade-in">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>
          </div>

          {/* MOBILE RIGHT */}
          <div className="md:hidden flex items-center gap-2 ml-auto">
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5 text-yellow-400" />}
            </button>
            <Link to="/cart" className="relative p-2">
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-primary-600 text-white text-[9px] font-bold">
                  {itemCount}
                </span>
              )}
            </Link>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div className={cn(
        "md:hidden overflow-hidden transition-all duration-300 border-t border-gray-100 dark:border-gray-800",
        isMobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
      )}>
        <div className="px-4 py-4 space-y-4 bg-white dark:bg-gray-900">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              className="w-full rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 py-2.5 pl-10 pr-4 text-sm outline-none"
              placeholder="Search products..."
            />
          </div>
          <div className="space-y-1">
            <Link to="/products" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
              Explore Collection
            </Link>
            {user ? (
              <>
                <Link to="/orders" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
                  <Package className="h-4 w-4" /> My Orders
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                )}
                <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="flex-1 text-center py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold">Sign In</Link>
                <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="flex-1 text-center py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold">Register</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
