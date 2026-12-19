import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle, User, ExternalLink, Users, Globe } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useLanguage } from '../../context/LanguageContext';
import { LANGUAGE_OPTIONS } from '../../i18n/translations';
import { buildWhatsAppUrl, buildGoogleMapsUrl } from '../../lib/format';
import { BrandLogo } from '../ui/BrandLogo';

export function Footer() {
  const { settings } = useSiteConfig();
  const { lang, setLang, t } = useLanguage();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello Royal Manoj Agencies, I would like information about commercial vehicle spare parts.'
  );
  const communityHref =
    settings.whatsappCommunityUrl?.trim() ||
    buildWhatsAppUrl(
      settings.whatsappNumber,
      `Hello ${settings.ownerName || 'B. Manoj'}, please add me to the ${settings.businessName || 'Royal Manoj Agencies'} WhatsApp Community group.`
    );
  const mapsUrl = buildGoogleMapsUrl(settings);
  const fullAddress = [settings.address, settings.city, settings.state, settings.postalCode, settings.country]
    .filter(Boolean)
    .join(', ');
  const locationDisplay = settings.locationLabel || settings.businessName || 'Royal Manoj Agencies';

  return (
    <footer className="border-t border-[#F49B5A]/20 bg-[#040812] text-[#96A5BD]">
      <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="mb-4">
              <BrandLogo size="lg" showTagline />
            </div>
            <p className="text-sm leading-relaxed text-[#96A5BD]">{settings.tagline}</p>
            <p className="mt-3 text-xs text-[#6C7D99]">{settings.footerNote}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">
              {t('footer.platform')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-[#F49B5A]">{t('nav.showroom')}</Link></li>
              <li><Link to="/catalog" className="hover:text-[#F49B5A]">{t('nav.parts')}</Link></li>
              <li><Link to="/wholesale" className="hover:text-[#F49B5A]">{t('nav.wholesale')}</Link></li>
              <li><Link to="/track" className="hover:text-[#F49B5A]">{t('footer.trackOrder')}</Link></li>
              <li><Link to="/#customer-stories" className="hover:text-[#F49B5A]">{t('footer.stories')}</Link></li>
              <li><Link to="/about" className="hover:text-[#F49B5A]">{t('nav.about')}</Link></li>
              <li><Link to="/contact" className="hover:text-[#F49B5A]">{t('footer.contactFeedback')}</Link></li>
            </ul>
          </div>

          {/* Vehicles */}
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">
              {t('footer.vehicles')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/catalog?vehicle=bolero" className="hover:text-[#F49B5A]">{t('home.vcat.bolero.title')}</Link></li>
              <li><Link to="/catalog?vehicle=eicher" className="hover:text-[#F49B5A]">{t('home.vcat.eicher.title')}</Link></li>
              <li><Link to="/catalog?vehicle=heavy-lorry" className="hover:text-[#F49B5A]">{t('home.vcat.lorry.title')}</Link></li>
              <li><Link to="/catalog?vehicle=commercial" className="hover:text-[#F49B5A]">{t('home.vcat.commercial.title')}</Link></li>
            </ul>
          </div>

          {/* Contact & Shop Location */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white">
              {t('footer.contact')}
            </h4>
            <ul className="space-y-3 text-sm">
              {settings.ownerName && (
                <li className="flex items-start gap-2.5">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#F8B17C]" />
                  <span className="text-[#F7F5EF]">
                    {t('footer.proprietor')}: <strong className="font-semibold">{settings.ownerName}</strong>
                  </span>
                </li>
              )}
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F8B17C]" />
                {settings.phone ? (
                  <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="hover:text-white tabular-nums">
                    {settings.phone}
                  </a>
                ) : (
                  <span className="text-[#6C7D99]">Phone not configured yet</span>
                )}
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F8B17C]" />
                {settings.email ? (
                  <a href={`mailto:${settings.email}`} className="hover:text-white break-all">
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-[#6C7D99]">Email not configured yet</span>
                )}
              </li>
              <li className="flex items-start gap-2.5">
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open shop location in Google Maps"
                    className="group flex items-start gap-2.5 text-[#CCD5E3] transition-colors hover:text-white"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F8B17C] transition-transform group-hover:scale-110" />
                    <span className="flex flex-col">
                      <span className="inline-flex items-center gap-1 font-medium text-white group-hover:text-[#F8B17C]">
                        {locationDisplay}
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </span>
                      {fullAddress && <span className="text-xs text-[#96A5BD]">{fullAddress}</span>}
                    </span>
                  </a>
                ) : (
                  <>
                    <Link to="/contact#location" title="Shop location" className="mt-0.5 shrink-0 text-[#F8B17C] hover:text-white">
                      <MapPin className="h-4 w-4" />
                    </Link>
                    <span className="flex flex-col">
                      <span className="font-medium text-[#CCD5E3]">{locationDisplay}</span>
                      <span className="text-xs text-[#6C7D99]">
                        {fullAddress || 'Add shop coordinates in Admin Settings'}
                      </span>
                    </span>
                  </>
                )}
              </li>
              {settings.workingHours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F8B17C]" />
                  <span>{settings.workingHours}</span>
                </li>
              )}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/20"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t('footer.chatWhatsapp')}
                </a>
              )}
              {communityHref && (
                <a
                  href={communityHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#F49B5A]/30 bg-[#F49B5A]/10 px-3.5 py-2 text-xs font-semibold text-[#FCD0AD] transition-colors hover:bg-[#F49B5A]/20"
                >
                  <Users className="h-4 w-4" />
                  {t('footer.joinCommunity')}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar with quick Language switcher */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#6C7D99] md:flex-row">
          <span>© {new Date().getFullYear()} {settings.businessName}. {t('footer.bottomRight')}</span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Globe className="h-3.5 w-3.5 text-[#F8B17C]" />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code, false)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold touch-manipulation transition-colors ${
                  lang === opt.code
                    ? 'border-[#F49B5A] bg-[#F49B5A] text-[#060B16]'
                    : 'border-white/10 text-[#96A5BD] hover:border-[#F49B5A]/45 hover:text-white'
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
