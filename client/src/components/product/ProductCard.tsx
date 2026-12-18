import { Link } from 'react-router-dom';
import { ShoppingCart, ArrowUpRight, Wrench, Layers } from 'lucide-react';
import { Product } from '../../types';
import { getDisplayPrice } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { StockBadge } from '../ui/Primitives';

export function ProductCard({ product, view = 'grid' }: { product: Product; view?: 'grid' | 'list' }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const price = getDisplayPrice(product, user);
  const imgUrl = product.images?.[0]?.url;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, product.minOrderQty || 1);
    showToast(`Added ${product.name} to cart`, 'success');
  };

  if (view === 'list') {
    return (
      <div className="card-surface card-surface-hover flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center">
        <Link
          to={`/products/${product.slug}`}
          className="relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0E131D] sm:w-40"
        >
          {imgUrl ? (
            <img src={imgUrl} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="flex flex-col items-center gap-1 text-[#4E5564]">
              <Wrench className="h-7 w-7" />
              <span className="font-mono text-[10px] uppercase">{product.partNumber}</span>
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase text-[#3B82F6]">
              {product.partNumber}
            </span>
            <span className="text-[11px] text-[#68758A]">•</span>
            <span className="text-xs text-[#9AA6B8]">{product.brand}</span>
            <StockBadge status={product.stockStatus} stockQty={product.stockQty} />
          </div>
          <Link to={`/products/${product.slug}`}>
            <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-white hover:text-[#60A5FA]">
              {product.name}
            </h3>
          </Link>
          {product.shortDescription && (
            <p className="mt-1 line-clamp-2 text-xs text-[#9AA6B8]">{product.shortDescription}</p>
          )}
          {product.compatibility && product.compatibility.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {product.compatibility.slice(0, 3).map((c, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-[#D1D9E6]"
                >
                  <Layers className="h-2.5 w-2.5 text-[#3B82F6]" />
                  {c.vehicleModel?.name || 'Commercial'}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 pt-3 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="text-left sm:text-right">
            <div className="text-[10px] uppercase tracking-wider text-[#68758A]">{price.label}</div>
            <div className="font-mono text-lg font-bold text-white tabular-nums">{price.text}</div>
            {product.minOrderQty > 1 && (
              <div className="text-[10px] text-[#9AA6B8]">MOQ: {product.minOrderQty} units</div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleAdd} className="btn-primary py-2 text-xs">
              <ShoppingCart className="h-3.5 w-3.5" />
              Add
            </button>
            <Link to={`/products/${product.slug}`} className="btn-secondary py-2 px-3 text-xs">
              View
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-surface card-surface-hover group flex h-full flex-col overflow-hidden rounded-2xl">
      <Link
        to={`/products/${product.slug}`}
        className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-white/[0.06] bg-[#0E131D]"
      >
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="carbon-backdrop flex h-full w-full flex-col items-center justify-center gap-2 text-[#5B6270]">
            <Wrench className="h-10 w-10 transition-colors group-hover:text-[#3B82F6]" />
            <span className="font-mono text-[11px] uppercase tracking-widest">
              {product.partNumber}
            </span>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <StockBadge status={product.stockStatus} />
        </div>
        {product.isBestSeller && (
          <span className="absolute right-3 top-3 rounded-full border border-[#3B82F6]/40 bg-[#3B82F6]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#60A5FA] backdrop-blur-md">
            Popular
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#3B82F6]">
            {product.partNumber}
          </span>
          <span className="truncate text-[11px] text-[#68758A]">{product.brand}</span>
        </div>

        <Link to={`/products/${product.slug}`}>
          <h3 className="font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-white transition-colors group-hover:text-[#60A5FA]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#9AA6B8]">
          {product.shortDescription || product.category?.name || 'Commercial spare component.'}
        </p>

        <div className="mt-4 flex items-end justify-between gap-2 border-t border-white/[0.07] pt-3.5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#68758A]">{price.label}</div>
            <div className="font-mono text-base font-bold text-white tabular-nums">{price.text}</div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleAdd}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-white transition-colors hover:border-[#3B82F6] hover:bg-[#3B82F6]"
              title="Add to Cart"
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingCart className="h-4 w-4" />
            </button>
            <Link
              to={`/products/${product.slug}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#D1D9E6] transition-colors hover:border-white/30 hover:text-white"
              title="View Details"
              aria-label={`View ${product.name}`}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
