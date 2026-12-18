import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, Star, CheckCircle2, User, ExternalLink } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { buildWhatsAppUrl, buildGoogleMapsUrl, buildGoogleMapsEmbedUrl } from '../lib/format';

export function ContactPage() {
  const { settings } = useSiteConfig();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const prePart = searchParams.get('part') || '';
  const prePartNo = searchParams.get('partNo') || '';
  const preVehicle = searchParams.get('vehicle') || '';
  const preQty = searchParams.get('qty') || '';

  const [tab, setTab] = useState<'enquiry' | 'feedback'>('enquiry');
  const [submittedRef, setSubmittedRef] = useState('');
  const [sending, setSending] = useState(false);

  const [form, setForm] = useState({
    customerName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    companyName: user?.businessDetails?.companyName || '',
    customerType: (user?.role === 'wholesale' ? 'wholesale' : 'retail') as 'retail' | 'wholesale',
    enquiryType: (prePart ? 'product' : 'general') as 'product' | 'bulk' | 'general',
    productName: prePart,
    partNumber: prePartNo,
    quantity: preQty ? Number(preQty) : 1,
    message: prePart
      ? `Interested in ${prePart}${prePartNo ? ` (${prePartNo})` : ''}${preVehicle ? ` for ${preVehicle}` : ''}. Please share pricing and availability.`
      : '',
  });

  const [fb, setFb] = useState({
    authorName: user?.name || '',
    companyName: user?.businessDetails?.companyName || '',
    rating: 5,
    comment: '',
  });

  const fullAddress = [
    settings.address,
    settings.city,
    settings.state,
    settings.postalCode,
    settings.country,
  ]
    .filter(Boolean)
    .join(', ');

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    form.message || 'Hello Royal Manoj Agencies, I would like to enquire about commercial vehicle spare parts.'
  );
  const mapsUrl = buildGoogleMapsUrl(settings);
  const mapsEmbedUrl = buildGoogleMapsEmbedUrl(settings);
  const locationDisplay = settings.locationLabel || settings.businessName || 'Royal Manoj Agencies';

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiRequest<{ success: boolean; enquiry: { referenceNumber: string } }>(
        '/enquiries',
        {
          method: 'POST',
          body: {
            ...form,
            source: preVehicle ? 'hero_3d' : 'website',
          } as unknown as BodyInit,
        }
      );
      setSubmittedRef(res.enquiry.referenceNumber);
      showToast('Enquiry sent successfully!', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSending(false);
    }
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: { ...fb, type: 'feedback' } as unknown as BodyInit,
      });
      setFb({ ...fb, comment: '' });
      showToast('Thank you for your feedback!', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060B16] pb-20 pt-24">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="mb-10 border-b border-white/10 pb-6">
          <span className="text-[12px] font-semibold text-[#D8B153]">
            Talk To Our Shop Desk
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            Get in Touch with Royal Manoj Agencies
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#96A5BD]">
            Call, email, or drop a message on WhatsApp. Speak directly with {settings.ownerName || 'B. Manoj'} for Bolero, Eicher, and heavy lorry fitment help, bulk quotes, or quick stock checks.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr]">
          {/* Contact Details strictly from Admin SiteSettings */}
          <div className="space-y-5">
            {!settings.isConfigured && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-4 text-xs leading-relaxed text-amber-200">
                <strong>Business contact details are not configured yet.</strong> To keep business information accurate, no fake phone numbers or addresses are shown. Set your real contact details under <em>Admin Dashboard → CMS &amp; Settings</em>.
              </div>
            )}

            <div className="card-surface space-y-5 rounded-2xl p-6">
              {settings.ownerName && (
                <div className="flex items-start gap-3.5 border-b border-white/[0.07] pb-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8B153]/15 text-[#ECCA6E]">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-[#6C7D99]">Proprietor / Owner</div>
                    <div className="text-base font-semibold text-white">{settings.ownerName}</div>
                    <div className="text-xs text-[#96A5BD]">{settings.businessName}</div>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8B153]/15 text-[#ECCA6E]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-[#6C7D99]">Phone</div>
                  {settings.phone ? (
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="font-mono text-base font-semibold text-white hover:text-[#ECCA6E]"
                    >
                      {settings.phone}
                    </a>
                  ) : (
                    <span className="text-sm text-[#6C7D99]">Not configured</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-[#6C7D99]">WhatsApp</div>
                  {waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-400 hover:underline"
                    >
                      Chat on WhatsApp ({settings.phone || settings.whatsappNumber})
                    </a>
                  ) : (
                    <span className="text-sm text-[#6C7D99]">Not configured</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8B153]/15 text-[#ECCA6E]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-[#6C7D99]">Email</div>
                  {settings.email ? (
                    <a href={`mailto:${settings.email}`} className="break-all text-sm font-semibold text-white hover:text-[#ECCA6E]">
                      {settings.email}
                    </a>
                  ) : (
                    <span className="text-sm text-[#6C7D99]">Not configured</span>
                  )}
                </div>
              </div>

              <div id="location" className="flex items-start gap-3.5">
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open shop location in Google Maps"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8B153]/20 text-[#ECCA6E] transition-transform hover:scale-105 hover:bg-[#D8B153] hover:text-[#060B16]"
                  >
                    <MapPin className="h-5 w-5" />
                  </a>
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8B153]/15 text-[#ECCA6E]">
                    <MapPin className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-[#6C7D99]">Shop Location</div>
                  <div className="text-sm font-semibold text-white">{locationDisplay}</div>
                  {fullAddress ? (
                    <p className="mt-0.5 text-xs text-[#96A5BD]">{fullAddress}</p>
                  ) : settings.latitude != null && settings.longitude != null ? (
                    <p className="mt-0.5 font-mono text-xs text-[#96A5BD]">
                      {settings.latitude.toFixed(7)}, {settings.longitude.toFixed(7)}
                    </p>
                  ) : null}
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#D8B153]/35 bg-[#D8B153]/12 px-3 py-1.5 text-xs font-semibold text-[#ECCA6E] transition-colors hover:bg-[#D8B153] hover:text-[#060B16]"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Open in Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {settings.workingHours && (
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8B153]/15 text-[#ECCA6E]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-[#6C7D99]">Working Hours</div>
                    <p className="text-sm text-[#CCD5E3]">{settings.workingHours}</p>
                  </div>
                </div>
              )}
            </div>

            {mapsEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-slate-400/20">
                <iframe
                  title={`${locationDisplay} — Map`}
                  src={mapsEmbedUrl}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Enquiry & Feedback Tabs */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8">
            <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#0A1224] p-1">
              <button
                onClick={() => setTab('enquiry')}
                className={`rounded-lg py-2.5 text-xs font-semibold uppercase tracking-wider ${
                  tab === 'enquiry' ? 'bg-[#D8B153] font-semibold text-[#060B16]' : 'text-[#96A5BD]'
                }`}
              >
                Product / Wholesale Enquiry
              </button>
              <button
                onClick={() => setTab('feedback')}
                className={`rounded-lg py-2.5 text-xs font-semibold uppercase tracking-wider ${
                  tab === 'feedback' ? 'bg-[#D8B153] font-semibold text-[#060B16]' : 'text-[#96A5BD]'
                }`}
              >
                Customer Feedback
              </button>
            </div>

            {tab === 'enquiry' ? (
              submittedRef ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-400" />
                  <h3 className="font-display text-3xl font-bold uppercase text-white">
                    Enquiry Received
                  </h3>
                  <p className="mt-2 text-sm text-[#96A5BD]">
                    Reference ID:{' '}
                    <span className="font-mono font-bold text-[#ECCA6E]">{submittedRef}</span>
                  </p>
                  <button
                    onClick={() => setSubmittedRef('')}
                    className="btn-secondary mt-6"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnquiry} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-field">Full Name *</label>
                      <input
                        required
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field">Phone Number *</label>
                      <input
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-field">Email *</label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field">Buyer Type</label>
                      <select
                        value={form.customerType}
                        onChange={(e) =>
                          setForm({ ...form, customerType: e.target.value as 'retail' | 'wholesale' })
                        }
                        className="input-field"
                      >
                        <option value="retail">Retail / Individual</option>
                        <option value="wholesale">Wholesale / Workshop / Fleet</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="label-field">Enquiry Type</label>
                      <select
                        value={form.enquiryType}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            enquiryType: e.target.value as 'product' | 'bulk' | 'general',
                          })
                        }
                        className="input-field"
                      >
                        <option value="general">General</option>
                        <option value="product">Specific Part</option>
                        <option value="bulk">Bulk Order</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-field">Part Name</label>
                      <input
                        value={form.productName}
                        onChange={(e) => setForm({ ...form, productName: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field">Part / OEM No.</label>
                      <input
                        value={form.partNumber}
                        onChange={(e) => setForm({ ...form, partNumber: e.target.value })}
                        className="input-field font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label-field">Message *</label>
                    <textarea
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us the vehicle model, part requirement, and quantity..."
                      className="input-field"
                    />
                  </div>
                  <button disabled={sending} type="submit" className="btn-primary w-full py-3">
                    <Send className="h-4 w-4" />
                    {sending ? 'Sending...' : 'Submit Enquiry'}
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleFeedback} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-field">Your Name *</label>
                    <input
                      required
                      value={fb.authorName}
                      onChange={(e) => setFb({ ...fb, authorName: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Workshop / Business</label>
                    <input
                      value={fb.companyName}
                      onChange={(e) => setFb({ ...fb, companyName: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-field">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setFb({ ...fb, rating: n })}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold ${
                          fb.rating >= n
                            ? 'border-[#D8B153] bg-[#D8B153]/15 text-[#ECCA6E]'
                            : 'border-white/10 text-[#6C7D99]'
                        }`}
                      >
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label-field">Feedback or Suggestion *</label>
                  <textarea
                    required
                    rows={4}
                    value={fb.comment}
                    onChange={(e) => setFb({ ...fb, comment: e.target.value })}
                    placeholder="How can we improve our spare parts range, pricing, or service?"
                    className="input-field"
                  />
                </div>
                <button disabled={sending} type="submit" className="btn-primary w-full py-3">
                  {sending ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
