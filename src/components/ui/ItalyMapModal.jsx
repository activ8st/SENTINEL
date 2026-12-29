import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, X } from 'lucide-react';
import Map, { Marker, NavigationControl } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useLanguageTheme } from '@/context/LanguageThemeContext';
import { useCookieConsent } from '@/context/CookieConsentContext';

export default function ItalyMapModal({ isOpen, onClose }) {
  const { lang } = useLanguageTheme();
  const { mapsConsent, grantMaps } = useCookieConsent();
  const isEn = lang === 'en';
  const mapboxToken = String(import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || '').trim();
  const canRenderMap = mapsConsent && Boolean(mapboxToken);
  const mapRef = useRef(null);

  // ESC Key Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const add3DBuildingsLayer = () => {
    if (!mapRef.current) return;
    const map = mapRef.current.getMap();
    if (!map) return;

    if (map.getLayer('3d-buildings')) return;

    const layers = map.getStyle().layers;
    let labelLayerId;
    for (let i = 0; i < layers.length; i++) {
      if (layers[i].type === 'symbol' && layers[i].layout && layers[i].layout['text-field']) {
        labelLayerId = layers[i].id;
        break;
      }
    }

    try {
      map.addLayer(
        {
          id: '3d-buildings',
          source: 'composite',
          'source-layer': 'building',
          filter: ['==', 'extrude', 'true'],
          type: 'fill-extrusion',
          minzoom: 11,
          paint: {
            'fill-extrusion-color': '#111622',
            'fill-extrusion-height': [
              'interpolate',
              ['linear'],
              ['zoom'],
              11,
              0,
              15.05,
              ['get', 'height']
            ],
            'fill-extrusion-base': [
              'interpolate',
              ['linear'],
              ['zoom'],
              11,
              0,
              15.05,
              ['get', 'min_height']
            ],
            'fill-extrusion-opacity': 0.75
          }
        },
        labelLayerId
      );
    } catch (e) {
      console.warn("3D buildings layer add warning:", e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505]/95 backdrop-blur-3xl animate-in fade-in duration-500 font-sans select-none" style={{ fontFamily: "'Funnel Display', sans-serif" }}>
      
      {/* Touch-Friendly Close Button "X" */}
      <button 
        onClick={onClose}
        type="button"
        aria-label="Chiudi mappa 3D"
        className="absolute top-5 right-5 sm:top-6 sm:right-6 w-10 h-10 bg-white/10 hover:bg-white/20 active:scale-90 rounded-full flex items-center justify-center text-white transition-all z-[70] border border-white/20 shadow-2xl"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Dynamic Header */}
      <div className={`absolute top-6 sm:top-8 text-center z-[60] px-4 ${canRenderMap ? 'pointer-events-none' : 'pointer-events-auto'}`}>
        <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight mb-1 drop-shadow-2xl">
          {isEn ? '3D Map Preview' : 'Anteprima Mappa 3D'}
        </h2>
        <p className="text-emerald-400 text-xs md:text-sm font-semibold">
          {isEn ? 'Interactive Mapbox demo — Milan' : 'Demo interattiva Mapbox — Milano'}
        </p>
      </div>

      {/* Map Container with Locked 3D Camera */}
      <div className="w-full h-full relative z-50">
        <div className="absolute inset-0 z-10 pointer-events-none shadow-[inset_0_0_150px_rgba(5,5,5,1)]" />

        {canRenderMap ? (
          <Map
            ref={mapRef}
            mapboxAccessToken={mapboxToken}
            initialViewState={{
              longitude: 9.1899,
              latitude: 45.4642,
              zoom: 12.8,
              pitch: 48,
              bearing: -15
            }}
            onLoad={add3DBuildingsLayer}
            minPitch={40}
            maxPitch={55}
            minZoom={10}
            maxZoom={17}
            mapStyle="mapbox://styles/mapbox/dark-v11"
            style={{ width: '100%', height: '100%' }}
            interactive={true}
            dragPan={true}
            reuseMaps
          >
            <NavigationControl position="top-right" showCompass={true} />

            {/* Demo markers */}
            <Marker latitude={45.4849} longitude={9.1899} anchor="center">
              <div className="w-10 h-10 rounded-full bg-[#0d1017]/95 border-2 border-white/30 shadow-2xl flex items-center justify-center text-lg">
                <span aria-hidden="true">🚨</span>
              </div>
            </Marker>

            <Marker latitude={45.4642} longitude={9.1900} anchor="center">
              <div className="w-10 h-10 rounded-full bg-[#0d1017]/95 border-2 border-white/30 shadow-2xl flex items-center justify-center text-lg">
                <span aria-hidden="true">🚗</span>
              </div>
            </Marker>

            <Marker latitude={45.4510} longitude={9.1740} anchor="center">
              <div className="w-10 h-10 rounded-full bg-[#0d1017]/95 border-2 border-white/30 shadow-2xl flex items-center justify-center text-lg">
                <span aria-hidden="true">🔥</span>
              </div>
            </Marker>
          </Map>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-6 pt-28 pb-28">
            <div className="max-w-md rounded-3xl border border-white/15 bg-[#0c0e14]/95 p-6 text-center text-white shadow-2xl">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#10b981]/30 bg-[#10b981]/10 text-[#10b981]">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-base sm:text-lg font-bold">
                {isEn ? 'Interactive map disabled' : 'Mappa interattiva disattivata'}
              </h3>
              {!mapboxToken ? (
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/60">
                  {isEn
                    ? 'The map is not configured in this environment.'
                    : 'La mappa non è configurata in questo ambiente.'}
                </p>
              ) : (
                <>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/60">
                    {isEn
                      ? 'This demo uses Mapbox (servers in the USA). Loading it sends your IP address and technical browsing data to Mapbox. Without your consent no request is made.'
                      : 'Questa demo usa Mapbox (server negli USA). Caricandola il browser invierà a Mapbox il tuo indirizzo IP e dati tecnici di navigazione. Senza consenso nessuna richiesta viene inviata.'}
                  </p>
                  <button
                    type="button"
                    onClick={grantMaps}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#10b981] hover:bg-[#059669] px-4 py-2.5 text-xs font-bold text-black transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    {isEn ? 'Load interactive map (accept Mapbox)' : 'Carica mappa interattiva (accetto Mapbox)'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Floating Bar */}
      <div className="absolute bottom-6 z-[60] bg-[#0c0e14]/90 backdrop-blur-md border border-[#10b981]/50 px-5 py-3 rounded-full flex items-center gap-3 shadow-2xl">
        <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse" />
        <span className="text-xs font-bold text-white">
          {isEn ? 'Live events map' : 'Mappa eventi live'}
        </span>
        <Link
          to="/MapView"
          onClick={onClose}
          className="ml-2 bg-[#10b981] hover:bg-[#059669] text-black text-xs font-extrabold px-4 py-1.5 rounded-full transition-all hover:scale-105"
        >
          {isEn ? 'Explore Live Map' : 'Esplora Mappa Live'}
        </Link>
      </div>

    </div>
  );
}
