import React, { useEffect } from 'react';
import { useLanguageTheme } from '@/context/LanguageThemeContext';
import { ArrowRight, Sun, Moon, Check, AlertCircle } from 'lucide-react';

export default function Style() {
  const { theme, toggleTheme } = useLanguageTheme();

  useEffect(() => {
    document.title = 'Sentinel — Style Tile & Identità Bollettino Civico';
  }, []);

  return (
    <div className={`min-h-screen transition-colors duration-200 ${theme === 'dark' ? 'bg-[#0D131F] text-[#F4F1EA]' : 'bg-[#F4F1EA] text-[#14171C]'}`}>
      
      {/* Top Bar Istituzionale */}
      <header className={`sticky top-0 z-50 border-b px-6 py-3.5 backdrop-blur-md transition-colors ${theme === 'dark' ? 'bg-[#0D131F]/90 border-[#243044]' : 'bg-[#F4F1EA]/90 border-[#D9D3C7]'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] bg-[#EA580C] text-white font-mono text-xs font-bold">
              S
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-bold tracking-tight uppercase">Sentinel</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[3px] border ${theme === 'dark' ? 'border-[#243044] text-[#94A3B8]' : 'border-[#D9D3C7] text-[#525866]'}`}>
                  STYLE TILE V1.0
                </span>
              </div>
              <p className={`text-[11px] font-mono ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-[#525866]'}`}>
                Direzione visiva "Bollettino Civico" · Step 1 di validazione
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-[4px] border font-mono text-xs transition-colors ${
                theme === 'dark'
                  ? 'border-[#243044] bg-[#151F32] hover:bg-[#1E293B] text-[#F4F1EA]'
                  : 'border-[#D9D3C7] bg-[#FFFFFF] hover:bg-[#EBE7DE] text-[#14171C]'
              }`}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#F97316]" /> : <Moon className="w-3.5 h-3.5 text-[#525866]" />}
              <span>{theme === 'dark' ? 'Tema Chiaro (Carta)' : 'Tema Scuro (Navy)'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-12 space-y-20">

        {/* Premessa di Progetto */}
        <section className={`border-b pb-10 ${theme === 'dark' ? 'border-[#243044]' : 'border-[#D9D3C7]'}`}>
          <div className="max-w-3xl">
            <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-semibold block mb-2">
              Principi Guida · Direzione Visiva
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              Identità visiva a bollettino civico: sobrietà, densità e precisione.
            </h1>
            <p className="font-serif text-lg leading-relaxed mb-4 opacity-90">
              Sentinel abbandona l'estetica sci-fi da cruscotto hacker (sfondo nero puro, accenti verde smeraldo neon, glow e angoli esagerati) per adottare il linguaggio della segnaletica pubblica, dei bollettini della Protezione Civile e dei tabelloni di stazione italiani.
            </p>
            <div className={`p-4 rounded-[4px] border font-mono text-xs leading-relaxed ${theme === 'dark' ? 'bg-[#151F32] border-[#243044] text-[#94A3B8]' : 'bg-[#FFFFFF] border-[#D9D3C7] text-[#525866]'}`}>
              <strong className="text-[#EA580C]">Regola d'oro:</strong> Linee sottili da 1px, numeri tabulari, etichette esplicite di fonte e orario, nessun bagliore o sfumatura decorativa.
            </div>
          </div>
        </section>

        {/* 1. Palette Cromatiche */}
        <section className="space-y-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-semibold block mb-1">
              01 · Sistema Cromatico
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              Due modalità coerenti: Carta (default chiaro) e Navy Civico (scuro)
            </h2>
            <p className="font-serif text-sm opacity-80 mt-1 max-w-2xl">
              Nessun verde come colore d'interfaccia o pulsante primario. L'accento di marca è l'arancione Sentinel; il verde è riservato esclusivamente all'indicatore sobrio di verifica.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Campione Tema Carta */}
            <div className="p-6 rounded-[4px] border border-[#D9D3C7] bg-[#F4F1EA] text-[#14171C] space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#D9D3C7] pb-3">
                <span className="font-heading text-sm font-bold uppercase tracking-wider">
                  Tema Chiaro · "Carta & Inchiostro"
                </span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-[2px] bg-[#EBE7DE] text-[#525866] border border-[#D9D3C7]">
                  PREDEFINITO
                </span>
              </div>
              <p className="font-serif text-xs text-[#525866] leading-relaxed">
                Ispirato ai quotidiani d'informazione e alla carta da stampa non trattata. Contrasto elevato, riposante per la vista.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-2.5 rounded-[3px] border border-[#D9D3C7] bg-[#F4F1EA]">
                  <span className="font-mono text-[10px] block opacity-60">Sfondo Carta</span>
                  <span className="font-mono text-xs font-bold">#F4F1EA</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#D9D3C7] bg-[#FFFFFF]">
                  <span className="font-mono text-[10px] block opacity-60">Scheda Bianca</span>
                  <span className="font-mono text-xs font-bold">#FFFFFF</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#D9D3C7] bg-[#14171C] text-[#F4F1EA]">
                  <span className="font-mono text-[10px] block opacity-60">Inchiostro Primario</span>
                  <span className="font-mono text-xs font-bold">#14171C</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#D9D3C7] bg-[#525866] text-white">
                  <span className="font-mono text-[10px] block opacity-60">Inchiostro Muted</span>
                  <span className="font-mono text-xs font-bold">#525866</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#D9D3C7] bg-[#D9D3C7]">
                  <span className="font-mono text-[10px] block opacity-60">Linea Registro 1px</span>
                  <span className="font-mono text-xs font-bold">#D9D3C7</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#EA580C] bg-[#EA580C] text-white">
                  <span className="font-mono text-[10px] block opacity-80">Arancione Marca</span>
                  <span className="font-mono text-xs font-bold">#EA580C</span>
                </div>
              </div>
            </div>

            {/* Campione Tema Navy */}
            <div className="p-6 rounded-[4px] border border-[#243044] bg-[#0D131F] text-[#F4F1EA] space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#243044] pb-3">
                <span className="font-heading text-sm font-bold uppercase tracking-wider text-[#F4F1EA]">
                  Tema Scuro · "Navy Civico"
                </span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-[2px] bg-[#151F32] text-[#94A3B8] border border-[#243044]">
                  NOTTURNO
                </span>
              </div>
              <p className="font-serif text-xs text-[#94A3B8] leading-relaxed">
                Navy profondo istituzionale dell'app. Elimina il nero puro artificiale (#000000) e i fastidiosi riflessi neon.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-2.5 rounded-[3px] border border-[#243044] bg-[#0D131F]">
                  <span className="font-mono text-[10px] block text-[#94A3B8]">Sfondo Navy</span>
                  <span className="font-mono text-xs font-bold text-[#F4F1EA]">#0D131F</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#243044] bg-[#151F32]">
                  <span className="font-mono text-[10px] block text-[#94A3B8]">Scheda Navy</span>
                  <span className="font-mono text-xs font-bold text-[#F4F1EA]">#151F32</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#243044] bg-[#F4F1EA] text-[#14171C]">
                  <span className="font-mono text-[10px] block opacity-60">Testo Carta</span>
                  <span className="font-mono text-xs font-bold">#F4F1EA</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#243044] bg-[#94A3B8] text-[#0D131F]">
                  <span className="font-mono text-[10px] block opacity-60">Testo Muted</span>
                  <span className="font-mono text-xs font-bold">#94A3B8</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#243044] bg-[#243044]">
                  <span className="font-mono text-[10px] block text-[#94A3B8]">Linea 1px</span>
                  <span className="font-mono text-xs font-bold text-[#F4F1EA]">#243044</span>
                </div>
                <div className="p-2.5 rounded-[3px] border border-[#F97316] bg-[#F97316] text-white">
                  <span className="font-mono text-[10px] block opacity-80">Arancione Marca</span>
                  <span className="font-mono text-xs font-bold">#F97316</span>
                </div>
              </div>
            </div>

          </div>

          {/* Indicatori Funzionali di Stato */}
          <div className={`p-4 rounded-[4px] border ${theme === 'dark' ? 'border-[#243044] bg-[#151F32]' : 'border-[#D9D3C7] bg-white'}`}>
            <span className="font-mono text-[11px] uppercase tracking-wider font-bold block mb-3 opacity-70">
              Colori di Stato Territoriali (Uso Funzionale Ristretto)
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border bg-[#DCFCE7] text-[#15803D] border-[#86EFAC] dark:bg-[#15803D]/15 dark:text-[#4ADE80] dark:border-[#15803D]/40 font-bold">
                <Check className="w-3.5 h-3.5" /> Verificato (Fonte Ufficiale)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border bg-[#FEF3C7] text-[#B45309] border-[#FDE68A] dark:bg-[#B45309]/15 dark:text-[#FBBF24] dark:border-[#B45309]/40 font-bold">
                In Verifica (Segnalazione Community)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5] dark:bg-[#B91C1C]/15 dark:text-[#F87171] dark:border-[#B91C1C]/40 font-bold">
                <AlertCircle className="w-3.5 h-3.5" /> Allerta Critica / Urgente
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD] dark:bg-[#0369A1]/15 dark:text-[#38BDF8] dark:border-[#0369A1]/40 font-bold">
                Riferimento Cartografico
              </span>
            </div>
          </div>
        </section>

        {/* 2. Tipografia & Scala */}
        <section className="space-y-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-semibold block mb-1">
              02 · Sistema Tipografico
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              3 sole famiglie con vocazione civica ed editoriale
            </h2>
            <p className="font-serif text-sm opacity-80 mt-1 max-w-2xl">
              Nessun font da template SaaS generico (Inter, Outfit, Poppins sono tassativamente esclusi).
            </p>
          </div>

          <div className={`divide-y rounded-[4px] border ${theme === 'dark' ? 'divide-[#243044] border-[#243044] bg-[#151F32]' : 'divide-[#D9D3C7] border-[#D9D3C7] bg-white'}`}>
            
            {/* Archivo */}
            <div className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#EA580C] font-bold">TITOLI & ETICHETTE · ARCHIVO (GROTESK)</span>
                <span className="font-mono text-[11px] opacity-60">Ispirazione: Segnaletica tecnica & archivi pubblici</span>
              </div>
              <h3 className="font-heading text-3xl font-extrabold tracking-tight">
                Chiusura tangenziale per allagamento programmato
              </h3>
              <p className="font-heading text-base font-medium opacity-80">
                Sottotitolo H2: Monitoraggio territoriale continuo per Cesena e Forlì
              </p>
            </div>

            {/* Newsreader */}
            <div className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#EA580C] font-bold">TESTI ESPLICATIVI & PARAGRAFI · NEWSREADER (SERIF)</span>
                <span className="font-mono text-[11px] opacity-60">Ispirazione: Quotidiano di cronaca & comunicato ufficiale</span>
              </div>
              <p className="font-serif text-lg leading-relaxed max-w-3xl">
                «Sentinel ti aiuta a consultare gli aggiornamenti in un unico contesto e a capire da dove provengono, quando sono stati pubblicati e se sono ancora da verificare. L’obiettivo non è aumentare la preoccupazione, ma rendere le informazioni locali comprensibili e trasparenti.»
              </p>
              <p className="font-serif italic text-sm opacity-70">
                — Nota di metodo: chiarezza, contestualizzazione e assenza di sensazionalismo.
              </p>
            </div>

            {/* IBM Plex Mono */}
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#EA580C] font-bold">DATI, ORARI & CIFRE TABULARI · IBM PLEX MONO</span>
                <span className="font-mono text-[11px] opacity-60">Ispirazione: Tabellone stazioni & telex</span>
              </div>
              <div className="font-mono text-xs space-y-1.5 tabular-nums">
                <div className="grid grid-cols-4 max-w-xl py-1 border-b border-dashed border-current/20 font-bold opacity-70 text-[10px] uppercase">
                  <span>ID EVENTO</span>
                  <span>ORARIO</span>
                  <span>DISTANZA</span>
                  <span>STATO</span>
                </div>
                <div className="grid grid-cols-4 max-w-xl">
                  <span>EVT-2026-084</span>
                  <span>08:42:15</span>
                  <span>0.4 km</span>
                  <span className="text-[#15803D] dark:text-[#4ADE80]">VERIFICATO</span>
                </div>
                <div className="grid grid-cols-4 max-w-xl">
                  <span>EVT-2026-085</span>
                  <span>09:14:02</span>
                  <span>1.8 km</span>
                  <span className="text-[#B45309] dark:text-[#FBBF24]">IN REVISIONE</span>
                </div>
                <div className="grid grid-cols-4 max-w-xl">
                  <span>EVT-2026-086</span>
                  <span>11:30:00</span>
                  <span>12.5 km</span>
                  <span className="text-[#B91C1C] dark:text-[#F87171]">CRITICO</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 3. Pulsanti & Azioni */}
        <section className="space-y-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-semibold block mb-1">
              03 · Componenti di Azione
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              Pulsanti geometrici compatti (raggio 4px, zero ombre o glow)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            
            {/* Primario */}
            <button
              type="button"
              className="px-5 py-2.5 rounded-[4px] bg-[#EA580C] hover:bg-[#D9480F] text-white font-heading font-bold text-xs uppercase tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:ring-offset-2"
            >
              Apri la mappa
            </button>

            {/* Secondario */}
            <button
              type="button"
              className={`px-5 py-2.5 rounded-[4px] border font-heading font-bold text-xs uppercase tracking-wider transition-colors ${
                theme === 'dark'
                  ? 'border-[#243044] bg-[#151F32] hover:bg-[#1E293B] text-[#F4F1EA]'
                  : 'border-[#14171C] bg-transparent hover:bg-[#14171C]/5 text-[#14171C]'
              }`}
            >
              Scopri come funziona
            </button>

            {/* Terziario / Ghost */}
            <button
              type="button"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] font-heading font-semibold text-xs tracking-wide transition-colors ${
                theme === 'dark' ? 'text-[#94A3B8] hover:text-[#F4F1EA]' : 'text-[#525866] hover:text-[#14171C]'
              }`}
            >
              <span>Consulta fonti pubbliche</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Disabled */}
            <button
              type="button"
              disabled
              className="px-5 py-2.5 rounded-[4px] border border-transparent bg-gray-300 dark:bg-gray-800 text-gray-500 dark:text-gray-500 font-heading font-bold text-xs uppercase tracking-wider cursor-not-allowed opacity-60"
            >
              Azione Disabilitata
            </button>

          </div>
        </section>

        {/* 4. Riga "Per chi è pensata" (Esatta Specifica Sezione 6) */}
        <section className="space-y-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-semibold block mb-1">
              04 · Sostituzione "Per Chi è Pensata"
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              Elenco asimmetrico a righe, nessuna icona, linee 1px
            </h2>
            <p className="font-serif text-sm opacity-80 mt-1 max-w-2xl">
              Elimina le 4 card box identiche con icone. Introduce un ritmo tipografico austero ed essenziale.
            </p>
          </div>

          <div className={`border-t border-b ${theme === 'dark' ? 'border-[#243044]' : 'border-[#D9D3C7]'}`}>
            
            {/* Riga 1 */}
            <div className={`py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline border-b ${theme === 'dark' ? 'border-[#243044]' : 'border-[#D9D3C7]'}`}>
              <div className="md:col-span-4 font-heading font-bold text-base tracking-tight">
                Per chi si sposta ogni giorno
              </div>
              <div className="md:col-span-8 font-serif text-sm leading-relaxed opacity-85">
                Controlla aggiornamenti su viabilità, trasporto, lavori, eventi e altri cambiamenti che possono incidere sul tuo percorso abituale.
              </div>
            </div>

            {/* Riga 2 */}
            <div className={`py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline border-b ${theme === 'dark' ? 'border-[#243044]' : 'border-[#D9D3C7]'}`}>
              <div className="md:col-span-4 font-heading font-bold text-base tracking-tight">
                Per studenti e pendolari
              </div>
              <div className="md:col-span-8 font-serif text-sm leading-relaxed opacity-85">
                Consulta le informazioni disponibili nella zona in cui ti muovi e verifica la fonte prima di prendere decisioni sul percorso.
              </div>
            </div>

            {/* Riga 3 */}
            <div className={`py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline border-b ${theme === 'dark' ? 'border-[#243044]' : 'border-[#D9D3C7]'}`}>
              <div className="md:col-span-4 font-heading font-bold text-base tracking-tight">
                Per residenti e comunità locali
              </div>
              <div className="md:col-span-8 font-serif text-sm leading-relaxed opacity-85">
                Invia una segnalazione strutturata quando noti un problema o un cambiamento nel territorio. La segnalazione non viene considerata automaticamente un fatto accertato.
              </div>
            </div>

            {/* Riga 4 */}
            <div className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline">
              <div className="md:col-span-4 font-heading font-bold text-base tracking-tight">
                Per organizzazioni e amministrazioni
              </div>
              <div className="md:col-span-8 font-serif text-sm leading-relaxed opacity-85">
                Uno spazio per organizzare e comunicare aggiornamenti territoriali, con fonti consultabili e livelli di verifica espliciti.
              </div>
            </div>

          </div>
        </section>

        {/* 5. Scheda Evento Annotata (Esatta Specifica Sezione 6) */}
        <section className="space-y-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-semibold block mb-1">
              05 · Sostituzione "Struttura dei Dati"
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              Componente Scheda Evento Annotato con 4 linee guida
            </h2>
            <p className="font-serif text-sm opacity-80 mt-1 max-w-2xl">
              Invece di 4 box descrittivi generici, mostriamo la scheda evento reale dell'app con 4 annotazioni tecniche che ne spiegano fonte, data, stato di verifica e posizione.
            </p>
          </div>

          {/* Wrapper Scheda con Annotazioni Laterali */}
          <div className="relative py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Scheda Evento Reale al Centro */}
              <div className="lg:col-span-7">
                <div className={`relative p-5 sm:p-6 rounded-[4px] border ${
                  theme === 'dark' 
                    ? 'bg-[#151F32] border-[#243044] text-[#F4F1EA]' 
                    : 'bg-[#FFFFFF] border-[#D9D3C7] text-[#14171C]'
                } shadow-xs`}>
                  
                  {/* Riga Superiore: Fonte & Stato */}
                  <div className="flex items-center justify-between gap-3 border-b pb-3.5 mb-4 border-current/10">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
                      <span id="callout-source" className="font-mono text-xs uppercase tracking-wider font-bold">
                        Polizia Locale · Cesena
                      </span>
                    </div>

                    <span id="callout-status" className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-[2px] bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] dark:bg-[#15803D]/20 dark:text-[#4ADE80] dark:border-[#15803D]/40 uppercase tracking-wider flex items-center gap-1">
                      <Check className="w-3 h-3 stroke-[3]" /> Confermato da Ente
                    </span>
                  </div>

                  {/* Titolo Notizia */}
                  <h3 className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight leading-snug mb-3">
                    Lavori di rifacimento asfalto e viabilità modificata
                  </h3>

                  {/* Descrizione Civica */}
                  <p className="font-serif text-sm leading-relaxed opacity-85 mb-5">
                    Dalle ore 08:00 transito a senso unico alternato con movieri all'altezza dell'incrocio con Via Ravennate per cantiere di ripristino stradale urgente. Durata stimata: 3 giorni lavorativi.
                  </p>

                  {/* Riga Inferiore: Posizione e Orario */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-current/10 font-mono text-xs">
                    <div id="callout-location" className="flex items-center gap-1.5 opacity-90">
                      <span className="text-[#EA580C] font-bold">POS:</span>
                      <span className="font-medium">Cesena, Viale Europa 140 (km 2.4)</span>
                    </div>

                    <div id="callout-time" className="tabular-nums opacity-75">
                      11:42 · 14 OTT 2026
                    </div>
                  </div>

                </div>
              </div>

              {/* 4 Didascalie / Annotazioni Collegate */}
              <div className="lg:col-span-5 space-y-4">
                
                {/* Annotazione 1: Fonte */}
                <div className={`p-3.5 rounded-[4px] border-l-2 border-l-[#EA580C] border ${theme === 'dark' ? 'border-[#243044] bg-[#151F32]/60' : 'border-[#D9D3C7] bg-[#FFFFFF]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] font-bold px-1 rounded bg-[#EA580C] text-white">01</span>
                    <span className="font-heading text-xs font-bold uppercase tracking-wider">Fonte Consultabile</span>
                  </div>
                  <p className="font-serif text-xs leading-relaxed opacity-80">
                    L'origine dell'informazione è sempre tracciata (ente pubblico, comunicato stampa o segnalazione cittadina), mai anonima né opaca.
                  </p>
                </div>

                {/* Annotazione 2: Stato di Verifica */}
                <div className={`p-3.5 rounded-[4px] border-l-2 border-l-[#15803D] border ${theme === 'dark' ? 'border-[#243044] bg-[#151F32]/60' : 'border-[#D9D3C7] bg-[#FFFFFF]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] font-bold px-1 rounded bg-[#15803D] text-white">02</span>
                    <span className="font-heading text-xs font-bold uppercase tracking-wider">Stato di Verifica</span>
                  </div>
                  <p className="font-serif text-xs leading-relaxed opacity-80">
                    Distingue chiaramente ciò che è confermato ufficialmente da ciò che è ancora in fase di moderazione o da verificare sul campo.
                  </p>
                </div>

                {/* Annotazione 3: Posizione Precisa */}
                <div className={`p-3.5 rounded-[4px] border-l-2 border-l-[#0369A1] border ${theme === 'dark' ? 'border-[#243044] bg-[#151F32]/60' : 'border-[#D9D3C7] bg-[#FFFFFF]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] font-bold px-1 rounded bg-[#0369A1] text-white">03</span>
                    <span className="font-heading text-xs font-bold uppercase tracking-wider">Coordinate e Posizione</span>
                  </div>
                  <p className="font-serif text-xs leading-relaxed opacity-80">
                    Geolocalizzazione contestualizzata sul territorio di riferimento, senza allarmismi o raggio fittizio.
                  </p>
                </div>

                {/* Annotazione 4: Orario Tabulare */}
                <div className={`p-3.5 rounded-[4px] border-l-2 border-l-[#525866] border ${theme === 'dark' ? 'border-[#243044] bg-[#151F32]/60' : 'border-[#D9D3C7] bg-[#FFFFFF]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] font-bold px-1 rounded bg-[#525866] text-white">04</span>
                    <span className="font-heading text-xs font-bold uppercase tracking-wider">Timestamp Tabulare</span>
                  </div>
                  <p className="font-serif text-xs leading-relaxed opacity-80">
                    Orario preciso dell'evento con cifre tabulari per valutare all'istante l'attualità del dato.
                  </p>
                </div>

              </div>

            </div>
          </div>
        </section>

      </main>

      {/* Footer Tecnico Style Tile */}
      <footer className={`border-t py-8 px-6 font-mono text-xs text-center transition-colors ${theme === 'dark' ? 'border-[#243044] text-[#94A3B8]' : 'border-[#D9D3C7] text-[#525866]'}`}>
        <p>Sentinel Civico · Pagina di validazione Step 1 (/style) · In attesa di approvazione</p>
      </footer>

    </div>
  );
}
