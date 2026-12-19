import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useLanguage } from '../../context/LanguageContext';
import { buildWhatsAppUrl } from '../../lib/format';

export function StickyWhatsApp() {
  const { settings } = useSiteConfig();
  const { t } = useLanguage();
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
        aria-label={t('sticky.whatsapp')}
        className="fixed right-4 z-40 flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-600 px-3 text-sm font-semibold text-white shadow-2xl shadow-emerald-950/60 touch-manipulation transition-transform hover:scale-105 hover:bg-emerald-500 sm:right-5 sm:px-3.5"
        style={{ bottom: 'max(5.5rem, calc(env(safe-area-inset-bottom) + 4.35rem))' }}
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">{t('sticky.whatsapp')}</span>
      </a>
    );
  }

  return (
    <Link
      to="/contact"
      aria-label={t('sticky.enquiry')}
      className="fixed right-4 z-40 flex h-11 items-center gap-2 rounded-full border border-[#F49B5A]/40 bg-[#14223E]/95 px-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-2xl touch-manipulation transition-transform hover:scale-105 hover:border-[#F49B5A] sm:right-5"
      style={{ bottom: 'max(5.5rem, calc(env(safe-area-inset-bottom) + 4.35rem))' }}
    >
      <MessageCircle className="h-4 w-4 text-[#F49B5A]" />
      <span className="hidden sm:inline">{t('sticky.enquiry')}</span>
    </Link>
  );
}
