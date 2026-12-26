import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import IncidentCard from '@/components/incidents/IncidentCard';
import { TYPE_CONFIG } from '@/components/data/mockData';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, Navigation, RefreshCw, X, Check } from 'lucide-react';
import ReportIncidentModal from '@/components/incidents/ReportIncidentModal';
import IncidentMap from '@/components/incidents/IncidentMap';
import { syncSentinelFeedsPermanently, getPersistentIncidents } from '@/lib/liveSyncEngine';
import {
  AREA_RADIUS_PRESETS,
  MAX_AREA_RADIUS_KM,
  MIN_AREA_RADIUS_KM,
  loadAreaFilter,
  saveAreaFilter,
  subscribeAreaFilter,
} from '@/lib/areaFilter';
import { hasMappableIncidentLocation, hasPreciseIncidentLocation } from '@/lib/incidentLocation';
import { filterIncidents, DEFAULT_INCIDENT_FILTER_HOURS } from '@/lib/incidentFilters';

const DEFAULT_LOC = { lat: 45.4642, lng: 9.1900 };
const NATIONAL_CENTER = [42.5, 12.5];
const NATIONAL_ZOOM = 5.0;
const MAP_TIME_STORAGE_KEY = 'sentinelMapTimeHoursV7';

const zoomForRadius = (radiusKm) => {
  const safeRadius = Math.max(1, Number(radiusKm) || 1);
  return Math.max(3, Math.min(14.5, 14.5 - Math.log2(safeRadius)));
};

const TIME_WINDOWS = [
  ...Array.from({ length: 8 }, (_, index) => ({
    hours: (index + 1) * 3,
    label: `Ultime ${(index + 1) * 3} ore`,
  })),
  ...Array.from({ length: 13 }, (_, index) => ({
    hours: (index + 2) * 24,
    label: `Ultimi ${index + 2} giorni`,
  })),
];

export default function MapView() {
  const [location, setLocation] = useState(DEFAULT_LOC);
  const [userGpsActive, setUserGpsActive] = useState(false);
  const [mapCenter, setMapCenter] = useState(NATIONAL_CENTER);
  const [activeTypes, setActiveTypes] = useState(Object.keys(TYPE_CONFIG));
  const [selectedHours, setSelectedHours] = useState(() => {
    const saved = Number(localStorage.getItem(MAP_TIME_STORAGE_KEY));
    return TIME_WINDOWS.some(window => window.hours === saved) ? saved : DEFAULT_INCIDENT_FILTER_HOURS;
  });
  const [radius, setRadius] = useState(() => loadAreaFilter().radius);
  const [useRadius, setUseRadius] = useState(() => loadAreaFilter().enabled);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [refreshingNews, setRefreshingNews] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useEffect(() => {
    saveAreaFilter(useRadius, radius);
  }, [useRadius, radius]);

  useEffect(() => subscribeAreaFilter(next => {
    setUseRadius(next.enabled);
    setRadius(next.radius);
  }), []);

  useEffect(() => {
    localStorage.setItem(MAP_TIME_STORAGE_KEY, String(selectedHours));
  }, [selectedHours]);

  const radiusFilterActive = useRadius && userGpsActive;

  // 1. Instant High-Accuracy GPS Triangulation
  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(userLoc);
        setUserGpsActive(true);
      },
      (err) => {
        console.warn("GPS Location error fallback:", err);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }, []);

  // Keep the map aligned with the active mode: national overview unless the
  // user explicitly enables the GPS radius filter.
  useEffect(() => {
    if (radiusFilterActive) {
      setMapCenter([location.lat, location.lng]);
    } else {
      setMapCenter(NATIONAL_CENTER);
    }
  }, [radiusFilterActive, location]);

  // Live Query from TanStack Query
  const { data: rawLiveIncidents = [], refetch, isFetching } = useQuery({
    queryKey: ['incidents-live'],
    queryFn: async () => {
      return await syncSentinelFeedsPermanently();
    },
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
      activeTypes,
      selectedHours,
      useRadius,
      radius,
      userLocation: location,
      hasUserLocation: userGpsActive,
    });
  }, [baseIncidents, activeTypes, selectedHours, useRadius, radius, location, userGpsActive]);

  const mappedIncidents = useMemo(
    () => filteredIncidents.filter(hasMappableIncidentLocation),
    [filteredIncidents]
  );
  const preciseIncidentsCount = useMemo(
    () => mappedIncidents.filter(hasPreciseIncidentLocation).length,
    [mappedIncidents]
  );

  useEffect(() => {
    if (selectedIncident && !mappedIncidents.some(item => String(item.id) === String(selectedIncident.id))) {
      setSelectedIncident(null);
    }
  }, [mappedIncidents, selectedIncident]);

  const handleRefresh = async () => {
    setRefreshingNews(true);
    await refetch();
    setRefreshingNews(false);
  };

  const handleRecenterUser = () => {
    if (radiusFilterActive) {
      setMapCenter([location.lat, location.lng]);
    } else {
      setMapCenter(NATIONAL_CENTER);
    }
  };

  const resetFilters = () => {
    setActiveTypes(Object.keys(TYPE_CONFIG));
    setSelectedHours(DEFAULT_INCIDENT_FILTER_HOURS);
    setUseRadius(false);
    setRadius(MIN_AREA_RADIUS_KM);
  };

  const categoryFiltersCount = Object.keys(TYPE_CONFIG).length - activeTypes.length;
  const hasActiveFilters = categoryFiltersCount > 0 || useRadius || selectedHours !== DEFAULT_INCIDENT_FILTER_HOURS;
  const approximateCount = mappedIncidents.length - preciseIncidentsCount;
  const unmappedCount = filteredIncidents.length - mappedIncidents.length;
  const mapZoom = radiusFilterActive ? zoomForRadius(radius) : NATIONAL_ZOOM;

  return (
    <div style={{ position: 'relative', width: '100%', height: 'calc(100vh - 64px)', minHeight: '500px' }} className="bg-[#05070a] overflow-hidden">
      
      {/* 1. Top Floating Controls Bar */}
      <div className="absolute top-4 inset-x-4 z-30 max-w-sm mx-auto flex items-center justify-between gap-2 pointer-events-none">
        
        {/* Left: GPS & Time Selector */}
        <div className="pointer-events-auto flex items-center gap-2 bg-[#0d1017]/90 backdrop-blur-md p-1.5 px-3 rounded-full border border-white/15 shadow-2xl">
          <button
            onClick={handleRecenterUser}
            title={radiusFilterActive ? 'Centra sulla tua zona' : 'Mostra tutti gli eventi sulla mappa'}
            className="flex items-center gap-1.5 text-xs font-bold text-[#10b981] hover:text-emerald-300 transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 fill-current" />
            <span>{radiusFilterActive ? 'La tua zona' : 'Tutta Italia'}</span>
          </button>
          
          <span className="text-white/20">•</span>

          <select
            value={selectedHours}
            onChange={(e) => setSelectedHours(Number(e.target.value))}
            className="bg-transparent text-white font-bold text-xs outline-none cursor-pointer"
          >
            {TIME_WINDOWS.map(tw => (
              <option key={tw.hours} value={tw.hours} className="bg-black text-white">
                {tw.label}
              </option>
            ))}
          </select>
        </div>

        {/* Right: Action Buttons */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          <Button
            size="icon"
            onClick={() => setShowFilters(true)}
            aria-label={`Filtri${hasActiveFilters ? ', filtri attivi' : ''}`}
            className={`relative border rounded-full w-8 h-8 shadow-2xl ${hasActiveFilters ? 'bg-[#10b981] hover:bg-emerald-400 text-black border-[#10b981]' : 'bg-[#0d1017]/90 hover:bg-[#141721] text-white border-white/15'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {categoryFiltersCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] font-black text-black">
                {categoryFiltersCount}
              </span>
            )}
          </Button>

          <Button
            size="icon"
            onClick={handleRefresh}
            disabled={refreshingNews || isFetching}
            className="bg-[#0d1017]/90 hover:bg-[#141721] text-white border border-white/15 rounded-full w-8 h-8 shadow-2xl"
          >
            <RefreshCw className={`w-4 h-4 ${refreshingNews || isFetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>

      </div>

      {/* 1b. Map cohesion status / empty-filter hint */}
      {mappedIncidents.length > 0 ? (
        <div className="pointer-events-none absolute left-1/2 top-[4.25rem] z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#0d1017]/85 px-3 py-1 text-[11px] font-bold text-white/75 shadow-xl backdrop-blur-md">
          {mappedIncidents.length} eventi sulla mappa
          {approximateCount > 0 && (
            <span className="text-amber-300"> · {approximateCount} approssimativi</span>
          )}
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 pt-24">
          <div className="pointer-events-auto max-w-xs rounded-2xl border border-white/10 bg-[#0d1017]/95 p-4 text-center shadow-2xl backdrop-blur-md">
            <p className="text-sm font-bold text-white">
              {filteredIncidents.length === 0
                ? 'Nessun evento nel filtro attuale'
                : 'Nessun evento con coordinate sulla mappa'}
            </p>
            <p className="mt-1 text-xs text-white/50">
              {filteredIncidents.length === 0
                ? 'Modifica l’intervallo temporale o i filtri per allineare mappa e feed.'
                : 'Gli eventi presenti nel feed non hanno coordinate disponibili.'}
            </p>
            <Button
              size="sm"
              onClick={resetFilters}
              className="mt-3 h-8 rounded-full bg-[#10b981] px-4 text-xs font-bold text-black hover:bg-emerald-400"
            >
              Mostra tutti gli eventi
            </Button>
          </div>
        </div>
      )}

      {/* 2. Full-Screen 3D Map View Container */}
      <div style={{ width: '100%', height: '100%', minHeight: '500px' }}>
        <IncidentMap
          incidents={mappedIncidents}
          center={mapCenter}
          userLocation={userGpsActive ? location : null}
          zoom={mapZoom}
          showRadius={radiusFilterActive}
          radiusKm={radius}
          frameUserRadius={radiusFilterActive}
          height="100%"
          onIncidentClick={(inc) => {
            setSelectedIncident(inc);
            setMapCenter([inc.latitude, inc.longitude]);
          }}
        />
      </div>

      {/* 3. Responsive Incident Card Popup Panel (Desktop: Bottom-Right Floating Panel / Mobile: Bottom Drawer) */}
      <AnimatePresence>
        {selectedIncident && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="absolute z-30 md:bottom-6 md:right-6 md:left-auto md:max-w-md w-full bottom-0 inset-x-0 p-3 md:p-0"
          >
            <div className="relative shadow-2xl">
              <button
                type="button"
                onClick={() => setSelectedIncident(null)}
                className="absolute -top-3 right-3 w-8 h-8 rounded-full bg-black border border-white/20 text-white flex items-center justify-center shadow-2xl z-40 hover:bg-slate-900 transition-transform hover:scale-110"
              >
                <X className="w-4 h-4" />
              </button>
              <IncidentCard incident={selectedIncident} distance={selectedIncident.distance} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Filters Sheet */}
      <Sheet open={showFilters} onOpenChange={setShowFilters}>
        <SheetContent side="bottom" className="rounded-t-3xl bg-[#0b0e14] border-white/10 text-white max-h-[80vh] overflow-y-auto [&>button]:right-5 [&>button]:top-5 [&>button]:z-20 [&>button]:flex [&>button]:h-9 [&>button]:w-9 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:border [&>button]:border-white/20 [&>button]:bg-[#151923]">
          <SheetHeader className="border-b border-white/10 pb-4 pr-24">
            <SheetTitle className="flex items-center justify-between text-base font-bold text-white">
              <span>Filtri Mappa 3D</span>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-9 rounded-md px-3 text-xs font-bold text-[#10b981] hover:bg-[#10b981]/10"
              >
                Resetta
              </button>
            </SheetTitle>
          </SheetHeader>

          <div className="py-4 space-y-6">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-white/60">
              <span className="font-bold text-white">{mappedIncidents.length}</span> eventi visibili sulla mappa
              {approximateCount > 0 && (
                <span> · <span className="font-bold text-amber-300">{approximateCount}</span> con posizione comunale approssimativa</span>
              )}
              {unmappedCount > 0 && <span> · {unmappedCount} senza coordinate</span>}
            </div>
            <div>
              <button
                type="button"
                onClick={() => setUseRadius(prev => !prev)}
                role="switch"
                aria-checked={useRadius}
                className={`relative z-10 flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 text-left transition-colors ${useRadius ? 'border-[#10b981]/50 bg-[#10b981]/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'}`}
              >
                <span className="text-xs font-semibold text-white/70">Filtro area GPS</span>
                <span className={`flex items-center gap-3 text-xs font-bold ${useRadius ? 'text-[#10b981]' : 'text-white/50'}`}>
                  {useRadius ? `Entro ${radius} km` : 'Disattivato'}
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${useRadius ? 'border-[#10b981] bg-[#10b981] text-black' : 'border-white/35 bg-black/20 text-transparent'}`}>
                    <Check className="h-5 w-5" />
                  </span>
                </span>
              </button>
              {useRadius && !userGpsActive && (
                <p className="mb-2 text-[11px] text-amber-300/80">Il filtro si applica appena il browser rileva la tua posizione.</p>
              )}
              {useRadius && (
                <div className="pt-2 px-1">
                  <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {AREA_RADIUS_PRESETS.map(km => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => { setRadius(km); setUseRadius(true); }}
                        className={`min-h-9 rounded-lg border px-2 text-xs font-bold ${radius === km ? 'border-[#10b981] bg-[#10b981] text-black' : 'border-white/15 bg-white/5 text-white/70'}`}
                      >
                        {km} km
                      </button>
                    ))}
                  </div>
                  <Slider
                    value={[radius]}
                    min={MIN_AREA_RADIUS_KM}
                    max={MAX_AREA_RADIUS_KM}
                    step={1}
                    onValueChange={([val]) => setRadius(val)}
                  />
                  <div className="flex justify-between text-[10px] text-white/40 mt-2">
                    <span>{MIN_AREA_RADIUS_KM} km</span>
                    <span className="text-[#10b981] font-bold">{radius} km</span>
                    <span>{MAX_AREA_RADIUS_KM} km</span>
                  </div>
                  <label className="mt-3 flex min-h-11 items-center gap-3 rounded-lg border border-white/15 bg-white/[0.03] px-3">
                    <span className="flex-1 text-xs font-semibold text-white/70">Raggio personalizzato</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={MIN_AREA_RADIUS_KM}
                      max={MAX_AREA_RADIUS_KM}
                      step={1}
                      value={radius}
                      onChange={event => {
                        const value = Number(event.target.value);
                        if (Number.isFinite(value)) {
                          setRadius(Math.min(MAX_AREA_RADIUS_KM, Math.max(MIN_AREA_RADIUS_KM, value)));
                          setUseRadius(true);
                        }
                      }}
                      aria-label="Raggio personalizzato in chilometri"
                      className="h-8 w-24 rounded-md border border-white/20 bg-black/30 px-2 text-right text-sm font-bold text-[#10b981] outline-none focus:border-[#10b981]"
                    />
                    <span className="text-xs font-bold text-white/50">km</span>
                  </label>
                </div>
              )}
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-white/70">Tipo incidente</span>
                <button
                  type="button"
                  onClick={() => setActiveTypes(activeTypes.length === Object.keys(TYPE_CONFIG).length ? [] : Object.keys(TYPE_CONFIG))}
                  className="text-xs font-bold text-[#10b981]"
                >
                  {activeTypes.length === Object.keys(TYPE_CONFIG).length ? 'Deseleziona tutti' : 'Seleziona tutti'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(TYPE_CONFIG).map(([key, config]) => {
                  const active = activeTypes.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveTypes(current => current.includes(key) ? current.filter(type => type !== key) : [...current, key])}
                      className={`flex min-h-12 items-center gap-2 rounded-lg border px-3 text-left text-xs font-bold ${active ? 'border-[#10b981]/50 bg-[#10b981]/10 text-white' : 'border-white/10 bg-white/[0.03] text-white/40'}`}
                    >
                      <span className="text-base">{config.emoji}</span>
                      <span>{config.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <ReportIncidentModal 
        isOpen={isReportModalOpen} 
        onClose={() => setIsReportModalOpen(false)} 
        userLocation={userGpsActive ? location : null}
      />
    </div>
  );
}
