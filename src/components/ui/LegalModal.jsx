import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, FileText, Lock, Building, Scale, Cookie } from 'lucide-react';

const LAST_UPDATE = '29 dicembre 2026';

const TAB_LABELS = {
  terms: 'Termini di servizio',
  privacy: 'Informativa privacy',
  cookie: 'Cookie policy',
  moderation: 'Moderazione',
  institutional: 'Fonti e dati',
};

export default function LegalModal({ isOpen, onClose, initialTab = 'privacy' }) {
  const normalizeTab = (tab) => {
    if (tab === 'sources') return 'institutional';
    if (!TAB_LABELS[tab]) return 'privacy';
    return tab;
  };
  const [activeTab, setActiveTab] = useState(() => normalizeTab(initialTab));

  useEffect(() => {
    setActiveTab(normalizeTab(initialTab));
  }, [initialTab]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs = [
    { id: 'privacy', label: 'Informativa privacy', icon: Lock },
    { id: 'cookie', label: 'Cookie policy', icon: Cookie },
    { id: 'terms', label: 'Termini di servizio', icon: FileText },
    { id: 'moderation', label: 'Moderazione', icon: Scale },
    { id: 'institutional', label: 'Fonti e dati', icon: Building },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl h-[90vh] bg-[#09090b] border border-white/20 rounded-[2rem] sm:rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-white font-sans"
        style={{ fontFamily: "'Funnel Display', sans-serif" }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-white/10 flex items-center justify-between gap-3 bg-[#111116] shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-2xl bg-[#10b981]/15 flex items-center justify-center text-[#10b981] border border-[#10b981]/30">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="legal-modal-title" className="text-base sm:text-xl font-bold tracking-tight text-white truncate">
                Centro Legale & Trasparenza Sentinel
              </h2>
              <p className="text-[11px] sm:text-xs text-white/50 truncate">
                Privacy, cookie, termini, moderazione e fonti · aggiornato al {LAST_UPDATE}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi documento legale"
            className="w-10 h-10 shrink-0 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white transition-all border border-white/10"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-4 sm:px-6 py-3 border-b border-white/10 bg-[#0c0c0f] overflow-x-auto shrink-0">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-pressed={activeTab === id}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 border ${
                activeTab === id
                  ? 'bg-[#10b981] text-black border-[#10b981]'
                  : 'text-white/60 border-transparent hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="flex-1 p-5 sm:p-8 md:p-10 overflow-y-auto space-y-8 text-sm text-white/80 font-light leading-relaxed">

          {/* ============================== PRIVACY ============================== */}
          {activeTab === 'privacy' && (
            <div className="space-y-7 animate-in fade-in duration-200">
              <div className="p-5 rounded-2xl bg-[#10b981]/10 border border-[#10b981]/30 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#10b981] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-white">Informativa sul trattamento dei dati personali</h3>
                  <p className="text-xs text-white/70 mt-1">
                    Ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 (GDPR). Ultimo aggiornamento: {LAST_UPDATE}.
                    Questa informativa descrive solo i trattamenti realmente effettuati da Sentinel.
                  </p>
                </div>
              </div>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">1. Titolare del trattamento</h4>
                <p>
                  Il Titolare è <strong>Niki Hammond</strong>, persona fisica con domicilio a <strong>Verona (VR), Italia</strong>.
                  Partita IVA non ancora attribuita. Per qualsiasi richiesta relativa ai dati personali:
                  {' '}<a href="mailto:sentinelappsecurity@gmail.com" className="text-[#10b981] font-mono font-semibold underline underline-offset-2">sentinelappsecurity@gmail.com</a>.
                </p>
                <p className="mt-2 text-white/65">
                  Non è stato nominato un Responsabile della Protezione dei Dati (DPO): l&apos;attività non rientra nei casi
                  di nomina obbligatoria e ogni richiesta può essere inviata direttamente al Titolare.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">2. Dati trattati, finalità, basi giuridiche e conservazione</h4>
                <ul className="space-y-4 text-white/70">
                  <li>
                    <strong className="text-white">Modulo Contatti.</strong> Nome, indirizzo email, tipo di richiesta (azienda, ente o privato),
                    città (facoltativa) e messaggio. I dati sono inviati al backend e notificati via email alla casella del Titolare;
                    se il servizio email funziona, ricevi un&apos;email di conferma. <em>Finalità:</em> rispondere alla richiesta e gestire
                    eventuali contatti commerciali o informativi. <em>Base giuridica:</em> misure precontrattuali adottate su tua richiesta
                    (art. 6(1)(b) GDPR) o legittimo interesse a rispondere (art. 6(1)(f) GDPR). <em>Conservazione:</em> i messaggi restano nella
                    casella di posta del Titolare per il tempo necessario a gestire la richiesta e vengono cancellati su richiesta o, in assenza
                    di seguito, entro 12 mesi dall&apos;ultimo contatto, salvo obblighi di legge. Non sono salvati in un database strutturato.
                  </li>
                  <li>
                    <strong className="text-white">Lista d&apos;attesa (aggiornamenti per città).</strong> Indirizzo email, città indicata,
                    origine dell&apos;iscrizione e date di iscrizione/aggiornamento. I dati sono salvati in un database ospitato da Render;
                    la notifica al Titolare e l&apos;eventuale email di conferma sono inviate tramite Resend. <em>Finalità:</em> informarti
                    sugli aggiornamenti o sulla disponibilità di Sentinel nella città indicata. <em>Base giuridica:</em> consenso
                    (art. 6(1)(a) GDPR). <em>Conservazione:</em> fino a revoca del consenso o richiesta di cancellazione. Puoi chiedere
                    la cancellazione scrivendo a sentinelappsecurity@gmail.com. Inviare di nuovo il modulo con la stessa email aggiorna
                    città e data di iscrizione.
                  </li>
                  <li>
                    <strong className="text-white">Account e accesso con codice OTP.</strong> Indirizzo email (il login via SMS non è attivo),
                    codice di verifica monouso, nome, cognome e anno di nascita se forniti, punteggio Karma, date di creazione
                    account e ultimo accesso. <em>Finalità:</em> creare e gestire l&apos;account, autenticarti e collegare le segnalazioni inviate
                    da te. <em>Base giuridica:</em> esecuzione del servizio (art. 6(1)(b) GDPR) e, per i dati facoltativi di profilo, consenso
                    (art. 6(1)(a) GDPR). <em>Conservazione:</em> fino all&apos;eliminazione dell&apos;account dal Profilo o su richiesta via email.
                    Il codice OTP è salvato solo in memoria, in forma di hash, per 5 minuti e non viene scritto nel database.
                  </li>
                  <li>
                    <strong className="text-white">Segnalazioni della community.</strong> Titolo, descrizione, categoria, gravità, coordinate GPS,
                    città, eventuale indirizzo e immagini caricate. Le coordinate e il luogo fanno parte della segnalazione e possono essere
                    mostrati pubblicamente. Se invii la segnalazione da un account autenticato, la segnalazione è collegata al tuo account;
                    senza account resta anonima. <em>Finalità:</em> pubblicare e moderare la segnalazione, prevenire abusi e falsi allarmi.
                    <em>Base giuridica:</em> esecuzione del servizio e consenso all&apos;invio (art. 6(1)(b) e 6(1)(a) GDPR); legittimo interesse
                    alla moderazione e alla sicurezza (art. 6(1)(f) GDPR). <em>Conservazione:</em> le segnalazioni della community restano
                    pubblicate finché non vengono rimosse o eliminate; eliminando l&apos;account dal Profilo vengono eliminate anche le segnalazioni
                    collegate e i relativi media. I registri di moderazione associati all&apos;account vengono eliminati con esso. Non pubblicare
                    volti, targhe, nomi o dati personali di terzi.
                  </li>
                  <li>
                    <strong className="text-white">Posizione del dispositivo e mappe.</strong> La posizione GPS è richiesta dal browser solo quando
                    premi tu un comando che la richiede (ad esempio &ldquo;Rileva posizione&rdquo; o la creazione di una segnalazione). Le coordinate
                    servono a centrare la mappa, calcolare il raggio e compilare la segnalazione. Le mappe interattive Mapbox vengono caricate solo
                    dopo il tuo consenso alla categoria &ldquo;Mappe di terze parti&rdquo;; senza consenso nessuna richiesta viene inviata a Mapbox.
                    <em>Base giuridica:</em> esecuzione del servizio per la posizione che scegli di usare (art. 6(1)(b) GDPR) e consenso per Mapbox
                    (art. 6(1)(a) GDPR). <em>Conservazione:</em> la posizione usata solo per la mappa non viene salvata nei nostri database; se invii
                    una segnalazione, le coordinate sono salvate con essa. Il consenso Mapbox dura 12 mesi, salvo modifica o revoca.
                  </li>
                  <li>
                    <strong className="text-white">Log tecnici e sicurezza.</strong> Il backend riceve indirizzo IP, user agent, data/ora e dettagli
                    tecnici delle richieste HTTP, usati per erogare il servizio, limitare gli abusi (contatori temporanei in memoria per 60 secondi)
                    e garantire la sicurezza. <em>Base giuridica:</em> legittimo interesse (art. 6(1)(f) GDPR). <em>Conservazione:</em> i log
                    tecnici sono gestiti dai fornitori di hosting secondo le proprie politiche di sicurezza; non li usiamo per profilazione.
                  </li>
                </ul>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">3. Cookie, memorizzazione locale e analytics</h4>
                <p className="text-white/70">
                  Sentinel non usa strumenti di analytics, pixel pubblicitari, cookie di profilazione o newsletter. Le uniche memorizzazioni
                  sul dispositivo sono tecniche o, per le mappe Mapbox, subordinate al tuo consenso. Il dettaglio è nella scheda
                  <button type="button" onClick={() => setActiveTab('cookie')} className="mx-1 text-[#10b981] underline underline-offset-2">Cookie policy</button>.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">4. Destinatari e fornitori</h4>
                <p className="text-white/70">
                  I dati sono trattati dal Titolare e dai seguenti fornitori tecnici, nominati responsabili del trattamento ai sensi
                  dell&apos;art. 28 GDPR nella misura in cui trattano dati personali per suo conto:
                </p>
                <ul className="list-disc pl-5 mt-2 space-y-1.5 text-white/70">
                  <li><strong>Vercel</strong> — hosting del sito e del frontend;</li>
                  <li><strong>Render</strong> — hosting del backend e del database;</li>
                  <li><strong>Resend</strong> — invio delle email transazionali (codici OTP, conferme, notifiche al Titolare);</li>
                  <li><strong>Mapbox</strong> — mappe interattive, attivate solo se acconsenti alla categoria &ldquo;Mappe di terze parti&rdquo;.</li>
                </ul>
                <p className="mt-2 text-white/65">
                  Per la geocodifica lato server di toponimi pubblici contenuti nelle notizie, il backend può interrogare Nominatim
                  (OpenStreetMap) inviando solo il nome del luogo, senza dati riferibili agli utenti.
                </p>
                <p className="mt-2 text-white/65">
                  Questi fornitori possono trattare dati anche fuori dall&apos;Unione Europea, in particolare negli Stati Uniti. Dove richiesto,
                  il trasferimento si basa sugli strumenti previsti dal GDPR e dalle rispettive informative (clausole contrattuali standard
                  e/o Data Privacy Framework applicabile al fornitore). Puoi chiedere maggiori dettagli all&apos;indirizzo del Titolare.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">5. Sicurezza</h4>
                <p className="text-white/70">
                  Adottiamo misure tecniche e organizzative ragionevoli e commisurate al servizio: connessioni HTTPS tra browser e servizi,
                  token di sessione per l&apos;accesso, codici OTP monouso con scadenza di 5 minuti salvati solo in memoria come hash, accesso
                  al database limitato al Titolare e ai fornitori di hosting. Nessun sistema è immune da rischi: in caso di violazione dei dati
                  adempiamo agli obblighi degli articoli 33 e 34 GDPR.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">6. I tuoi diritti</h4>
                <p className="text-white/70">
                  Puoi esercitare in qualsiasi momento i diritti previsti dagli articoli 15-22 GDPR: accesso, rettifica, cancellazione,
                  limitazione del trattamento, portabilità, opposizione e revoca del consenso (senza pregiudicare la liceità del trattamento
                  basato sul consenso prima della revoca). Puoi eliminare direttamente l&apos;account dal <strong>Profilo</strong>; per la lista
                  d&apos;attesa e per ogni altra richiesta scrivi a
                  {' '}<a href="mailto:sentinelappsecurity@gmail.com" className="text-[#10b981] font-mono underline underline-offset-2">sentinelappsecurity@gmail.com</a>.
                  Risponderemo senza ingiustificato ritardo e di norma entro un mese (art. 12 GDPR), prorogabile nei casi previsti.
                </p>
                <p className="mt-2 text-white/65">
                  Se ritieni che il trattamento violi la normativa, puoi proporre reclamo al Garante per la protezione dei dati personali
                  (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer" className="text-[#10b981] underline underline-offset-2">www.garanteprivacy.it</a>)
                  o all&apos;autorità di controllo del tuo Paese di residenza.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">7. Minori e modifiche</h4>
                <p className="text-white/70">
                  Sentinel non è destinato a minori di 14 anni e non raccogliamo consapevolmente i loro dati. Se ritieni che un minore
                  abbia inviato dati personali, scrivici e li cancelleremo.
                </p>
                <p className="mt-2 text-white/70">
                  Le modifiche a questa informativa saranno pubblicate in questa finestra con la nuova data di aggiornamento. In caso di
                  modifiche sostanziali lo segnaleremo in modo visibile sul sito.
                </p>
              </section>
            </div>
          )}

          {/* ============================== COOKIE ============================== */}
          {activeTab === 'cookie' && (
            <div className="space-y-7 animate-in fade-in duration-200">
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#10b981]">Cookie &amp; memorizzazione locale /</span>
                <h3 className="text-lg font-bold text-white mt-1">Informativa cookie e preferenze</h3>
                <p className="text-xs text-white/60 mt-1">Ultimo aggiornamento: {LAST_UPDATE}</p>
              </div>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">Cosa non usiamo</h4>
                <p className="text-white/70">
                  Sentinel non installa cookie pubblicitari, cookie di profilazione, pixel di tracciamento o strumenti di analytics
                  (nessun Google Analytics, Vercel Analytics, Meta Pixel o simili). Non condividiamo dati con inserzionisti.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">Categorie</h4>
                <div className="space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <h5 className="text-sm font-bold text-white">1. Necessari — sempre attivi</h5>
                    <p className="mt-1 text-xs text-white/65 leading-relaxed">
                      Memorizzazione tecnica del browser necessaria al funzionamento e alla sicurezza del servizio: consenso cookie,
                      lingua, tema, sessione di accesso, cache locale degli eventi, filtri, preferiti, impostazioni di notifica,
                      bozze offline, stato degli avvisi letti e database IndexedDB per cache e segnalazioni offline.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#10b981]/25 bg-[#10b981]/5 p-4">
                    <h5 className="text-sm font-bold text-white">2. Mappe di terze parti (Mapbox) — solo con consenso</h5>
                    <p className="mt-1 text-xs text-white/65 leading-relaxed">
                      Se attivi questa categoria, il browser carica le mappe interattive da Mapbox e invia a Mapbox dati tecnici
                      della richiesta, tra cui indirizzo IP, user agent e dati di visualizzazione della mappa. Mapbox può impostare
                      proprie memorizzazioni tecniche. Mapbox ha sede negli Stati Uniti. Se non acconsenti, le mappe restano
                      sostituite da un riquadro locale e nessuna richiesta viene inviata a Mapbox; il feed eventi resta utilizzabile.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <h5 className="text-sm font-bold text-white">3. Statistiche e marketing — non utilizzati</h5>
                    <p className="mt-1 text-xs text-white/65 leading-relaxed">
                      Non sono presenti cookie o strumenti di statistica, marketing o profilazione.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">Memorizzazioni tecniche sul dispositivo</h4>
                <p className="text-white/65 text-xs mb-2">
                  Di seguito le chiavi tecniche principali. Restano sul tuo dispositivo fino a cancellazione manuale dei dati del browser.
                </p>
                <div className="overflow-x-auto rounded-xl border border-white/10">
                  <table className="w-full text-left text-[11px] leading-relaxed">
                    <thead className="bg-white/[0.04] text-white/70">
                      <tr>
                        <th className="px-3 py-2 font-bold">Chiave / archivio</th>
                        <th className="px-3 py-2 font-bold">Tipo</th>
                        <th className="px-3 py-2 font-bold">Finalità</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-white/60">
                      <tr><td className="px-3 py-2 font-mono">sentinel_cookie_consent_v2</td><td className="px-3 py-2">localStorage</td><td className="px-3 py-2">Memorizza la tua scelta su cookie e mappe (validità 12 mesi).</td></tr>
                      <tr><td className="px-3 py-2 font-mono">sentinel_lang, sentinel_theme</td><td className="px-3 py-2">localStorage</td><td className="px-3 py-2">Lingua e tema dell&apos;interfaccia.</td></tr>
                      <tr><td className="px-3 py-2 font-mono">sentinel_auth_token, sentinel_user</td><td className="px-3 py-2">localStorage</td><td className="px-3 py-2">Sessione di accesso, solo se accedi con OTP.</td></tr>
                      <tr><td className="px-3 py-2 font-mono">sentinel_live_*_v14, sentinel_geocoded_cache_v1</td><td className="px-3 py-2">localStorage / IndexedDB</td><td className="px-3 py-2">Cache locale degli eventi ricevuti dal backend e delle località già visualizzate.</td></tr>
                      <tr><td className="px-3 py-2 font-mono">sentinel_area_filter_*, sentinelFeedSort</td><td className="px-3 py-2">localStorage</td><td className="px-3 py-2">Filtri e ordinamento del feed.</td></tr>
                      <tr><td className="px-3 py-2 font-mono">sentinel_liked_incidents, sentinel_notify_settings</td><td className="px-3 py-2">localStorage</td><td className="px-3 py-2">Preferiti e raggio delle notifiche.</td></tr>
                      <tr><td className="px-3 py-2 font-mono">sentinel_read_ids, sentinel_alert_dismissed_ids, sentinel_offline_drafts</td><td className="px-3 py-2">localStorage / sessionStorage</td><td className="px-3 py-2">Stato di lettura/avvisi e bozze non inviate.</td></tr>
                      <tr><td className="px-3 py-2 font-mono">SentinelDB (db.incidents, db.reports)</td><td className="px-3 py-2">IndexedDB</td><td className="px-3 py-2">Cache locale e segnalazioni offline sul dispositivo.</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-white/60 text-xs">
                  Le chiavi di vecchie versioni (ad esempio il vecchio consenso o copie locali di messaggi di contatto/waitlist)
                  vengono rimosse automaticamente all&apos;avvio.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">Gestire o revocare il consenso</h4>
                <p className="text-white/70">
                  Alla prima visita puoi scegliere <strong>Accetta tutti</strong>, <strong>Rifiuta</strong> o <strong>Preferenze</strong>.
                  Rifiutare ha la stessa semplicità di accettare e non blocca l&apos;uso di Sentinel. Puoi modificare o revocare la scelta
                  in qualsiasi momento dal link <strong>Preferenze cookie</strong> nel footer o nel Profilo. Disattivando le mappe Mapbox,
                  la mappa viene rimossa e sostituita dal riquadro locale; eventuali richieste già effettuate restano nei log di Mapbox
                  secondo le sue politiche. Il consenso scade dopo 12 mesi e ti verrà richiesto di nuovo.
                </p>
              </section>
            </div>
          )}

          {/* ============================== TERMS ============================== */}
          {activeTab === 'terms' && (
            <div className="space-y-7 animate-in fade-in duration-200">
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#10b981]">Termini di servizio /</span>
                <h3 className="text-lg font-bold text-white mt-1">Condizioni di utilizzo di Sentinel</h3>
                <p className="text-xs text-white/50 mt-1">Ultimo aggiornamento: {LAST_UPDATE}</p>
              </div>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">1. Oggetto e gestore del servizio</h4>
                <p className="text-white/70">
                  Sentinel è un servizio informativo digitale gestito da <strong>Niki Hammond</strong>, Verona (VR), Italia,
                  P.IVA non ancora attribuita, contattabile a
                  {' '}<a href="mailto:sentinelappsecurity@gmail.com" className="text-[#10b981] font-mono underline underline-offset-2">sentinelappsecurity@gmail.com</a>.
                  Utilizzando il sito o l&apos;app accetti questi termini.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">2. Natura del servizio e limiti</h4>
                <p className="text-white/70">
                  Sentinel raccoglie e mostra notizie, segnalazioni e eventi territoriali con indicazione di fonte e stato di verifica.
                  È uno strumento di consapevolezza informativa: <strong>non è un servizio di emergenza</strong> e non sostituisce
                  Protezione Civile, Forze dell&apos;Ordine, Vigili del Fuoco o soccorso sanitario. In caso di pericolo chiama il 112,
                  il 115 o il 118.
                </p>
                <p className="mt-2 text-white/65">
                  Le informazioni possono essere incomplete, imprecise, ritardate o in corso di verifica. Verifica sempre le fonti
                  consultabili e le comunicazioni ufficiali prima di prendere decisioni.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">3. Accesso e account</h4>
                <p className="text-white/70">
                  Puoi consultare la landing e il feed anche senza account. Per accedere ad alcune funzioni puoi creare un account
                  tramite codice OTP via email. Il login via SMS non è attivo. Sei responsabile di mantenere riservato il tuo accesso
                  e di fornire dati veritieri; puoi eliminare l&apos;account dal Profilo o chiedendolo via email.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">4. Uso consentito</h4>
                <p className="text-white/70">È vietato:</p>
                <ul className="list-disc pl-5 mt-2 space-y-1.5 text-white/65">
                  <li>inviare segnalazioni false, allarmi ingannevoli o contenuti offensivi, discriminatori, diffamatori o illeciti;</li>
                  <li>pubblicare dati personali di terzi non necessari, volti, targhe o accuse verso singoli individui;</li>
                  <li>tentare di aggirare limiti di richiesta, moderazione o misure di sicurezza;</li>
                  <li>usare il servizio per attività di scraping massivo, rivendita o altre finalità non autorizzate.</li>
                </ul>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">5. Segnalazioni e moderazione</h4>
                <p className="text-white/70">
                  Ogni segnalazione può essere filtrata automaticamente e/o rivista manualmente. Contenuti con immagini o gravità
                  critica sono pubblicati solo dopo revisione. Possiamo rifiutare, rimuovere, limitare o sospendere segnalazioni e
                  funzioni in caso di violazioni o abusi, senza obbligo di pubblicazione. Le regole sono descritte nella scheda
                  <button type="button" onClick={() => setActiveTab('moderation')} className="mx-1 text-[#10b981] underline underline-offset-2">Moderazione</button>.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">6. Mappe di terze parti</h4>
                <p className="text-white/70">
                  Le mappe interattive sono fornite da Mapbox e vengono caricate solo dopo il tuo consenso. Senza consenso restano
                  sostituite da un riquadro locale. L&apos;uso delle mappe è soggetto anche ai termini e alle politiche di Mapbox.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">7. Gratuità, funzioni future e modifiche</h4>
                <p className="text-white/70">
                  L&apos;uso attuale della piattaforma è gratuito. Eventuali offerte per aziende o enti saranno regolate da accordi separati.
                  Possiamo modificare, sospendere o aggiornare funzioni e questi termini per esigenze tecniche, di sicurezza o normative:
                  la versione aggiornata è pubblicata qui con la data di modifica. Se non accetti le modifiche puoi smettere di usare il servizio.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">8. Proprietà intellettuale</h4>
                <p className="text-white/70">
                  Il nome Sentinel, il logo, l&apos;interfaccia e il codice proprietario appartengono al Titolare o ai rispettivi autori.
                  Notizie, immagini e marchi di terzi restano di chi li detiene e sono citati a scopo informativo secondo le fonti indicate.
                  Le foto segnaposto in /stock sono usate secondo la licenza Unsplash.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">9. Disponibilità e responsabilità</h4>
                <p className="text-white/70">
                  Il servizio è fornito &ldquo;così com&apos;è&rdquo; e può essere temporaneamente non disponibile per manutenzione, guasti o
                  cause fuori dal nostro controllo. Nei limiti consentiti dalla legge non rispondiamo di danni indiretti, perdite di dati
                  o decisioni prese sulla base delle informazioni mostrate. Restano impregiudicati i diritti inderogabili dei consumatori
                  e la responsabilità per dolo o colpa grave.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">10. Eliminazione account e dati</h4>
                <p className="text-white/70">
                  Puoi eliminare l&apos;account dal <strong>Profilo</strong> o scrivendo al Titolare. L&apos;eliminazione rimuove account,
                  segnalazioni collegate, riferimenti di moderazione e l&apos;eventuale iscrizione alla lista d&apos;attesa con la stessa email.
                  Per il dettaglio vedi l&apos;
                  <button type="button" onClick={() => setActiveTab('privacy')} className="text-[#10b981] underline underline-offset-2">Informativa privacy</button>.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">11. Legge applicabile e foro</h4>
                <p className="text-white/70">
                  Questi termini sono regolati dalla legge italiana. Per le controversie con consumatori è competente il giudice
                  del luogo di residenza o domicilio del consumatore secondo le norme inderogabili applicabili. Per gli altri soggetti
                  è competente il Tribunale di Verona.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">12. Contatti</h4>
                <p className="text-white/70">
                  Per domande su questi termini o sul servizio:
                  {' '}<a href="mailto:sentinelappsecurity@gmail.com" className="text-[#10b981] font-mono underline underline-offset-2">sentinelappsecurity@gmail.com</a>.
                </p>
              </section>
            </div>
          )}

          {/* ============================== MODERATION ============================== */}
          {activeTab === 'moderation' && (
            <div className="space-y-7 animate-in fade-in duration-200">
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#10b981]">Moderazione /</span>
                <h3 className="text-lg font-bold text-white mt-1">Regole di moderazione delle segnalazioni</h3>
                <p className="text-xs text-white/50 mt-1">Ultimo aggiornamento: {LAST_UPDATE}</p>
              </div>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">1. Come vengono gestite le segnalazioni</h4>
                <p className="text-white/70">
                  Le segnalazioni della community non vengono pubblicate automaticamente senza controllo: il backend applica un filtro
                  automatico sul testo e valuta il contenuto. Le segnalazioni con immagini o gravità critica sono messe in stato di
                  &ldquo;in revisione&rdquo; e non compaiono nel feed pubblico finché non vengono approvate. Possiamo anche rivedere
                  manualmente altre segnalazioni.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">2. Standard: fatti essenziali, zero pregiudizi</h4>
                <p className="text-white/70">
                  Una segnalazione dovrebbe descrivere fatti verificabili essenziali (cosa, dove, quando). Sono rifiutati o rimossi
                  contenuti che contengono espressioni d&apos;odio, discriminazioni, calunnie, accuse verso persone non pubbliche,
                  dati personali non necessari, volti, targhe o descrizioni soggettive di presunti colpevoli.
                </p>
              </section>

              <section>
                <h4 className="text-base font-bold text-white mb-2 text-[#10b981]">3. Conseguenze</h4>
                <p className="text-white/70">
                  Le segnalazioni non conformi possono essere bloccate, rimosse o messe in revisione. In caso di abusi ripetuti o
                  falsi allarmi possiamo ridurre il punteggio Karma, limitare l&apos;invio di nuove segnalazioni o sospendere l&apos;account.
                  Per chiedere chiarimenti o segnalare un errore di moderazione scrivi a
                  {' '}<a href="mailto:sentinelappsecurity@gmail.com" className="text-[#10b981] font-mono underline underline-offset-2">sentinelappsecurity@gmail.com</a>.
                </p>
              </section>
            </div>
          )}

          {/* ============================== SOURCES ============================== */}
          {activeTab === 'institutional' && (
            <div className="space-y-7 animate-in fade-in duration-200">
              <p className="text-sm text-white/70">
                Sentinel aggrega contenuti pubblici e segnalazioni della community. Le notizie provenienti da canali istituzionali
                sono distinte dalle notizie di stampa e dalle segnalazioni degli utenti, che restano da verificare. Il backend
                legge periodicamente feed RSS pubblici e usa servizi di geocodifica per collocare i luoghi citati.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                  <div className="text-xs font-bold text-[#10b981] uppercase tracking-wider mb-1">Fonti istituzionali</div>
                  <h4 className="font-bold text-white text-base mb-1">Protezione Civile, Vigili del Fuoco, Carabinieri, Polizia di Stato</h4>
                  <p className="text-xs text-white/60 leading-relaxed">
                    Feed RSS pubblici dei rispettivi siti istituzionali, usati per aggiornamenti su allerte meteo, incendi, sicurezza
                    e comunicazioni pubbliche.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                  <div className="text-xs font-bold text-[#10b981] uppercase tracking-wider mb-1">Stampa e agenzie</div>
                  <h4 className="font-bold text-white text-base mb-1">ANSA e testate italiane tramite Google News RSS</h4>
                  <p className="text-xs text-white/60 leading-relaxed">
                    Il backend legge feed RSS pubblici di ANSA e ricerche tematiche su Google News RSS per notizie locali e nazionali.
                    Ogni elemento riporta la fonte quando disponibile.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                  <div className="text-xs font-bold text-[#10b981] uppercase tracking-wider mb-1">Geografia</div>
                  <h4 className="font-bold text-white text-base mb-1">OpenStreetMap / Nominatim</h4>
                  <p className="text-xs text-white/60 leading-relaxed">
                    Geocodifica lato server di nomi di luoghi pubblici per posizionare gli eventi sulla mappa. Non vengono inviati
                    dati personali degli utenti.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                  <div className="text-xs font-bold text-[#10b981] uppercase tracking-wider mb-1">Mappe</div>
                  <h4 className="font-bold text-white text-base mb-1">Mapbox</h4>
                  <p className="text-xs text-white/60 leading-relaxed">
                    Mappe interattive 3D opzionali, caricate nel browser solo dopo il consenso alla categoria &ldquo;Mappe di terze parti&rdquo;.
                  </p>
                </div>
              </div>

              <div className="text-xs text-white/50 pt-4 border-t border-white/10">
                <p>
                  Nota: fanno parte del backend anche l&apos;integrazione con fonti sismiche pubbliche (INGV) e la citazione di enti
                  come ISTAT, MIT/CCISS, ARPA e Copernicus per contenuti informativi; l&apos;elenco dei feed attivi può variare.
                  Tutti i marchi e i nomi degli enti appartengono ai rispettivi titolari e sono utilizzati a scopo informativo e di attribuzione.
                </p>
                <p className="mt-2">
                  Sentinel non pubblica comunicazioni ufficiali proprie: per le indicazioni operative fanno sempre fede i canali
                  istituzionali e i numeri di emergenza 112, 115 e 118.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-white/10 bg-[#111116] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] xs:text-xs text-white/50 text-center sm:text-left">
            © 2026 Sentinel · Titolare: Niki Hammond, Verona (VR) · {LAST_UPDATE}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto bg-[#10b981] hover:bg-[#059669] text-black px-7 py-2.5 rounded-xl font-bold text-xs transition-all"
          >
            Chiudi
          </button>
        </div>

      </div>
    </div>
  );
}
