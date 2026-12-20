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
  scale: 100,
  pos: 'tl', // 'tl' | 'tc' | 'tr' | 'bl' | 'bc' | 'br'
  refreshSec: 60,
};

const VALID_STYLES = new Set(['compact', 'card', 'bar']);
const VALID_REGIONS = new Set(['eu', 'na', 'ap', 'kr', 'latam', 'br']);
const VALID_POSITIONS = new Set(['tl', 'tc', 'tr', 'bl', 'bc', 'br']);

export const OVERLAY_POSITION_MAP = {
  tl: { alignClass: 'items-start justify-start', origin: 'top left' },
  tc: { alignClass: 'items-start justify-center', origin: 'top center' },
  tr: { alignClass: 'items-start justify-end', origin: 'top right' },
  bl: { alignClass: 'items-end justify-start', origin: 'bottom left' },
  bc: { alignClass: 'items-end justify-center', origin: 'bottom center' },
  br: { alignClass: 'items-end justify-end', origin: 'bottom right' },
};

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
  if (config.scale && config.scale !== 100) {
    params.set('scale', String(config.scale));
  }
  if (config.pos && config.pos !== 'tl') {
    params.set('pos', config.pos);
  }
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

  const parsedScale = Number(params.get('scale'));
  const scale = Number.isFinite(parsedScale) && parsedScale > 0
    ? Math.min(160, Math.max(60, parsedScale))
    : DEFAULT_OVERLAY_CONFIG.scale;

  const rawPos = (params.get('pos') || DEFAULT_OVERLAY_CONFIG.pos).toLowerCase();
  const pos = VALID_POSITIONS.has(rawPos) ? rawPos : DEFAULT_OVERLAY_CONFIG.pos;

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
    scale,
    pos,
    refreshSec,
  };
}
