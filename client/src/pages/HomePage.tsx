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
  Truck,
  ShieldCheck,
  Building2,
  PackageCheck,
  Clock,
  MessageCircle,
  Star,
  PhoneCall,
} from 'lucide-react';
import { Hero3DShowcase } from '../components/three/Hero3DShowcase';
import { VehicleFinder } from '../components/product/VehicleFinder';
import { ProductCard } from '../components/product/ProductCard';
import { SectionHeading, ProductCardSkeleton, EmptyState } from '../components/ui/Primitives';
import { useSiteConfig } from '../context/SiteConfigContext';
import { apiRequest } from '../lib/api';
import { buildWhatsAppUrl } from '../lib/format';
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
    'Hello, I need wholesale pricing and availability for commercial vehicle spare parts.'
  );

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
      title: 'OEM Reference Accuracy',
      desc: 'Every catalog record tracks part numbers, OEM references, and verified vehicle model compatibility.',
    },
    {
      icon: Building2,
      title: 'Tiered Wholesale Pricing',
      desc: 'Admin-configured quantity pricing for retail buyers, approved workshops, retailers, and bulk fleet orders.',
    },
    {
      icon: PackageCheck,
      title: 'Bulk Quotation Workflow',
      desc: 'Submit multi-item RFQs in minutes and track quotation status directly through your wholesale portal.',
    },
    {
      icon: Clock,
      title: 'Direct Workshop Support',
      desc: 'Fast enquiry response with pre-filled WhatsApp part details and live order reference tracking.',
    },
  ];

  return (
    <div className="bg-[#0D0E11]">
      {/* 1. Full-Screen Interactive 3D Hero */}
      <Hero3DShowcase />

      {/* 2. Vehicle Compatibility Finder */}
      <section className="relative z-20 mx-auto max-w-[1360px] px-4 sm:px-6 md:-mt-8 lg:px-10">
        <VehicleFinder />
      </section>

      {/* Assembly Explorer Entry Strip */}
      <section className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-xl border border-white/10 bg-[#14161B] p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <span className="text-[12px] font-semibold text-[#E86D3F]">
              Technical Assembly Explorer
            </span>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">
              Inspect Engine, Brake, Clutch, Hub, Suspension &amp; Steering Systems
            </h3>
            <p className="mt-1 text-xs text-[#9DA3AE]">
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
                className="relative overflow-hidden rounded-2xl border border-[#D95A2B]/30 bg-gradient-to-br from-[#131C2B] via-[#12141A] to-[#121419] p-6"
              >
                {b.badge && (
                  <span className="mb-2 inline-block rounded-full bg-[#D95A2B]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#E86D3F]">
                    {b.badge}
                  </span>
                )}
                <h3 className="font-display text-3xl font-bold uppercase text-white">{b.title}</h3>
                {b.subtitle && <p className="mt-1.5 text-sm text-[#9DA3AE]">{b.subtitle}</p>}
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
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] bg-[#0D0E11]">
                  <img
                    src={v.image}
                    alt={v.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10151F] via-transparent to-transparent" />
                  <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-[#0D0E11]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#D1D5DC] backdrop-blur-sm">
                    0{i + 1} · {v.tag}
                  </span>
                </div>
                <div className="p-5 pb-0">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-white group-hover:text-[#E86D3F]">
                    {v.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#E86D3F]/90">{v.subtitle}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#9DA3AE]">{v.desc}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-1.5 px-5 pb-5 text-xs font-semibold uppercase tracking-wider text-white group-hover:text-[#E86D3F]">
                Explore Spares <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Component Categories */}
      <section className="border-y border-white/[0.06] bg-[#0E1015]">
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
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#D1D5DC] transition-colors group-hover:border-[#D95A2B]/40 group-hover:bg-[#D95A2B]/15 group-hover:text-[#D95A2B]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-[#D95A2B]">
                    {cat.name}
                  </h3>
                  <span className="mt-1 font-mono text-[10px] text-[#6E7685]">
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
        <section className="border-t border-white/[0.06] bg-[#0E1015]">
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
              <span className="mb-2 inline-block text-[12px] font-semibold text-[#D95A2B]">
                B2B Supply Program
              </span>
              <h2 className="font-display text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-4xl">
                Built for workshops, retailers, and fleet operators
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#9DA3AE] sm:text-base">
                {settings.wholesaleNote}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                  { tier: 'Tier 01', range: '1–5 Units', label: 'Retail Rate', note: 'Standard single-unit supply' },
                  { tier: 'Tier 02', range: '6–20 Units', label: 'Wholesale Rate', note: 'Approved buyer pricing' },
                  { tier: 'Tier 03', range: '21+ Units', label: 'Bulk Quotation', note: 'Custom negotiated RFQ' },
                ].map((t) => (
                  <div key={t.tier} className="glass-panel rounded-xl p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D95A2B]">
                      {t.tier}
                    </div>
                    <div className="mt-1 font-display text-2xl font-bold text-white">{t.range}</div>
                    <div className="text-xs font-semibold text-[#D1D5DC]">{t.label}</div>
                    <div className="mt-1 text-[11px] text-[#6E7685]">{t.note}</div>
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
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#D95A2B]/15 text-[#D95A2B]">
                    <b.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9DA3AE]">{b.desc}</p>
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
                <div className="mb-3 flex gap-1 text-[#D95A2B]">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#D1D5DC]">“{t.quote}”</p>
                <div className="mt-5 border-t border-white/10 pt-3">
                  <div className="text-sm font-semibold text-white">{t.authorName}</div>
                  {t.roleOrCompany && (
                    <div className="text-xs text-[#6E7685]">{t.roleOrCompany}</div>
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
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E7685]">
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
                  className="font-display text-xl font-semibold tracking-tight text-[#6E7685] transition-colors hover:text-white sm:text-2xl"
                >
                  {brand}
                </span>
              ))}
          </div>
        </div>
      </section>

      {/* 10. WhatsApp & Direct Contact CTA */}
      <section className="mx-auto max-w-[1360px] px-4 pb-20 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#D95A2B]/30 bg-gradient-to-br from-[#131C2B] via-[#111319] to-[#0E1015] p-8 sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D95A2B]">
                Need Part Fitment Help?
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-white sm:text-4xl">
                Send your part number or vehicle model
              </h2>
              <p className="mt-3 text-sm text-[#D1D5DC]">
                Share your Bolero, Eicher, or heavy lorry OEM code for current pricing, stock verification, and wholesale dispatch options.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              )}
              {settings.phone && (
                <a href={`tel:${settings.phone}`} className="btn-secondary px-6 py-3">
                  <PhoneCall className="h-4 w-4 text-[#D95A2B]" />
                  {settings.phone}
                </a>
              )}
              <Link to="/contact" className="btn-primary px-6 py-3">
                Contact &amp; Enquiry Form
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
