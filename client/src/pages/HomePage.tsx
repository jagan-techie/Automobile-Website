import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Cog,
  Disc,
  Layers,
  Compass,
  Zap,
  Filter,
  Shield,
  Thermometer,
  GitBranch,
  CircleDot,
  Wrench,
  ShieldCheck,
  Building2,
  PackageCheck,
  Clock,
  MessageCircle,
  Star,
  PhoneCall,
  Mail,
  MapPin,
  UserCheck,
  ExternalLink,
} from 'lucide-react';
import { Hero3DShowcase } from '../components/three/Hero3DShowcase';
import { VehicleFinder } from '../components/product/VehicleFinder';
import { ProductCard } from '../components/product/ProductCard';
import { SectionHeading, ProductCardSkeleton, EmptyState } from '../components/ui/Primitives';
import { useSiteConfig } from '../context/SiteConfigContext';
import { apiRequest } from '../lib/api';
import { buildWhatsAppUrl, buildGoogleMapsUrl } from '../lib/format';
import { Product } from '../types';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu,
  Cog,
  Disc,
  Layers,
  Compass,
  Zap,
  Filter,
  Shield,
  Thermometer,
  GitBranch,
  CircleDot,
  Wrench,
};

export function HomePage() {
  const { settings, categories, vehicles, testimonials, banners } = useSiteConfig();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiRequest<{ success: boolean; products: Product[] }>('/products', {
        params: { featured: true, limit: 8 },
      }),
      apiRequest<{ success: boolean; products: Product[] }>('/products', {
        params: { bestSeller: true, limit: 4 },
      }),
    ])
      .then(([featRes, bestRes]) => {
        if (!active) return;
        setFeatured(featRes.products || []);
        setBestSellers(bestRes.products || []);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello B. Manoj / Royal Manoj Agencies, I would like to check spare part availability and pricing.'
  );
  const mapsUrl = buildGoogleMapsUrl(settings);

  const vehicleShowcaseCards = [
    {
      title: 'Mahindra Bolero & Pickup',
      subtitle: 'Bolero Pik-Up · MaxiTruck · Camper · Goods Vehicles',
      slug: 'bolero',
      tag: 'LCV Series',
      image: '/images/vehicles/bolero-hero.jpg',
      desc: 'Engine, clutch, suspension, wheel hubs, electricals, and body spares built for pickup utility fleets.',
    },
    {
      title: 'Eicher Commercial Vehicles',
      subtitle: 'Pro 2049 · Pro 2059XP · Pro 3015 · 10.59 / 11.10',
      slug: 'eicher',
      tag: 'MDV Freight',
      image: '/images/vehicles/eicher-hero.jpg',
      desc: 'Cab-over drivetrain assemblies, air brake components, filtration kits, steering, and cooling systems.',
    },
    {
      title: 'Heavy Trucks & Lorries',
      subtitle: '6-Wheeler · 10-Wheeler · Tipper · Multi-Axle',
      slug: 'heavy-lorry',
      tag: 'HCV Haulage',
      image: '/images/vehicles/lorry-hero.jpg',
      desc: 'Tandem bogie suspension, heavy torque clutches, 24V electrical assemblies, and brake drums.',
    },
    {
      title: 'Other Compatible Vehicles',
      subtitle: 'Cross-Compatible LCV, MDV & HCV Spares',
      slug: 'commercial',
      tag: 'Universal',
      image: '/images/vehicles/eicher-hero.jpg',
      desc: 'OEM-reference components serving workshops, dealers, and mixed commercial fleets.',
    },
  ];

  const benefits = [
    {
      icon: ShieldCheck,
      title: 'Right Part, First Time',
      desc: 'We double-check OEM numbers, chassis variants, and old-sample fitment before your order leaves our counter.',
    },
    {
      icon: Building2,
      title: 'Fair Trade & Fleet Pricing',
      desc: 'Clear pricing tiers for walk-in drivers, regular garages, spare-parts retailers, and bulk fleet purchases.',
    },
    {
      icon: PackageCheck,
      title: 'Straightforward Bulk Quotes',
      desc: 'Send us your parts list or submit an RFQ online — we reply promptly with live stock and trade rates.',
    },
    {
      icon: Clock,
      title: 'Talk Directly To Our Desk',
      desc: 'No call centres or automated loops. Speak straight with our shop team on phone or WhatsApp for quick help.',
    },
  ];

  return (
    <div className="bg-[#060B16]">
      {/* 1. Full-Screen Interactive 3D Hero */}
      <Hero3DShowcase />

      {/* 2. Vehicle Compatibility Finder */}
      <section className="relative z-20 mx-auto max-w-[1360px] px-4 sm:px-6 md:-mt-8 lg:px-10">
        <VehicleFinder />
      </section>

      {/* Assembly Explorer Entry Strip */}
      <section className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-xl border border-[#D8B153]/25 bg-[linear-gradient(110deg,#11203D_0%,#0B1426_65%,#091020_100%)] p-6 shadow-[0_18px_40px_-20px_rgba(2,6,18,0.85),inset_0_1px_0_rgba(243,220,150,0.12)] sm:flex-row sm:items-center sm:p-7">
          <div>
            <span className="text-[12px] font-semibold text-[#ECCA6E]">
              Technical Assembly Explorer
            </span>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">
              Inspect Engine, Brake, Clutch, Hub, Suspension &amp; Steering Systems
            </h3>
            <p className="mt-1 text-xs text-[#96A5BD]">
              Tap numbered assembly callouts to identify sub-components, part numbers, and live availability.
            </p>
          </div>
          <Link to="/explorer" className="btn-primary shrink-0 px-5 py-2.5">
            Open Explorer
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Active Admin Banners (only when configured) */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-10">
          <div className="grid gap-4 md:grid-cols-2">
            {banners.slice(0, 2).map((b) => (
              <div
                key={b._id}
                className="relative overflow-hidden rounded-2xl border border-[#D8B153]/30 bg-gradient-to-br from-[#142342] via-[#0B1426] to-[#0B1426] p-6"
              >
                {b.badge && (
                  <span className="mb-2 inline-block rounded-full bg-[#D8B153]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#ECCA6E]">
                    {b.badge}
                  </span>
                )}
                <h3 className="font-display text-3xl font-bold uppercase text-white">{b.title}</h3>
                {b.subtitle && <p className="mt-1.5 text-sm text-[#96A5BD]">{b.subtitle}</p>}
                {b.ctaLink && b.ctaLabel && (
                  <Link to={b.ctaLink} className="btn-primary mt-4 py-2 text-xs">
                    {b.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Vehicle Categories */}
      <section className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow="Commercial Platforms"
          title="Vehicle Categories"
          subtitle="Dedicated spare-parts coverage across light goods pickups, medium-duty freight trucks, and heavy multi-axle lorries."
          action={
            <Link to="/catalog" className="btn-secondary">
              View All Parts <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {vehicleShowcaseCards.map((v, i) => (
            <Link
              key={v.slug}
              to={`/catalog?vehicle=${v.slug}`}
              className="card-surface card-surface-hover group flex flex-col justify-between overflow-hidden rounded-2xl"
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] bg-[#060B16]">
                  <img
                    src={v.image}
                    alt={v.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1426] via-transparent to-transparent" />
                  <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-[#060B16]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#CCD5E3] backdrop-blur-sm">
                    0{i + 1} · {v.tag}
                  </span>
                </div>
                <div className="p-5 pb-0">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-white group-hover:text-[#ECCA6E]">
                    {v.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#ECCA6E]/90">{v.subtitle}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#96A5BD]">{v.desc}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-1.5 px-5 pb-5 text-xs font-semibold uppercase tracking-wider text-white group-hover:text-[#ECCA6E]">
                Explore Spares <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Component Categories */}
      <section className="border-y border-white/[0.06] bg-[#0A1224]">
        <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Spare Part Systems"
            title="Shop By Component"
            subtitle="From engine overhaul assemblies to air brake drums, filtration kits, and electrical components."
          />

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon || 'Cog'] || Cog;
              return (
                <Link
                  key={cat._id}
                  to={`/catalog?category=${cat.slug}`}
                  className="card-surface card-surface-hover group flex flex-col items-start rounded-xl p-4"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#CCD5E3] transition-colors group-hover:border-[#D8B153]/40 group-hover:bg-[#D8B153]/15 group-hover:text-[#D8B153]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-[#D8B153]">
                    {cat.name}
                  </h3>
                  <span className="mt-1 font-mono text-[10px] text-[#6C7D99]">
                    {cat.productCount || 0} item{cat.productCount === 1 ? '' : 's'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Featured Spare Parts */}
      <section className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow="Curated Selection"
          title="Featured Spare Parts"
          subtitle="Live catalog items pulled directly from our database. Pricing and availability reflect current administrator configuration."
          action={
            <Link to="/catalog" className="btn-secondary">
              Browse Full Catalog <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Catalog Ready for Inventory"
            description="No featured spare parts have been published yet. Sign in to the Admin Dashboard to add products, prices, and stock quantities."
            action={
              <Link to="/admin" className="btn-primary">
                Open Admin Dashboard
              </Link>
            }
          />
        )}
      </section>

      {/* 6. Best-Selling Products */}
      {bestSellers.length > 0 && (
        <section className="border-t border-white/[0.06] bg-[#0A1224]">
          <div className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-10">
            <SectionHeading
              eyebrow="High Demand"
              title="Popular Workshop Parts"
              subtitle="Frequently requested assemblies for routine maintenance and fleet overhauls."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Wholesale Benefits & Tier Explainer */}
      <section className="carbon-backdrop border-y border-white/[0.08] py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="mb-2 inline-block text-[12px] font-semibold text-[#ECCA6E]">
                For Workshops &amp; Trade Buyers
              </span>
              <h2 className="font-display text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-[#F7F5EF] sm:text-4xl">
                Run a workshop, parts shop, or fleet?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#96A5BD] sm:text-base">
                We work closely with local mechanics, transport owners, and spare-parts counters every day.
                {settings.wholesaleNote ? ` ${settings.wholesaleNote}` : ' Tell us what vehicles you service and we will help set up dependable, fairly priced supply.'}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                  { tier: 'Tier 01', range: '1–5 Units', label: 'Retail Rate', note: 'Standard single-unit supply' },
                  { tier: 'Tier 02', range: '6–20 Units', label: 'Wholesale Rate', note: 'Approved buyer pricing' },
                  { tier: 'Tier 03', range: '21+ Units', label: 'Bulk Quotation', note: 'Custom negotiated RFQ' },
                ].map((t) => (
                  <div key={t.tier} className="glass-panel rounded-xl p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D8B153]">
                      {t.tier}
                    </div>
                    <div className="mt-1 font-display text-2xl font-bold text-white">{t.range}</div>
                    <div className="text-xs font-semibold text-[#CCD5E3]">{t.label}</div>
                    <div className="mt-1 text-[11px] text-[#6C7D99]">{t.note}</div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/wholesale" className="btn-primary px-6 py-3">
                  Apply for Wholesale Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/contact" className="btn-secondary px-6 py-3">
                  Request Bulk Quote
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {benefits.map((b) => (
                <div key={b.title} className="card-surface rounded-2xl p-5">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8B153]/15 text-[#D8B153]">
                    <b.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#96A5BD]">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials (shown only when admin configures real testimonials) */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Trusted Partners"
            title="Customer Testimonials"
            subtitle="Feedback from workshops, spare-parts dealers, and commercial vehicle operators."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t._id} className="card-surface rounded-2xl p-6">
                <div className="mb-3 flex gap-1 text-[#D8B153]">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#CCD5E3]">“{t.quote}”</p>
                <div className="mt-5 border-t border-white/10 pt-3">
                  <div className="text-sm font-semibold text-white">{t.authorName}</div>
                  {t.roleOrCompany && (
                    <div className="text-xs text-[#6C7D99]">{t.roleOrCompany}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 9. Brands & Vehicle Compatibility Strip */}
      <section className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6C7D99]">
            Supported Commercial Vehicle Lines
          </span>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-12">
            {(vehicles.length > 0
              ? vehicles.map((v) => v.brand)
              : ['Mahindra Bolero', 'Eicher Commercial', 'Heavy Duty Lorries', 'Commercial Fleet']
            )
              .filter((v, i, arr) => arr.indexOf(v) === i)
              .map((brand) => (
                <span
                  key={brand}
                  className="font-display text-xl font-semibold tracking-tight text-[#6C7D99] transition-colors hover:text-white sm:text-2xl"
                >
                  {brand}
                </span>
              ))}
          </div>
        </div>
      </section>

      {/* 10. Direct Proprietor Desk & Shop Contact CTA */}
      <section className="mx-auto max-w-[1360px] px-4 pb-20 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#D8B153]/35 bg-[radial-gradient(ellipse_at_85%_15%,rgba(216,177,83,0.14),transparent_52%),linear-gradient(135deg,#132342_0%,#0C162B_52%,#060B16_100%)] p-7 shadow-[0_26px_64px_-22px_rgba(2,6,18,0.85),inset_0_1px_0_rgba(243,220,150,0.18)] sm:p-10 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Warm Human Message */}
            <div className="lg:col-span-7">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ECCA6E]">
                Need Help Finding a Part?
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold leading-[1.14] tracking-[-0.03em] text-[#F7F5EF] sm:text-4xl">
                Just call or message us — we will check the shelf for you.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#CCD5E3]">
                Not sure about the exact part number? Share a quick photo of your old part, vehicle model, or OEM code for Mahindra Bolero, Eicher, or heavy lorries. We will confirm fitment, price, and stock personally.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Message on WhatsApp
                  </a>
                )}
                <Link to="/contact" className="btn-primary px-5 py-2.5">
                  Send Enquiry
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Direct Proprietor Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#D8B153]/30 bg-[#060B16]/82 p-5 shadow-[inset_0_1px_0_rgba(243,220,150,0.1)] backdrop-blur-md sm:p-6">
                <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D8B153]/40 bg-[#D8B153]/15 text-[#ECCA6E]">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#96A5BD]">
                      Direct Shop Desk
                    </div>
                    <div className="font-display text-lg font-bold text-[#F7F5EF]">
                      {settings.ownerName || 'B. Manoj'}
                    </div>
                    <div className="text-xs text-[#ECCA6E]">
                      Proprietor · {settings.businessName || 'Royal Manoj Agencies'}
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 text-sm">
                  {settings.phone && (
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-[#F7F5EF] transition-colors hover:border-[#D8B153]/40 hover:bg-[#D8B153]/[0.07]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <PhoneCall className="h-4 w-4 text-[#ECCA6E]" />
                        <span className="font-medium tabular-nums">{settings.phone}</span>
                      </span>
                      <span className="text-[11px] text-[#96A5BD]">Call</span>
                    </a>
                  )}
                  {settings.email && (
                    <a
                      href={`mailto:${settings.email}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-[#F7F5EF] transition-colors hover:border-[#D8B153]/40 hover:bg-[#D8B153]/[0.07]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2.5">
                        <Mail className="h-4 w-4 shrink-0 text-[#ECCA6E]" />
                        <span className="truncate text-[13px]">{settings.email}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-[#96A5BD]">Email</span>
                    </a>
                  )}
                  {mapsUrl ? (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-[#F7F5EF] transition-colors hover:border-[#D8B153]/40 hover:bg-[#D8B153]/[0.07]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 text-[#ECCA6E]" />
                        <span className="text-[13px]">Visit Shop Location</span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#96A5BD]" />
                    </a>
                  ) : (
                    <Link
                      to="/contact#location"
                      className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-[#F7F5EF] transition-colors hover:border-[#D8B153]/40 hover:bg-[#D8B153]/[0.07]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 text-[#ECCA6E]" />
                        <span className="text-[13px]">View Shop Location</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#96A5BD]" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
