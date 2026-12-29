import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Mail, ArrowRight, CheckCircle2, MapPin, Share2, Copy, Sparkles, Loader2 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { apiFetch } from '@/lib/sentinelApi';
import { toast } from 'sonner';
import { useLanguageTheme } from '@/context/LanguageThemeContext';

const OTHER_CITY = 'Altra città...';
const CITY_OPTIONS = ['Milano', 'Roma', 'Verona', OTHER_CITY];

export default function WaitlistModal({ isOpen, onClose }) {
  const { lang } = useLanguageTheme();
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Milano');
  const [customCity, setCustomCity] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [registeredCity, setRegisteredCity] = useState('');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedCityName = city === OTHER_CITY ? (customCity.trim() || 'la tua città') : city;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Inserisci un indirizzo email valido.');
      return;
    }
    if (city === OTHER_CITY && !customCity.trim()) {
      toast.error('Scrivi il nome della tua città.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          city: selectedCityName,
          source: 'Sentinel Waitlist',
        }),
      });

      if (!response.ok) {
        let detail = `Errore HTTP ${response.status}`;
        try {
          const data = await response.json();
          if (data?.detail) detail = data.detail;
        } catch {
          // Keep the generic HTTP error.
        }
        throw new Error(detail);
      }

      trackEvent('waitlist_submit_city', { city: selectedCityName });
      setRegisteredCity(selectedCityName);
      setShareUrl(`${window.location.origin}/?citta=${encodeURIComponent(selectedCityName)}`);
      setSubmitted(true);
      toast.success('Richiesta registrata. Ti aggiorneremo via email.');
    } catch (error) {
      console.error('Iscrizione waitlist non riuscita:', error);
      toast.error(`Iscrizione non riuscita: ${error.message || 'riprova tra qualche secondo.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copiato negli appunti.');
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error('Copia non disponibile su questo browser.');
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `Sto seguendo Sentinel per ${registeredCity}. Se vuoi informazioni sulla piattaforma: ${shareUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center pt-20 pb-6 px-4 bg-black/80 backdrop-blur-2xl animate-in fade-in duration-300 font-sans"
      style={{ fontFamily: "'Funnel Display', sans-serif" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[82vh] my-auto overflow-y-auto bg-white dark:bg-[#0c0e14] border border-slate-200 dark:border-white/15 rounded-[2.2rem] p-6 sm:p-8 shadow-2xl text-slate-900 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#10b981]/15 blur-[120px] pointer-events-none" />

        <button
          onClick={onClose}
          type="button"
          aria-label="Chiudi finestra"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 sm:w-10 sm:h-10 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-900 dark:text-white rounded-full flex items-center justify-center border border-slate-300 dark:border-white/20 shadow-md transition-all active:scale-90 z-30"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10b981]/15 border border-[#10b981]/30 text-[11px] font-bold text-[#10b981] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'en' ? 'City updates' : 'Aggiornamenti dalla tua città'}
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2 leading-tight pr-8">
              {lang === 'en' ? 'Where should we keep you posted?' : 'In quale città vuoi ricevere aggiornamenti?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-white/70 font-normal mb-6 leading-relaxed">
              Lasciaci la tua email: ti scriveremo quando Sentinel sarà disponibile o aggiornata nella zona che ti interessa.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-white/70 block">
                  {lang === 'en' ? 'Select your city:' : 'Seleziona la tua città:'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CITY_OPTIONS.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setCity(name)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2 transition-all ${
                        city === name
                          ? 'bg-[#10b981]/15 border-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                          : 'bg-slate-100 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/[0.06] text-slate-900 dark:text-white'
                      }`}
                    >
                      <MapPin className={`w-3.5 h-3.5 shrink-0 ${city === name ? 'text-[#10b981]' : 'opacity-40'}`} />
                      <span className="font-bold text-xs">{name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {city === OTHER_CITY && (
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#10b981] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-[#050505] border border-[#10b981]/50 rounded-xl pl-11 pr-4 py-3 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#10b981]"
                    placeholder="Scrivi il nome della tua città (es. Firenze, Bologna...)"
                    maxLength={80}
                    required
                  />
                </div>
              )}

              <div>
                <label htmlFor="waitlist-email" className="text-xs font-bold text-slate-700 dark:text-white/70 block mb-1">
                  {lang === 'en' ? 'Your email address:' : 'La tua email:'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    id="waitlist-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-[#050505] border border-slate-300 dark:border-white/10 rounded-xl pl-11 pr-4 py-3 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#10b981]"
                    placeholder="nome@email.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-white/50 leading-relaxed flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#10b981]" />
                Useremo l'email solo per aggiornamenti sulla lista d'attesa. Puoi chiedere la cancellazione in qualsiasi momento.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#10b981] hover:bg-[#059669] disabled:opacity-60 text-black font-bold py-3.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(16,185,129,0.3)] mt-2"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Invio in corso...</>
                ) : (
                  <><span>{lang === 'en' ? `Sign up for ${selectedCityName}` : `Richiedi aggiornamenti per ${selectedCityName}`}</span><ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-[#10b981]/20 rounded-full flex items-center justify-center text-[#10b981] mx-auto mb-4 border border-[#10b981]/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
              Richiesta registrata
            </h3>
            <p className="text-xs text-slate-600 dark:text-white/70 mb-6 max-w-sm mx-auto">
              Ti scriveremo a <strong className="text-[#10b981]">{email}</strong> per gli aggiornamenti su <strong className="text-[#10b981]">{registeredCity}</strong>.
            </p>

            <div className="bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl p-4 mb-6 text-left">
              <div className="text-[11px] font-bold text-slate-700 dark:text-white/80 mb-2">
                Condividi la pagina:
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Link da condividere"
                  className="flex-1 bg-white dark:bg-[#050505] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-[10px] text-slate-600 dark:text-white/70 font-mono truncate"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-900 dark:text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Copiato!' : 'Copia'}
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="flex-1 bg-[#25D366] hover:bg-[#1ebd59] text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-md"
              >
                <Share2 className="w-4 h-4" />
                Condividi su WhatsApp
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-900 dark:text-white font-bold rounded-xl text-xs transition"
              >
                Chiudi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
