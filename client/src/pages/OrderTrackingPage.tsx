import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package, FileText } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatMoney } from '../lib/format';
import { OrderRecord, QuotationRecord } from '../types';
import { StatusBadge, ErrorState } from '../components/ui/Primitives';

export function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [ref, setRef] = useState(searchParams.get('ref') || '');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [quotation, setQuotation] = useState<QuotationRecord | null>(null);

  useEffect(() => {
    const r = searchParams.get('ref');
    if (r) setRef(r);
  }, [searchParams]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    setQuotation(null);

    const trimmed = ref.trim().toUpperCase();
    const isQuote = trimmed.startsWith('QTN-');
    try {
      if (isQuote) {
        const res = await apiRequest<{ success: boolean; quotation: QuotationRecord }>(
          '/quotations/track',
          { params: { ref: trimmed, contact: contact.trim() } }
        );
        setQuotation(res.quotation);
      } else {
        const res = await apiRequest<{ success: boolean; order: OrderRecord }>('/orders/track', {
          params: { ref: trimmed, contact: contact.trim() },
        });
        setOrder(res.order);
      }
    } catch (err) {
      setError((err as Error).message || 'Could not locate that reference number.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111210] pb-20 pt-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
            Live Status Lookup
          </span>
          <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-white">
            Track Order or Quotation
          </h1>
          <p className="mt-2 text-sm text-[#A3A096]">
            Enter your reference number (`ORD-...` or `QTN-...`) together with the email or phone used on your request.
          </p>
        </div>

        <form onSubmit={handleTrack} className="glass-panel mt-8 grid gap-4 rounded-2xl p-6 sm:grid-cols-[1fr_1fr_auto]">
          <input
            required
            placeholder="Reference (e.g. ORD-261218-AB12C)"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            className="input-field font-mono uppercase"
          />
          <input
            required
            placeholder="Email or Phone Number"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className="input-field"
          />
          <button disabled={loading} type="submit" className="btn-primary px-6">
            <Search className="h-4 w-4" />
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>

        {error && <div className="mt-6"><ErrorState title="Not Found" description={error} /></div>}

        {order && (
          <div className="card-surface mt-8 space-y-5 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-[#C6A15B]" />
                <span className="font-mono text-xl font-bold text-white">{order.referenceNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={order.orderStatus} />
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-white/[0.06] py-2">
                  <div>
                    <div className="font-semibold text-white">{item.name}</div>
                    <div className="font-mono text-xs text-[#76746C]">
                      {item.partNumber} × {item.qty}
                    </div>
                  </div>
                  <div className="font-mono text-sm text-white">
                    {item.isCustomQuote ? 'Quote' : formatMoney(item.subtotal, order.currency)}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-[#A3A096]">
                Status History
              </h3>
              <div className="space-y-2">
                {order.statusHistory.map((h, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-[#141512] px-3 py-2 text-xs">
                    <span className="font-semibold uppercase text-white">{h.status}</span>
                    <span className="text-[#76746C]">{h.note}</span>
                    <span className="font-mono text-[#A3A096]">{new Date(h.at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {quotation && (
          <div className="card-surface mt-8 space-y-5 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-[#C6A15B]" />
                <span className="font-mono text-xl font-bold text-white">{quotation.referenceNumber}</span>
              </div>
              <StatusBadge status={quotation.status} />
            </div>

            <div className="space-y-2 text-sm">
              {quotation.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-white/[0.06] py-2">
                  <div>
                    <div className="font-semibold text-white">{item.name}</div>
                    <div className="font-mono text-xs text-[#76746C]">Qty: {item.requestedQty}</div>
                  </div>
                  <div className="font-mono text-sm text-white">
                    {item.quotedUnitPrice != null
                      ? formatMoney(item.lineTotal, quotation.currency)
                      : 'Pending Quote'}
                  </div>
                </div>
              ))}
            </div>

            {quotation.adminNotes && (
              <div className="rounded-xl border border-[#C6A15B]/25 bg-[#C6A15B]/5 p-3 text-xs text-[#F4F5F7]">
                <strong>Team Response:</strong> {quotation.adminNotes}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
