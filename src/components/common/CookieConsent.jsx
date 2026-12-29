import React, { useEffect, useState } from 'react';
import { ShieldCheck, Map as MapIcon, X, Check, SlidersHorizontal } from 'lucide-react';
import { useCookieConsent } from '@/context/CookieConsentContext';
import LegalModal from '@/components/ui/LegalModal';

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
        checked
          ? 'bg-[#10b981] border-[#10b981]'
          : 'bg-white/10 border-white/20'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function CookieConsent() {
  const {
    bannerVisible,
    preferencesOpen,
    mapsConsent,
    acceptAll,
    rejectAll,
    savePreferences,
    openPreferences,
    closePreferences,
  } = useCookieConsent();

  const [draftMaps, setDraftMaps] = useState(mapsConsent);
  const [legalOpen, setLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState('cookie');

  useEffect(() => {
    if (preferencesOpen) setDraftMaps(mapsConsent);
  }, [preferencesOpen, mapsConsent]);

  useEffect(() => {
    if (!legalOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setLegalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [legalOpen]);

  const openLegal = (tab) => {
    setLegalTab(tab);
    setLegalOpen(true);
  };

  return (
    <>
      {bannerVisible && !preferencesOpen && !legalOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          className="fixed inset-x-0 bottom-0 z-[80] p-3 sm:p-5 pointer-events-none"
        >
          <div className="pointer-events-auto mx-auto max-w-4xl rounded-2xl border border-white/15 bg-[#0b0d12]/95 text-white shadow-[0_20px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl p-5 sm:p-6 font-sans">
            <div className="flex items-start gap-3">
              <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10b981]/15 border border-[#10b981]/30 text-[#10b981]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="cookie-banner-title" className="text-base sm:text-lg font-bold tracking-tight">
                  Privacy e cookie
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-white/70">
                  Sentinel usa solo memorizzazione tecnica necessaria al funzionamento (lingua, tema, sessione, cache eventi, bozze).{' '}
                  <strong className="font-semibold text-white/90">Solo con il tuo consenso</strong> carichiamo la mappa interattiva Mapbox,
                  che comporta una richiesta ai server di Mapbox (fornitore con sede negli USA) con IP e dati di navigazione del browser.
                  Non usiamo analytics, profilazione o marketing di terze parti.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => openLegal('privacy')}
                    className="text-[#10b981] hover:text-emerald-300 underline underline-offset-2"
                  >
                    Privacy Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => openLegal('cookie')}
                    className="text-[#10b981] hover:text-emerald-300 underline underline-offset-2"
                  >
                    Cookie Policy
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col-reverse sm:flex-row sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => openPreferences()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-white/80 hover:bg-white/10 hover:text-white transition-colors sm:mr-auto"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Preferenze
              </button>
              <button
                type="button"
                onClick={rejectAll}
                className="rounded-xl border border-white/25 bg-transparent px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors"
              >
                Rifiuta
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="rounded-xl bg-[#10b981] hover:bg-[#059669] px-4 py-2.5 text-xs font-bold text-black transition-colors"
              >
                Accetta tutti
              </button>
            </div>
          </div>
        </div>
      )}

      {preferencesOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 font-sans"
          onClick={closePreferences}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-preferences-title"
            className="relative w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0b0d12] text-white shadow-2xl p-6 sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closePreferences}
              aria-label="Chiudi preferenze cookie"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h2 id="cookie-preferences-title" className="pr-10 text-2xl font-extrabold tracking-tight">
              Preferenze cookie
            </h2>
            <p className="mt-2 text-sm text-white/60 leading-relaxed">
              Scegli tu quali funzioni attivare. Puoi modificare o revocare il consenso in qualsiasi momento da questa finestra
              (nel footer o nel Profilo c’è il link “Preferenze cookie”).
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-white/70">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold">Necessari</h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#10b981]">Sempre attivi</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-white/55">
                    Memorizzazione tecnica del browser: consenso cookie, lingua, tema, sessione di accesso, cache degli eventi,
                    filtri e bozze offline. Senza questi il servizio non funziona correttamente.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10b981]/10 text-[#10b981]">
                  <MapIcon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold">Mappe di terze parti (Mapbox)</h3>
                    <Toggle
                      checked={draftMaps}
                      onChange={setDraftMaps}
                      label="Consenti mappe Mapbox"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-white/55">
                    Consente di caricare le mappe interattive fornite da Mapbox. Se attivo, il browser contatta i server di Mapbox
                    (USA) inviando IP, user agent e dati tecnici di visualizzazione. Se disattivo, le mappe restano sostituite da un
                    riquadro locale e nessuna richiesta viene inviata a Mapbox.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
                <h3 className="text-xs font-bold text-white/70">Statistiche e marketing</h3>
                <p className="mt-1 text-xs leading-relaxed text-white/45">
                  Non utilizzati. Sentinel non installa strumenti di analytics, pixel pubblicitari o profilazione.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
              <button
                type="button"
                onClick={() => openLegal('privacy')}
                className="text-[#10b981] hover:text-emerald-300 underline underline-offset-2"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => openLegal('cookie')}
                className="text-[#10b981] hover:text-emerald-300 underline underline-offset-2"
              >
                Cookie Policy
              </button>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={rejectAll}
                className="flex-1 rounded-xl border border-white/25 px-4 py-3 text-xs font-bold text-white hover:bg-white/10 transition-colors"
              >
                Rifiuta tutto
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="flex-1 rounded-xl border border-[#10b981]/40 bg-[#10b981]/10 px-4 py-3 text-xs font-bold text-[#10b981] hover:bg-[#10b981]/20 transition-colors"
              >
                Accetta tutti
              </button>
              <button
                type="button"
                onClick={() => savePreferences({ maps: draftMaps })}
                className="flex-1 rounded-xl bg-[#10b981] hover:bg-[#059669] px-4 py-3 text-xs font-bold text-black transition-colors"
              >
                Salva preferenze
              </button>
            </div>
          </div>
        </div>
      )}

      <LegalModal
        isOpen={legalOpen}
        onClose={() => setLegalOpen(false)}
        initialTab={legalTab}
      />
    </>
  );
}
