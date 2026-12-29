import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin, Clock, ExternalLink, Share2, Heart, ShieldCheck, ChevronRight, ShieldAlert } from 'lucide-react';
import { SEVERITY_CONFIG } from '@/components/data/mockData';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import { resolveIncidentType } from '@/lib/incidentFilters';
import { incidentSourceUrl } from '@/lib/incidentSource';

const IncidentShareDialog = React.lazy(() => import('@/components/incidents/IncidentShareDialog'));

const safeFormatTimeAgo = (dateStr) => {
  try {
    if (!dateStr) return 'poco fa';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'poco fa';
    return formatDistanceToNow(d, { addSuffix: false, locale: it });
  } catch (e) {
    return 'poco fa';
  }
};

// Local, self-hosted editorial placeholder photos (Unsplash License).
// Keeping them in /public/stock avoids third-party requests before consent.
const HERO_PHOTO_BANKS = {
  crime: [
    '/stock/crime-1.jpg',
    '/stock/crime-2.jpg',
    '/stock/suspicious-1.jpg'
  ],
  accident: [
    '/stock/accident-1.jpg',
    '/stock/accident-2.jpg',
    '/stock/traffic-2.jpg'
  ],
  fire: [
    '/stock/fire-1.jpg',
    '/stock/fire-2.jpg',
    '/stock/other-1.jpg'
  ],
  traffic: [
    '/stock/traffic-1.jpg',
    '/stock/traffic-2.jpg',
    '/stock/accident-1.jpg'
  ],
  weather: [
    '/stock/weather-1.jpg',
    '/stock/fire-2.jpg',
    '/stock/traffic-1.jpg'
  ],
  suspicious: [
    '/stock/suspicious-1.jpg',
    '/stock/crime-2.jpg',
    '/stock/crime-1.jpg'
  ],
  other: [
    '/stock/other-1.jpg',
    '/stock/traffic-2.jpg'
  ]
};

const getProvenanceBadge = (incident) => {
  const src = String(incident?.source || '').toLowerCase();
  const label = incident?.source_label || incident?.source || '';

  if (src === 'community' || incident?.reported_by || incident?.is_community || label.toLowerCase().includes('segnalazione')) {
    return {
      type: 'community',
      label: 'Segnalazione Community',
      badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30'
    };
  }
  if (incident?.official_verified || incident?.verification_status === 'official' || src === 'official' || label.toLowerCase().includes('istituzional') || label.toLowerCase().includes('vigili')) {
    return {
      type: 'official',
      label: 'Istituzionale',
      badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    };
  }
  return {
    type: 'rss',
    label: label || 'Editoriale RSS',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30'
  };
};

const getLikedIncidentsFromStorage = () => {
  try {
    const raw = localStorage.getItem('sentinel_liked_incidents');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

const saveLikedIncidentsToStorage = (likedArray) => {
  try {
    localStorage.setItem('sentinel_liked_incidents', JSON.stringify(likedArray));
    window.dispatchEvent(new Event('sentinel_likes_updated'));
  } catch (e) {
    console.warn('Liked storage error:', e);
  }
};

export default function IncidentCard({ incident, distance, unread = false }) {
  const safeIncident = incident || {};
  const resolvedTypeKey = resolveIncidentType(safeIncident);
  const photoBank = HERO_PHOTO_BANKS[resolvedTypeKey] || HERO_PHOTO_BANKS.other;

  const [isLiked, setIsLiked] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Sync liked state with localStorage
  useEffect(() => {
    if (!incident) return;
    const currentLikes = getLikedIncidentsFromStorage();
    const exists = currentLikes.some(item => (typeof item === 'string' ? item === incident.id : item?.id === incident.id));
    setIsLiked(exists);
  }, [incident]);

  useEffect(() => {
    setPhotoIndex(0);
  }, [resolvedTypeKey, safeIncident.id]);

  if (!incident) return null;

  const severityKey = incident.severity && SEVERITY_CONFIG[incident.severity] ? incident.severity : 'medium';
  const severity = SEVERITY_CONFIG[severityKey];

  const toggleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const currentLikes = getLikedIncidentsFromStorage();
    let updatedLikes = [];

    const exists = currentLikes.some(item => (typeof item === 'string' ? item === incident.id : item?.id === incident.id));
    if (exists) {
      updatedLikes = currentLikes.filter(item => (typeof item === 'string' ? item !== incident.id : item?.id !== incident.id));
      setIsLiked(false);
    } else {
      updatedLikes = [incident, ...currentLikes];
      setIsLiked(true);
    }

    saveLikedIncidentsToStorage(updatedLikes);
  };

  const currentPhotoSrc = photoBank[photoIndex % photoBank.length];

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsShareOpen(true);
  };

  const formatDist = (km) => {
    if (km === null || km === undefined || isNaN(km)) return null;
    return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
  };

  const provenance = getProvenanceBadge(incident);
  const sourceUrl = incidentSourceUrl(incident);
  const detailUrl = createPageUrl('IncidentDetail') + `?id=${incident.id}`;

  return (
    <div className={`relative flex flex-col rounded-[24px] border overflow-hidden transition-all duration-300
                    bg-[#0d1017] hover:bg-[#121622] 
                    border-white/10 shadow-2xl hover:border-[#10b981]/50
                    border-l-4 ${severity.border} ${unread ? 'ring-2 ring-emerald-500/40' : ''}`}>
      
      {/* 1. Media Hero Banner */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#090d16] group">
        <img
          src={currentPhotoSrc}
          alt=""
          onError={() => {
            setPhotoIndex(prev => prev + 1);
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 brightness-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1017] via-black/20 to-transparent" />

        {/* Heart Like Button */}
        <button
          type="button"
          onClick={toggleLike}
          className={`absolute bottom-3 right-3 w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-all z-10
            ${isLiked ? 'bg-red-600 text-white scale-110' : 'bg-white/90 text-black hover:bg-white'}`}
          title={isLiked ? 'Rimuovi dai Preferiti' : 'Salva nei Preferiti'}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* 2. Content Body */}
      <div className="p-5 flex flex-col flex-1">
        
        {/* Source & Provenance Badge */}
        <div className="flex items-center gap-2 mb-2.5 flex-wrap">
          <span className={`inline-flex items-center gap-1 text-[11px] font-black border px-3 py-1 rounded-full uppercase tracking-wider ${provenance.badgeClass}`}>
            {provenance.type === 'official' ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> : provenance.type === 'community' ? <ShieldAlert className="w-3.5 h-3.5 text-purple-400" /> : <Clock className="w-3.5 h-3.5 text-blue-400" />}
            {provenance.label}
          </span>
          {incident.verification_status && (
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/10">
              {incident.verification_status}
            </span>
          )}
        </div>

        {/* Big Bold Headline */}
        <Link to={createPageUrl('IncidentDetail') + `?id=${incident.id}`} className="block group mb-2">
          <h2 className="text-xl font-extrabold text-white leading-tight group-hover:text-[#10b981] transition-colors">
            {incident.title}
          </h2>
        </Link>

        {/* Time Ago & Location Sub-headline */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white/60 mb-3">
          <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-amber-400 font-bold">{safeFormatTimeAgo(incident.created_date)} fa</span>
          <span className="text-white/30">•</span>
          <MapPin className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
          <span className="truncate text-white/80 font-bold">{incident.address || incident.city || 'Italia'}</span>
          {formatDist(distance) && (
            <>
              <span className="text-white/30">•</span>
              <span className="text-[#10b981] font-black bg-[#10b981]/15 px-2 py-0.5 rounded text-[11px]">
                {formatDist(distance)}
              </span>
            </>
          )}
        </div>

        {/* Short Description Snippet */}
        <p className="text-xs text-white/70 leading-relaxed line-clamp-3 mb-4">
          {incident.description || 'Monitoraggio perimetrale attivo ed in aggiornamento continuo dalle fonti di zona.'}
        </p>

        {/* 3. Action Bar */}
        <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
          
          <div className="flex items-center gap-2">
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-xl transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Fonte
              </a>
            ) : (
              <Link
                to={detailUrl}
                title="Apri il dettaglio per consultare la fonte"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-xl transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Fonte
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white/90 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl transition-colors border border-white/15"
            >
              <Share2 className="w-3.5 h-3.5" />
              Condividi
            </button>

            <Link
              to={createPageUrl('IncidentDetail') + `?id=${incident.id}`}
              className="inline-flex items-center gap-0.5 text-white/60 hover:text-[#10b981] font-bold transition-colors text-[11px] ml-1"
            >
              Dettagli <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

      </div>

      {isShareOpen && (
        <React.Suspense fallback={null}>
          <IncidentShareDialog
            incident={incident}
            imageUrl={currentPhotoSrc}
            open={isShareOpen}
            onOpenChange={setIsShareOpen}
          />
        </React.Suspense>
      )}
    </div>
  );
}
