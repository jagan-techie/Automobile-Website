import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, X, Trash2 } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';
import { useAuth } from '../../context/AuthContext';
import { getDisplayPrice } from '../../lib/format';
import { Modal, StockBadge } from '../ui/Primitives';

export function CompareBar() {
  const { compareItems, removeCompare, clearCompare } = useCompare();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  if (compareItems.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-[#D95A2B]/40 bg-[#14161B]/95 px-4 py-3 shadow-2xl backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D95A2B]/15 text-[#E86D3F]">
            <GitCompare className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">
              Compare Parts ({compareItems.length} / 3)
            </div>
            <div className="truncate text-[11px] text-[#9DA3AE]">
              {compareItems.map((i) => i.partNumber).join(' · ')}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => setOpen(true)} className="btn-primary py-1.5 text-xs">
            Compare
          </button>
          <button
            onClick={clearCompare}
            className="rounded-lg border border-white/10 p-1.5 text-[#9DA3AE] hover:text-white"
            aria-label="Clear comparison"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Side-by-Side Comparison" maxWidth="max-w-4xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10">
                <th className="w-36 p-3 text-[#6E7685]">Specification</th>
                {compareItems.map((p) => (
                  <th key={p._id} className="min-w-[200px] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="font-display text-sm font-semibold text-white hover:text-[#E86D3F]"
                      >
                        {p.name}
                      </Link>
                      <button
                        onClick={() => removeCompare(p._id)}
                        className="text-[#6E7685] hover:text-white"
                        aria-label="Remove item"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              <tr>
                <td className="p-3 text-[#6E7685]">Part Number</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono text-[#E86D3F]">
                    {p.partNumber}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#6E7685]">OEM Reference</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono text-[#D1D5DC]">
                    {p.oemReference || '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#6E7685]">Brand</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 text-white">
                    {p.brand}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#6E7685]">Price</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono font-bold text-white">
                    {getDisplayPrice(p, user).text}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#6E7685]">Availability</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3">
                    <StockBadge status={p.stockStatus} stockQty={p.stockQty} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#6E7685]">Min. Order Qty</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono text-white">
                    {p.minOrderQty || 1} unit(s)
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#6E7685]">Category</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 text-[#D1D5DC]">
                    {p.category?.name || '—'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>
    </>
  );
}
