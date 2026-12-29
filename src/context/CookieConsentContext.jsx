import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const CONSENT_STORAGE_KEY = 'sentinel_cookie_consent_v2';
export const CONSENT_VERSION = 2;
const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

// Obsolete keys that may still exist in older browsers. Contact and waitlist
// data are no longer stored client-side.
const LEGACY_STORAGE_KEYS = [
  'sentinel_gdpr_consent',
  'sentinel_contact_messages',
  'sentinel_waitlist_signups',
];

const readStoredConsent = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== CONSENT_VERSION) return null;
    if (typeof parsed.maps !== 'boolean' || !parsed.decidedAt) return null;
    const decidedAt = new Date(parsed.decidedAt).getTime();
    if (!Number.isFinite(decidedAt) || Date.now() - decidedAt > CONSENT_MAX_AGE_MS) return null;
    return {
      version: CONSENT_VERSION,
      necessary: true,
      maps: parsed.maps,
      decidedAt: parsed.decidedAt,
      updatedAt: parsed.updatedAt || parsed.decidedAt,
    };
  } catch {
    return null;
  }
};

const CookieConsentContext = createContext(null);

export function CookieConsentProvider({ children }) {
  const [consent, setConsent] = useState(readStoredConsent);
  const [bannerVisible, setBannerVisible] = useState(() => !readStoredConsent());
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Storage can be unavailable in private mode.
    }
  }, []);

  const persistConsent = useCallback((maps) => {
    const now = new Date().toISOString();
    const next = {
      version: CONSENT_VERSION,
      necessary: true,
      maps: Boolean(maps),
      decidedAt: now,
      updatedAt: now,
    };
    setConsent(next);
    setBannerVisible(false);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The in-memory choice still applies for the current session.
    }
    return next;
  }, []);

  const acceptAll = useCallback(() => {
    persistConsent(true);
    setPreferencesOpen(false);
  }, [persistConsent]);

  const rejectAll = useCallback(() => {
    persistConsent(false);
    setPreferencesOpen(false);
  }, [persistConsent]);

  const savePreferences = useCallback((nextPreferences) => {
    persistConsent(Boolean(nextPreferences?.maps));
    setPreferencesOpen(false);
  }, [persistConsent]);

  // Called by the map placeholder when the user explicitly chooses to load
  // the interactive Mapbox map.
  const grantMaps = useCallback(() => {
    if (consent?.maps) return;
    persistConsent(true);
  }, [consent, persistConsent]);

  const openPreferences = useCallback(() => {
    setPreferencesOpen(true);
    setBannerVisible(false);
  }, []);

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false);
    if (!readStoredConsent()) setBannerVisible(true);
  }, []);

  const value = useMemo(() => ({
    consent,
    isDecided: Boolean(consent),
    bannerVisible,
    preferencesOpen,
    mapsConsent: Boolean(consent?.maps),
    hasConsent: (category) => {
      if (category === 'necessary') return true;
      if (category === 'maps') return Boolean(consent?.maps);
      return false;
    },
    acceptAll,
    rejectAll,
    savePreferences,
    grantMaps,
    openPreferences,
    closePreferences,
  }), [
    consent,
    bannerVisible,
    preferencesOpen,
    acceptAll,
    rejectAll,
    savePreferences,
    grantMaps,
    openPreferences,
    closePreferences,
  ]);

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
    </CookieConsentContext.Provider>
  );
}

export const useCookieConsent = () => {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error('useCookieConsent must be used within a CookieConsentProvider');
  }
  return context;
};
