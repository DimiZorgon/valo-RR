/**
 * Client HTTP pour l'API HenrikDev Valorant (https://api.henrikdev.xyz).
 * Normalise les données de MMR, historique RR et matchs compétitifs.
 */

const BASE_URL = 'https://api.henrikdev.xyz';
export const API_CACHE_TTL_MS = 60_000;

function getCacheKey(region, name, tag) {
  return `valo_hud_cache_${region.toLowerCase()}_${name.toLowerCase()}_${tag.toLowerCase()}`;
}

function readCachedStats(region, name, tag) {
  try {
    const raw = localStorage.getItem(getCacheKey(region, name, tag));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.cachedAt || !parsed?.data) return null;
    if (Date.now() - parsed.cachedAt < API_CACHE_TTL_MS) {
      return parsed.data;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedStats(region, name, tag, data) {
  try {
    localStorage.setItem(
      getCacheKey(region, name, tag),
      JSON.stringify({ cachedAt: Date.now(), data })
    );
  } catch {
    // Ignore quota errors
  }
}

/**
 * Retourne le temps restant (en secondes) avant le prochain appel API autorisé.
 */
export function getRemainingCooldownSec(name = '', tag = '', region = 'eu') {
  if (!name.trim() || !tag.trim()) return 0;
  try {
    const raw = localStorage.getItem(getCacheKey(region, name.trim(), tag.trim()));
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const remainingMs = API_CACHE_TTL_MS - (Date.now() - (parsed?.cachedAt || 0));
    return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
  } catch {
    return 0;
  }
}

/**
 * Résout la clé API effective (clé saisie dans l'UI prioritaire si fournie, sinon .env).
 */
export function resolveApiKey(overrideKey = '') {
  const cleanedOverride = (overrideKey || '').trim();
  if (cleanedOverride) return cleanedOverride;
  const envKey = (import.meta.env.VITE_HENRIK_API_KEY || '').trim();
  return envKey;
}

async function fetchHenrik(path, apiKey) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      Authorization: apiKey,
      Accept: 'application/json',
    },
  });

  if (res.status === 401 || res.status === 403) {
    throw new Error('Clé API HenrikDev invalide ou expirée (401/403).');
  }
  if (res.status === 404) {
    throw new Error('Joueur introuvable pour cette région ou ce Riot ID (404).');
  }
  if (res.status === 429) {
    throw new Error('Limite de requêtes HenrikDev atteinte (429). Réessayez dans un instant.');
  }
  if (!res.ok) {
    throw new Error(`Erreur API HenrikDev (${res.status}).`);
  }

  const json = await res.json();
  if (json.status && json.status !== 200) {
    throw new Error(json.errors?.[0]?.message || `Erreur API (${json.status}).`);
  }
  return json.data;
}

function formatRelativeDate(unixSeconds) {
  if (!unixSeconds) return '';
  const diffMin = Math.max(1, Math.floor((Date.now() / 1000 - unixSeconds) / 60));
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `Il y a ${diffDays} j`;
}

function extractSeasonStats(mmrData) {
  const bySeason = mmrData?.by_season;
  if (!bySeason || typeof bySeason !== 'object') {
    return { winrateSeason: null, winsSeason: 0, gamesSeason: 0 };
  }

  // Cherche la saison la plus récente contenant des parties jouées
  const entries = Object.values(bySeason).filter(
    (s) => s && !s.error && typeof s.number_of_games === 'number' && s.number_of_games > 0
  );
  const latest = entries[entries.length - 1];
  if (!latest) {
    return { winrateSeason: null, winsSeason: 0, gamesSeason: 0 };
  }

  const wins = latest.wins ?? 0;
  const games = latest.number_of_games ?? 0;
  return {
    winrateSeason: games > 0 ? Math.round((wins / games) * 100) : null,
    winsSeason: wins,
    gamesSeason: games,
  };
}

function normalizeMatches(matchesData, historyData, playerName, playerTag) {
  const historyById = new Map();
  if (Array.isArray(historyData)) {
    historyData.forEach((item) => {
      if (item?.match_id) {
        historyById.set(item.match_id, item);
      }
    });
  }

  const targetName = playerName.toLowerCase();
  const targetTag = playerTag.toLowerCase();

  if (!Array.isArray(matchesData) || matchesData.length === 0) {
    // Fallback si v3/matches est vide mais mmr-history existe
    if (!Array.isArray(historyData)) return [];
    return historyData.slice(0, 10).map((h, idx) => ({
      id: h.match_id || `hist-${idx}`,
      map: h.map?.name || 'Inconnue',
      agent: '—',
      result: (h.mmr_change_to_last_game ?? 0) >= 0 ? 'W' : 'L',
      score: '—',
      kills: 0,
      deaths: 0,
      assists: 0,
      rrDelta: h.mmr_change_to_last_game ?? 0,
      rrAfter: h.ranking_in_tier ?? 0,
      dateLabel: h.date_raw ? formatRelativeDate(h.date_raw) : '',
    }));
  }

  return matchesData.slice(0, 10).map((match, idx) => {
    const matchId = match?.metadata?.matchid || `match-${idx}`;
    const players = match?.players?.all_players || [];
    const me =
      players.find(
        (p) =>
          p.name?.toLowerCase() === targetName &&
          p.tag?.toLowerCase() === targetTag
      ) || players[0];

    const myTeamKey = me?.team?.toLowerCase();
    const myTeam = myTeamKey ? match?.teams?.[myTeamKey] : null;
    const otherKey = myTeamKey === 'red' ? 'blue' : 'red';
    const otherTeam = match?.teams?.[otherKey];

    const roundsWon = myTeam?.rounds_won ?? 0;
    const roundsLost = otherTeam?.rounds_won ?? myTeam?.rounds_lost ?? 0;
    const won =
      typeof myTeam?.has_won === 'boolean'
        ? myTeam.has_won
        : roundsWon > roundsLost;
    const isDraw = roundsWon === roundsLost && roundsWon > 0;

    const hist = historyById.get(matchId) || historyData?.[idx];

    return {
      id: matchId,
      map: match?.metadata?.map || 'Inconnue',
      agent: me?.character || '—',
      result: isDraw ? 'D' : won ? 'W' : 'L',
      score: `${roundsWon} - ${roundsLost}`,
      kills: me?.stats?.kills ?? 0,
      deaths: me?.stats?.deaths ?? 0,
      assists: me?.stats?.assists ?? 0,
      rrDelta: hist?.mmr_change_to_last_game ?? 0,
      rrAfter: hist?.ranking_in_tier ?? 0,
      dateLabel: formatRelativeDate(match?.metadata?.game_start),
    };
  });
}

/**
 * Récupère toutes les statistiques Valorant d'un joueur via HenrikDev API.
 */
export async function fetchValorantStats({ name, tag, region = 'eu', apiKey = '' }) {
  const effectiveKey = resolveApiKey(apiKey);
  if (!effectiveKey) {
    throw new Error('Aucune clé API HenrikDev configurée (.env ou champ UI).');
  }
  if (!name?.trim() || !tag?.trim()) {
    throw new Error('Riot ID incomplet (Pseudo et Tag requis).');
  }

  const encodedName = encodeURIComponent(name.trim());
  const encodedTag = encodeURIComponent(tag.trim());
  const cleanRegion = region.trim().toLowerCase() || 'eu';

  const cached = readCachedStats(cleanRegion, name.trim(), tag.trim());
  if (cached) {
    return cached;
  }

  const [mmrData, historyData, matchesData] = await Promise.all([
    fetchHenrik(`/valorant/v2/mmr/${cleanRegion}/${encodedName}/${encodedTag}`, effectiveKey),
    fetchHenrik(`/valorant/v1/mmr-history/${cleanRegion}/${encodedName}/${encodedTag}`, effectiveKey).catch(
      () => []
    ),
    fetchHenrik(
      `/valorant/v3/matches/${cleanRegion}/${encodedName}/${encodedTag}?mode=competitive&size=10`,
      effectiveKey
    ).catch(() => []),
  ]);

  const current = mmrData?.current_data || {};
  const matches = normalizeMatches(matchesData, historyData, name.trim(), tag.trim());

  const totalKills = matches.reduce((sum, m) => sum + m.kills, 0);
  const totalDeaths = matches.reduce((sum, m) => sum + m.deaths, 0);
  const recentWins = matches.filter((m) => m.result === 'W').length;
  const recentCount = matches.filter((m) => m.result === 'W' || m.result === 'L').length;
  const season = extractSeasonStats(mmrData);

  const result = {
    isDemo: false,
    player: {
      name: mmrData?.name || name.trim(),
      tag: mmrData?.tag || tag.trim(),
      region: cleanRegion,
      accountLevel: null,
    },
    rank: {
      tierName: current.currenttierpatched || 'Non classé',
      rr: current.ranking_in_tier ?? 0,
      elo: current.elo ?? 0,
      lastRrChange: current.mmr_change_to_last_game ?? 0,
      peakTierName: mmrData?.highest_rank?.patched_tier || null,
      tierIconUrl: current.images?.large || current.images?.small || null,
    },
    stats: {
      winrateRecent: recentCount > 0 ? Math.round((recentWins / recentCount) * 100) : 0,
      winrateSeason: season.winrateSeason,
      winsSeason: season.winsSeason,
      gamesSeason: season.gamesSeason,
      kdRatio: Number((totalKills / Math.max(1, totalDeaths)).toFixed(2)),
      avgKills: matches.length ? Number((totalKills / matches.length).toFixed(1)) : 0,
      avgDeaths: matches.length ? Number((totalDeaths / matches.length).toFixed(1)) : 0,
    },
    matches,
    updatedAt: new Date().toISOString(),
  };

  writeCachedStats(cleanRegion, name.trim(), tag.trim(), result);
  return result;
}
