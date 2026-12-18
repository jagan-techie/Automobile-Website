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
      <div className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-[#C6A15B]/40 bg-[#181916]/95 px-4 py-3 shadow-2xl backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C6A15B]/15 text-[#D6B472]">
            <GitCompare className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">
              Compare Parts ({compareItems.length} / 3)
            </div>
            <div className="truncate text-[11px] text-[#A3A096]">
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
            className="rounded-lg border border-white/10 p-1.5 text-[#A3A096] hover:text-white"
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
                <th className="w-36 p-3 text-[#76746C]">Specification</th>
                {compareItems.map((p) => (
                  <th key={p._id} className="min-w-[200px] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="font-display text-sm font-semibold text-white hover:text-[#D6B472]"
                      >
                        {p.name}
                      </Link>
                      <button
                        onClick={() => removeCompare(p._id)}
                        className="text-[#76746C] hover:text-white"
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
                <td className="p-3 text-[#76746C]">Part Number</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono text-[#D6B472]">
                    {p.partNumber}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#76746C]">OEM Reference</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono text-[#D5D2CA]">
                    {p.oemReference || '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#76746C]">Brand</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 text-white">
                    {p.brand}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#76746C]">Price</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono font-bold text-white">
                    {getDisplayPrice(p, user).text}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#76746C]">Availability</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3">
                    <StockBadge status={p.stockStatus} stockQty={p.stockQty} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#76746C]">Min. Order Qty</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 font-mono text-white">
                    {p.minOrderQty || 1} unit(s)
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-[#76746C]">Category</td>
                {compareItems.map((p) => (
                  <td key={p._id} className="p-3 text-[#D5D2CA]">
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
