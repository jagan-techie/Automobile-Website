import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { buildWhatsAppUrl } from '../../lib/format';

export function StickyWhatsApp() {
  const { settings } = useSiteConfig();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello, I would like to enquire about commercial vehicle spare parts.'
  );

  if (waUrl) {
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Enquiry"
        className="fixed right-4 z-40 flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-2xl shadow-emerald-950/60 touch-manipulation transition-transform hover:scale-105 hover:bg-emerald-500 sm:bottom-5 sm:right-5"
        style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    );
  }

  return (
    <Link
      to="/contact"
      aria-label="Enquire Now"
      className="fixed right-4 z-40 flex items-center gap-2 rounded-full border border-[#3B82F6]/40 bg-[#151B27]/95 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-2xl touch-manipulation transition-transform hover:scale-105 hover:border-[#3B82F6] sm:bottom-5 sm:right-5"
      style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
    >
      <MessageCircle className="h-4 w-4 text-[#3B82F6]" />
      <span className="hidden sm:inline">Quick Enquiry</span>
    </Link>
  );
}
