import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ShoppingCart,
  Search,
  User as UserIcon,
  ShieldCheck,
  LogOut,
  Building2,
  BookmarkCheck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BrandLogo } from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useMyVehicle } from '../../context/VehicleContext';
import { useSiteConfig } from '../../context/SiteConfigContext';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { myVehicle } = useMyVehicle();
  const { settings } = useSiteConfig();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setQuery('');
  };

  const navLinks = [
    { to: '/', label: 'Showroom', end: true },
    { to: '/explorer', label: 'Assemblies' },
    { to: '/catalog', label: 'Spare Parts' },
    { to: '/wholesale', label: 'Wholesale' },
    { to: '/track', label: 'Track' },
    { to: '/contact', label: 'Contact' },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-1 text-[13px] font-medium transition-colors ${
      isActive ? 'text-white' : 'text-[#96A5BD] hover:text-white'
    }`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#D8B153]/20 bg-[#060B16]/94 shadow-[0_12px_36px_rgba(2,6,18,0.65)] md:bg-[#060B16]/86 md:backdrop-blur-xl'
            : 'bg-gradient-to-b from-[#060B16]/92 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-[1360px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-10">
          {/* Brand Wordmark — Stylish Royal Manoj Agencies Crest */}
          <Link to="/" className="group transition-opacity hover:opacity-95">
            <BrandLogo size="md" showTagline />
          </Link>

          {/* Desktop Navigation with animated active underline */}
          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="rma-nav-indicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#D8B153]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {myVehicle && (
              <Link
                to={`/catalog?vehicle=${encodeURIComponent(myVehicle.slug || myVehicle.category || '')}`}
                title={`My Vehicle: ${myVehicle.name}`}
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-[#D8B153]/35 bg-[#D8B153]/10 px-2.5 text-[11px] font-medium text-[#F4F5F7] transition-colors hover:border-[#D8B153] xl:flex"
              >
                <BookmarkCheck className="h-3.5 w-3.5 text-[#ECCA6E]" />
                <span className="max-w-[110px] truncate">{myVehicle.name}</span>
              </Link>
            )}
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#CCD5E3] transition-colors hover:border-[#D8B153]/50 hover:text-white"
              aria-label="Search spare parts"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              to="/cart"
              className="relative flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-[#F4F5F7] transition-colors hover:border-[#D8B153]/50 hover:text-white"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D8B153] px-1 text-[10px] font-bold text-[#060B16] tabular-nums">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-[#D8B153]/40 bg-[#D8B153]/15 px-3 text-xs font-semibold text-[#ECCA6E] transition-colors hover:bg-[#D8B153]/25"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/wholesale"
                  className="flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-[#F4F5F7] hover:border-white/25"
                >
                  <Building2 className="h-3.5 w-3.5 text-[#D8B153]" />
                  <span className="max-w-[96px] truncate">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#96A5BD] hover:border-red-500/40 hover:text-red-400"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#D8B153]/60 hover:bg-[#D8B153]/15 sm:flex"
              >
                <UserIcon className="h-3.5 w-3.5" />
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Inline Quick Search Dropbar */}
        {searchOpen && (
          <div className="border-t border-white/10 bg-[#0B1426]/95 px-4 py-3 backdrop-blur-xl">
            <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl items-center gap-2">
              <Search className="h-4 w-4 text-[#96A5BD]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by part name, OEM number, part number, or brand..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-[#6C7D99] focus:outline-none"
              />
              <button type="submit" className="btn-primary py-1.5 text-xs">
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#060B16]/98 px-6 pt-24 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-5">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className="font-display text-3xl font-bold uppercase tracking-wider text-white hover:text-[#D8B153]"
              >
                {item.label}
              </NavLink>
            ))}
            <div className="my-2 h-px bg-white/10" />
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#D8B153]"
                  >
                    <ShieldCheck className="h-5 w-5" />
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="flex items-center gap-2 text-left text-sm font-semibold uppercase tracking-wider text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({user.name})
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full py-3"
              >
                Sign In / Register Wholesale
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
