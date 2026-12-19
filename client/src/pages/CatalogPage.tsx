import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, LayoutGrid, List, X, RotateCcw, BookmarkCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { Product } from '../types';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useMyVehicle } from '../context/VehicleContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/product/ProductCard';
import { ProductCardSkeleton, EmptyState, ErrorState } from '../components/ui/Primitives';

export function CatalogPage() {
  const { categories, vehicles } = useSiteConfig();
  const { myVehicle, clearMyVehicle } = useMyVehicle();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const vehicle = searchParams.get('vehicle') || '';
  const variant = searchParams.get('variant') || '';
  const brand = searchParams.get('brand') || '';
  const stockStatus = searchParams.get('stockStatus') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(q);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  // Live debounced search suggestions (name, part no., OEM ref, brand)
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest<{ success: boolean; products: Product[] }>('/products', {
        params: { q: trimmed, limit: 5 },
      })
        .then((res) => setSuggestions(res.products || []))
        .catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    apiRequest<{ success: boolean; brands: string[] }>('/products/brands')
      .then((res) => setBrands(res.brands || []))
      .catch(() => undefined);
  }, []);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{
        success: boolean;
        products: Product[];
        total: number;
        totalPages: number;
      }>('/products', {
        params: {
          q,
          category,
          vehicle,
          variant,
          brand,
          stockStatus,
          minPrice,
          maxPrice,
          sort,
          page,
          limit: 12,
        },
      });
      setProducts(res.products || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError((err as Error).message || 'Could not load catalog.');
    } finally {
      setLoading(false);
    }
  }, [q, category, vehicle, variant, brand, stockStatus, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('q', searchInput.trim());
  };

  const activeFilterCount = [category, vehicle, variant, brand, stockStatus, minPrice, maxPrice, q].filter(Boolean).length;

  const filterSidebar = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
          Filters
        </h3>
        {activeFilterCount > 0 && (
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#F49B5A] hover:text-[#F8B17C]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      <div>
        <label className="label-field">Vehicle Model</label>
        <select
          value={vehicle}
          onChange={(e) => updateParam('vehicle', e.target.value)}
          className="input-field"
        >
          <option value="">All Commercial Vehicles</option>
          <option value="bolero">All Bolero Models</option>
          <option value="eicher">All Eicher Models</option>
          <option value="heavy-lorry">All Heavy Lorries</option>
          {vehicles.map((v) => (
            <option key={v._id} value={v.slug}>
              {v.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label-field">Category</label>
        <select
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          className="input-field"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name} ({c.productCount || 0})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label-field">Brand</label>
        <select
          value={brand}
          onChange={(e) => updateParam('brand', e.target.value)}
          className="input-field"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label-field">Stock Availability</label>
        <select
          value={stockStatus}
          onChange={(e) => updateParam('stockStatus', e.target.value)}
          className="input-field"
        >
          <option value="">All Statuses</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="on_request">Check Availability</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      <div>
        <label className="label-field">Price Range</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="input-field"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#060B16] pb-20 pt-24">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-[12px] font-semibold text-[#F49B5A]">
              {t('catalog.eyebrow')}
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              {t('catalog.title')}
            </h1>
            <p className="mt-1 text-sm text-[#96A5BD]">
              {total} spare part{total === 1 ? '' : 's'} matching your filters. Search by name, part number, OEM reference, or vehicle model.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative flex w-full gap-2 md:max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C7D99]" />
              <input
                type="text"
                value={searchInput}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={t('catalog.searchPlaceholder')}
                className="input-field pl-9"
              />
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-white/15 bg-[#0E172B] shadow-2xl">
                  {suggestions.map((s) => (
                    <Link
                      key={s._id}
                      to={`/products/${s.slug}`}
                      className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-3.5 py-2.5 text-xs transition-colors last:border-b-0 hover:bg-white/[0.05]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">{s.name}</div>
                        <div className="font-mono text-[10px] text-[#F8B17C]">{s.partNumber}</div>
                      </div>
                      <span className="shrink-0 text-[10px] text-[#96A5BD]">{s.brand}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" className="btn-primary px-5">
              {t('nav.search')}
            </button>
          </form>
        </div>

        {/* Controls Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFiltersOpen((v) => !v)}
              className="btn-secondary py-2 text-xs lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {t('catalog.filters')} {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

            {myVehicle && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#F49B5A]/40 bg-[#F49B5A]/10 px-3 py-1.5 text-xs text-white">
                <BookmarkCheck className="h-3.5 w-3.5 text-[#F8B17C]" />
                <button
                  type="button"
                  onClick={() =>
                    updateParam(
                      'vehicle',
                      vehicle === (myVehicle.slug || myVehicle.category || '')
                        ? ''
                        : myVehicle.slug || myVehicle.category || ''
                    )
                  }
                  className="font-medium hover:underline"
                >
                  {vehicle === (myVehicle.slug || myVehicle.category)
                    ? `Showing parts for ${myVehicle.name}`
                    : `Filter for My Vehicle: ${myVehicle.name}`}
                </button>
                <button
                  type="button"
                  onClick={clearMyVehicle}
                  className="text-[#96A5BD] hover:text-white"
                  aria-label="Clear My Vehicle"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            {q && (
              <button
                onClick={() => updateParam('q', '')}
                className="inline-flex items-center gap-1 rounded-full border border-[#F49B5A]/40 bg-[#F49B5A]/10 px-3 py-1 text-xs text-[#F8B17C]"
              >
                Query: “{q}” <X className="h-3 w-3" />
              </button>
            )}
            {vehicle && (
              <button
                onClick={() => updateParam('vehicle', '')}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs text-white"
              >
                Vehicle: {vehicle} <X className="h-3 w-3" />
              </button>
            )}
            {category && (
              <button
                onClick={() => updateParam('category', '')}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs text-white"
              >
                Category: {category} <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="input-field py-2 text-xs"
              aria-label="Sort products"
            >
              <option value="newest">{t('catalog.sortNewest')}</option>
              <option value="popular">{t('catalog.sortPopular')}</option>
              <option value="price_asc">{t('catalog.sortPriceAsc')}</option>
              <option value="price_desc">{t('catalog.sortPriceDesc')}</option>
              <option value="name_asc">{t('catalog.sortNameAsc')}</option>
            </select>

            <div className="flex rounded-lg border border-white/10 bg-[#0B1426] p-0.5">
              <button
                onClick={() => setView('grid')}
                className={`rounded p-2 ${view === 'grid' ? 'bg-[#F49B5A] font-semibold text-[#060B16]' : 'text-[#96A5BD]'}`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView('list')}
                className={`rounded p-2 ${view === 'list' ? 'bg-[#F49B5A] font-semibold text-[#060B16]' : 'text-[#96A5BD]'}`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Desktop Sidebar */}
          <aside className="card-surface hidden h-fit rounded-2xl p-5 lg:block">
            {filterSidebar}
          </aside>

          {/* Mobile Collapsible Filters */}
          {filtersOpen && (
            <div className="card-surface rounded-2xl p-5 lg:hidden">{filterSidebar}</div>
          )}

          {/* Product Results */}
          <div>
            {error ? (
              <ErrorState description={error} onRetry={fetchProducts} />
            ) : loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <EmptyState
                title={t('catalog.emptyTitle')}
                description={t('catalog.emptyDesc')}
                action={
                  <button onClick={resetFilters} className="btn-primary">
                    {t('catalog.resetAll')}
                  </button>
                }
              />
            ) : (
              <>
                <div
                  className={
                    view === 'grid'
                      ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3'
                      : 'flex flex-col gap-4'
                  }
                >
                  {products.map((p) => (
                    <ProductCard key={p._id} product={p} view={view} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() => updateParam('page', String(page - 1))}
                      className="btn-secondary py-2 text-xs"
                    >
                      Previous
                    </button>
                    <span className="px-3 font-mono text-xs text-[#96A5BD]">
                      Page {page} / {totalPages}
                    </span>
                    <button
                      disabled={page >= totalPages}
                      onClick={() => updateParam('page', String(page + 1))}
                      className="btn-secondary py-2 text-xs"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
