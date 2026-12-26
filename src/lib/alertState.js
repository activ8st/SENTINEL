export const READ_IDS_KEY = 'sentinel_read_ids';
export const DISMISSED_IDS_KEY = 'sentinel_alert_dismissed_ids';
export const LEGACY_DISMISSED_KEY = 'sentinel_dismissed_ids';
export const ALERT_STATE_EVENT = 'sentinel-alert-state-change';

const normalizeIds = (value) => {
  if (!Array.isArray(value)) return new Set();
  return new Set(value.map((id) => String(id)));
};

export const loadIdSet = (key = READ_IDS_KEY) => {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(key);
    return raw ? normalizeIds(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
};

const dispatchAlertStateChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ALERT_STATE_EVENT));
  }
};

export const saveIdSet = (key, ids) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify([...ids].map(String)));
  } catch {
    // Storage can be unavailable in private mode; the in-memory state still works.
  }
  dispatchAlertStateChange();
};

export const loadDismissedSet = () => {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = sessionStorage.getItem(DISMISSED_IDS_KEY);
    return raw ? normalizeIds(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
};

export const saveDismissedSet = (ids) => {
  if (typeof window === 'undefined') return;
  try {
    const normalized = [...ids].map(String);
    if (normalized.length === 0) {
      sessionStorage.removeItem(DISMISSED_IDS_KEY);
    } else {
      sessionStorage.setItem(DISMISSED_IDS_KEY, JSON.stringify(normalized));
    }
  } catch {
    // Ignore unavailable session storage.
  }
  dispatchAlertStateChange();
};

export const clearLegacyDismissedState = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LEGACY_DISMISSED_KEY);
  } catch {
    // Ignore unavailable local storage.
  }
};
