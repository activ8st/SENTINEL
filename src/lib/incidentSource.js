const HTTP_URL_PATTERN = /^https?:\/\//i;

export const isHttpUrl = value => HTTP_URL_PATTERN.test(String(value || '').trim());

export const incidentSourceUrl = incident => {
  if (!incident) return '';
  const direct = String(incident.source_url || '').trim();
  if (isHttpUrl(direct)) return direct;
  const media = Array.isArray(incident.media_urls) ? incident.media_urls : [];
  const match = media
    .map(url => String(url || '').trim())
    .find(url => isHttpUrl(url));
  return match || '';
};
