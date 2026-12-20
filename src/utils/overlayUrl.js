/**
 * Sérialisation et lecture des paramètres URL pour /overlay.
 */

export const DEFAULT_OVERLAY_CONFIG = {
  name: 'TenZ',
  tag: 'SEN',
  region: 'na',
  style: 'compact', // 'compact' | 'card' | 'bar'
  showWinrate: true,
  showKd: true,
  showHistory: true,
  accent: '#FF4655',
  opacity: 90,
  refreshSec: 60,
};

const VALID_STYLES = new Set(['compact', 'card', 'bar']);
const VALID_REGIONS = new Set(['eu', 'na', 'ap', 'kr', 'latam', 'br']);

/**
 * Construit l'URL relative ou absolue vers /overlay avec les paramètres configurés.
 */
export function buildOverlayUrl(config, origin = '') {
  const params = new URLSearchParams();
  params.set('name', config.name || DEFAULT_OVERLAY_CONFIG.name);
  params.set('tag', config.tag || DEFAULT_OVERLAY_CONFIG.tag);
  params.set('region', config.region || DEFAULT_OVERLAY_CONFIG.region);
  params.set('style', config.style || DEFAULT_OVERLAY_CONFIG.style);
  params.set('winrate', config.showWinrate ? '1' : '0');
  params.set('kd', config.showKd ? '1' : '0');
  params.set('history', config.showHistory ? '1' : '0');
  params.set('accent', (config.accent || DEFAULT_OVERLAY_CONFIG.accent).replace('#', ''));
  params.set('opacity', String(config.opacity ?? DEFAULT_OVERLAY_CONFIG.opacity));
  if (config.refreshSec && config.refreshSec !== 60) {
    params.set('refresh', String(config.refreshSec));
  }
  const base = origin ? `${origin.replace(/\/$/, '')}/overlay/` : '/overlay/';
  return `${base}?${params.toString()}`;
}

/**
 * Parse window.location.search pour extraire la config de l'overlay.
 */
export function parseOverlayParams(search = '') {
  const params = new URLSearchParams(search);
  const rawStyle = params.get('style') || DEFAULT_OVERLAY_CONFIG.style;
  const rawRegion = (params.get('region') || DEFAULT_OVERLAY_CONFIG.region).toLowerCase();
  const rawAccent = params.get('accent');
  const accent = rawAccent
    ? `#${rawAccent.replace(/[^0-9a-fA-F]/g, '').slice(0, 6) || 'FF4655'}`
    : DEFAULT_OVERLAY_CONFIG.accent;

  const parsedOpacity = Number(params.get('opacity'));
  const opacity = Number.isFinite(parsedOpacity)
    ? Math.min(100, Math.max(20, parsedOpacity))
    : DEFAULT_OVERLAY_CONFIG.opacity;

  const parsedRefresh = Number(params.get('refresh'));
  const refreshSec = Number.isFinite(parsedRefresh) && parsedRefresh >= 60
    ? Math.min(600, parsedRefresh)
    : DEFAULT_OVERLAY_CONFIG.refreshSec;

  return {
    name: params.get('name')?.trim() || '',
    tag: params.get('tag')?.trim() || '',
    region: VALID_REGIONS.has(rawRegion) ? rawRegion : 'eu',
    style: VALID_STYLES.has(rawStyle) ? rawStyle : 'compact',
    showWinrate: params.get('winrate') !== '0',
    showKd: params.get('kd') !== '0',
    showHistory: params.get('history') !== '0',
    accent,
    opacity,
    refreshSec,
  };
}
