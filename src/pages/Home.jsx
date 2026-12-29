import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import IncidentCard from '@/components/incidents/IncidentCard';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, ChevronDown, Radio, ShieldCheck, Sparkles, Clock3, MapPin } from 'lucide-react';
import ReportIncidentModal from '@/components/incidents/ReportIncidentModal';
import { syncSentinelFeedsPermanently, getPersistentIncidents } from '@/lib/liveSyncEngine';
import { loadAreaFilter, subscribeAreaFilter } from '@/lib/areaFilter';
import { filterIncidents, DEFAULT_INCIDENT_FILTER_HOURS } from '@/lib/incidentFilters';
import { usePageSeo } from '@/lib/seo';

const DEFAULT_LOC = { lat: 45.4642, lng: 9.1900 };

const TIME_WINDOWS = [
  ...Array.from({ length: 8 }, (_, index) => ({ hours: (index + 1) * 3, label: `Ultime ${(index + 1) * 3} ore` })),
  ...Array.from({ length: 13 }, (_, index) => ({ hours: (index + 2) * 24, label: `Ultimi ${index + 2} giorni` })),
];

const geolocationErrorMessage = (error) => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return 'Geolocalizzazione non supportata da questo browser.';
  }
  if (error?.code === 1) {
    return 'Accesso alla posizione negato. Abilita la posizione per questo sito nelle impostazioni del browser e riprova.';
  }
  if (error?.code === 2) {
    return 'Posizione non disponibile. Controlla GPS o connessione e riprova.';
  }
  if (error?.code === 3) {
    return 'Tempo scaduto durante il rilevamento della posizione. Riprova.';
  }
  return 'Impossibile rilevare la posizione. Controlla i permessi del browser e riprova.';
};

const GEOLOCATION_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 60000,
};

export default function Home() {
  usePageSeo({
    title: 'App live — Sentinel | Mappa e feed eventi in Italia',
    description: 'Consulta il feed degli eventi locali e la mappa interattiva di Sentinel in tutta Italia, con fonti consultabili e stato di verifica.',
    path: '/Home',
  });

  const [userLocation, setUserLocation] = useState(DEFAULT_LOC);
  const [hasUserLocation, setHasUserLocation] = useState(false);
  const [locationStatus, setLocationStatus] = useState('idle');
  const [locationMessage, setLocationMessage] = useState('');
  const [selectedHours, setSelectedHours] = useState(DEFAULT_INCIDENT_FILTER_HOURS);
  const [sortMode, setSortMode] = useState(() => localStorage.getItem('sentinelFeedSort') === 'distance' ? 'distance' : 'recent');
  const [radius, setRadius] = useState(() => loadAreaFilter().radius);
  const [useRadius, setUseRadius] = useState(() => loadAreaFilter().enabled);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [refreshingNews, setRefreshingNews] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const locationRequestId = useRef(0);
  
  // Instagram / X Infinite Scroll Limit State
  const [displayLimit, setDisplayLimit] = useState(15);
  const loaderRef = useRef(null);

  // 1. Instant GPS Position Triangulation
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationStatus('unavailable');
      setLocationMessage(geolocationErrorMessage({ code: 0 }));
      setSortMode('recent');
      return;
    }

    const requestId = ++locationRequestId.current;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (locationRequestId.current !== requestId) return;
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setHasUserLocation(true);
        setLocationStatus('ready');
        setLocationMessage('');
      },
      (error) => {
        if (locationRequestId.current !== requestId) return;
        setLocationStatus('error');
        setLocationMessage(geolocationErrorMessage(error));
        setSortMode('recent');
      },
      GEOLOCATION_OPTIONS
    );
  }, []);

  const handleSortByDistance = () => {
    if (hasUserLocation) {
      setSortMode('distance');
      setLocationMessage('');
      return;
    }

    if (!navigator.geolocation) {
      setLocationStatus('unavailable');
      setLocationMessage(geolocationErrorMessage({ code: 0 }));
      setSortMode('recent');
      return;
    }

    setLocationStatus('loading');
    setLocationMessage('');
    const requestId = ++locationRequestId.current;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (locationRequestId.current !== requestId) return;
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setHasUserLocation(true);
        setLocationStatus('ready');
        setLocationMessage('');
        setSortMode('distance');
      },
      (error) => {
        if (locationRequestId.current !== requestId) return;
        setLocationStatus('error');
        setLocationMessage(geolocationErrorMessage(error));
        setSortMode('recent');
      },
      GEOLOCATION_OPTIONS
    );
  };

  useEffect(() => subscribeAreaFilter(next => {
    setUseRadius(next.enabled);
    setRadius(next.radius);
  }), []);

  useEffect(() => {
    localStorage.setItem('sentinelFeedSort', sortMode);
    setDisplayLimit(15);
  }, [sortMode]);

  // 2. Query Live Feeds with TanStack Query (15s auto-refresh)
  const { data: rawLiveIncidents = [], refetch, isFetching } = useQuery({
    queryKey: ['incidents-live'],
    queryFn: async () => {
      return await syncSentinelFeedsPermanently();
    },
    initialData: () => getPersistentIncidents(),
    staleTime: 15000,
    refetchInterval: 15000,
  });

  const baseIncidents = useMemo(() => {
    if (Array.isArray(rawLiveIncidents) && rawLiveIncidents.length > 0) {
      return rawLiveIncidents;
    }
    return getPersistentIncidents();
  }, [rawLiveIncidents]);

  const filteredIncidents = useMemo(() => {
    return filterIncidents(baseIncidents, {
      selectedHours,
      useRadius,
      radius,
      userLocation,
      hasUserLocation,
      sortMode,
    });
  }, [baseIncidents, selectedHours, useRadius, radius, userLocation, hasUserLocation, sortMode]);

  useEffect(() => {
    setDisplayLimit(15);
  }, [selectedHours, useRadius, radius]);

  // Visible items limited by displayLimit for infinite scroll
  const visibleIncidents = useMemo(() => {
    return filteredIncidents.slice(0, displayLimit);
  }, [filteredIncidents, displayLimit]);

  const hasMoreItems = displayLimit < filteredIncidents.length;

  // Instagram / X IntersectionObserver for Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreItems) {
          setDisplayLimit(prev => Math.min(prev + 15, filteredIncidents.length));
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => {
      if (loaderRef.current) observer.unobserve(loaderRef.current);
    };
  }, [hasMoreItems, filteredIncidents.length]);

  const handleRefresh = async () => {
    setRefreshingNews(true);
    const freshData = await refetch();
    setRefreshingNews(false);
    const count = freshData.data ? freshData.data.length : filteredIncidents.length;
    
    setToastMessage(`Radar Sincronizzato in Tempo Reale! ${count} allarmi attivi.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="min-h-screen bg-[#05070a] text-white pb-24 select-none">
      
      {/* Toast Notification Bar */}
      {toastMessage && (
        <div className="fixed top-20 inset-x-4 z-50 max-w-md mx-auto bg-[#10b981] text-black font-extrabold text-xs px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 fill-current" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Top Floating Header Controls */}
      <header className="sticky top-0 z-40 bg-[#05070a]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-black px-3 py-1.5 rounded-full">
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              {useRadius && hasUserLocation ? `Entro ${radius} km` : 'Tutta Italia'}
            </span>

            <span className="text-white/20 text-xs">•</span>

            <div className="relative">
              <select
                value={selectedHours}
                onChange={(e) => {
                  setSelectedHours(Number(e.target.value));
                  setDisplayLimit(15);
                }}
                className="bg-[#0d1017] text-white font-bold text-xs px-3 py-1.5 pr-7 rounded-full border border-white/15 outline-none cursor-pointer appearance-none hover:border-[#10b981]"
              >
                {TIME_WINDOWS.map(tw => (
                  <option key={tw.hours} value={tw.hours} className="bg-black text-white">
                    {tw.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-white/60 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="icon"
              onClick={handleRefresh}
              disabled={refreshingNews || isFetching}
              className="bg-[#0d1017] hover:bg-[#141721] text-white border border-white/15 rounded-full w-9 h-9 shadow-lg"
              title="Aggiorna Live Feed"
            >
              <RefreshCw className={`w-4 h-4 ${refreshingNews || isFetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>

        </div>
      </header>

      {/* Main Single Column Live Feed Stream */}
      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        
        {/* Active Counter Header */}
        <div className="flex items-center justify-between text-xs font-bold text-white/50 px-1">
          <span>{filteredIncidents.length} eventi attivi nel radar</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            5 Hubs Coperti
          </span>
        </div>

        <div
          role="group"
          aria-label="Ordina eventi"
          className="grid h-11 grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#0d1017] p-1"
        >
          <button
            type="button"
            aria-pressed={sortMode === 'recent'}
            onClick={() => setSortMode('recent')}
            className={`flex min-w-0 items-center justify-center gap-2 rounded-md px-3 text-xs font-bold transition-colors ${sortMode === 'recent' ? 'bg-[#10b981] text-black' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
          >
            <Clock3 className="h-4 w-4 shrink-0" />
            <span>Più recenti</span>
          </button>
          <button
            type="button"
            aria-pressed={sortMode === 'distance'}
            disabled={locationStatus === 'loading'}
            title="Ordina per distanza dalla tua posizione"
            onClick={handleSortByDistance}
            className={`flex min-w-0 items-center justify-center gap-2 rounded-md px-3 text-xs font-bold transition-colors disabled:cursor-wait disabled:opacity-70 ${sortMode === 'distance' ? 'bg-[#10b981] text-black' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
          >
            <MapPin className="h-4 w-4 shrink-0" />
            <span>{locationStatus === 'loading' ? 'Rilevo posizione…' : 'Più vicini'}</span>
          </button>
        </div>

        {locationMessage && sortMode !== 'distance' && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] font-semibold leading-relaxed text-amber-200"
          >
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span className="flex-1">{locationMessage}</span>
            {locationStatus !== 'loading' && (
              <button
                type="button"
                onClick={handleSortByDistance}
                className="shrink-0 font-bold text-[#10b981] hover:text-emerald-300"
              >
                Riprova
              </button>
            )}
          </div>
        )}

        {/* Incident Cards Stream */}
        {visibleIncidents.map((incident) => (
          <IncidentCard
            key={incident.id}
            incident={incident}
            distance={incident.distance}
          />
        ))}

        {/* Infinite Scroll Bottom Loader Anchor */}
        <div ref={loaderRef} className="py-6 text-center">
          {hasMoreItems ? (
            <button
              onClick={() => setDisplayLimit(prev => Math.min(prev + 15, filteredIncidents.length))}
              className="inline-flex items-center gap-2 text-xs font-extrabold text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/30 px-6 py-2.5 rounded-full hover:bg-[#10b981]/20 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Carica Altri Eventi Live...
            </button>
          ) : (
            <p className="text-xs text-white/40 font-semibold">
              ✓ Hai raggiunto la fine del radar live per gli hub attivi.
            </p>
          )}
        </div>

      </main>

      <ReportIncidentModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        userLocation={userLocation}
      />
    </div>
  );
}
