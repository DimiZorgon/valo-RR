import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import Header from './components/Header';
import MatchHistory from './components/MatchHistory';
import OverlayStudio from './components/OverlayStudio';
import RankCard from './components/RankCard';
import RrChart from './components/RrChart';
import StatsSummary from './components/StatsSummary';
import {
  API_CACHE_TTL_MS,
  fetchValorantStats,
  getRemainingCooldownSec,
  resolveApiKey,
} from './services/henrikApi';
import { DEFAULT_OVERLAY_CONFIG } from './utils/overlayUrl';

const STORAGE_KEYS = {
  riotId: 'valo_hud_riot_id',
  region: 'valo_hud_region',
  apiKey: 'valo_hud_api_key',
  overlayConfig: 'valo_hud_overlay_config',
};

function parseRiotId(input) {
  const idx = input.indexOf('#');
  if (idx === -1) return { name: input.trim(), tag: '' };
  return {
    name: input.slice(0, idx).trim(),
    tag: input.slice(idx + 1).trim(),
  };
}

function readIsStudioFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'studio' || params.get('studio') === '1';
}

export default function App() {
  const hasEnvKey = Boolean((import.meta.env.VITE_HENRIK_API_KEY || '').trim());

  const [isStudioView, setIsStudioView] = useState(readIsStudioFromUrl);
  const [riotIdInput, setRiotIdInput] = useState(
    () => localStorage.getItem(STORAGE_KEYS.riotId) || ''
  );
  const [region, setRegion] = useState(
    () => localStorage.getItem(STORAGE_KEYS.region) || 'eu'
  );
  const [customApiKey, setCustomApiKey] = useState(
    () => localStorage.getItem(STORAGE_KEYS.apiKey) || ''
  );

  const [overlayConfig, setOverlayConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.overlayConfig);
      return saved ? { ...DEFAULT_OVERLAY_CONFIG, ...JSON.parse(saved) } : DEFAULT_OVERLAY_CONFIG;
    } catch {
      return DEFAULT_OVERLAY_CONFIG;
    }
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cooldownSec, setCooldownSec] = useState(0);

  const navigateView = useCallback((view) => {
    const url = new URL(window.location.href);
    if (view === 'studio') {
      url.searchParams.set('view', 'studio');
      url.searchParams.delete('studio');
    } else {
      url.searchParams.delete('view');
      url.searchParams.delete('studio');
    }
    window.history.pushState({}, '', url.toString());
    setIsStudioView(view === 'studio');
  }, []);

  useEffect(() => {
    const onPopState = () => setIsStudioView(readIsStudioFromUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.riotId, riotIdInput);
  }, [riotIdInput]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.region, region);
  }, [region]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.apiKey, customApiKey);
  }, [customApiKey]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.overlayConfig, JSON.stringify(overlayConfig));
  }, [overlayConfig]);

  useEffect(() => {
    const { name, tag } = parseRiotId(riotIdInput);
    setOverlayConfig((prev) => ({
      ...prev,
      name: name || prev.name,
      tag: tag || prev.tag,
      region,
    }));
  }, [riotIdInput, region]);

  useEffect(() => {
    const updateCooldown = () => {
      const { name, tag } = parseRiotId(riotIdInput);
      setCooldownSec(getRemainingCooldownSec(name, tag, region));
    };
    updateCooldown();
    const timer = setInterval(updateCooldown, 1000);
    return () => clearInterval(timer);
  }, [riotIdInput, region, data]);

  const loadStats = useCallback(async () => {
    const { name, tag } = parseRiotId(riotIdInput);
    const effectiveKey = resolveApiKey(customApiKey);

    if (!effectiveKey) {
      setError('Clé API HenrikDev manquante (.env ou bouton Clé API).');
      return;
    }

    if (!name || !tag) {
      setError('Renseignez un Riot ID au format Pseudo#Tag.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const result = await fetchValorantStats({
        name,
        tag,
        region,
        apiKey: effectiveKey,
      });
      setData(result);
      setCooldownSec(getRemainingCooldownSec(name, tag, region));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue.');
    } finally {
      setLoading(false);
    }
  }, [customApiKey, region, riotIdInput]);

  useEffect(() => {
    const { name, tag } = parseRiotId(riotIdInput);
    if (!name || !tag || !resolveApiKey(customApiKey)) return undefined;

    loadStats();
    const interval = setInterval(loadStats, API_CACHE_TTL_MS);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customApiKey]);

  return (
    <div className="min-h-screen bg-[#0F1923] text-[#ECE8E1]">
      <Header
        riotIdInput={riotIdInput}
        onRiotIdInputChange={setRiotIdInput}
        region={region}
        onRegionChange={setRegion}
        onSubmitSearch={loadStats}
        onRefresh={loadStats}
        hasEnvKey={hasEnvKey}
        customApiKey={customApiKey}
        onCustomApiKeyChange={setCustomApiKey}
        loading={loading}
        cooldownSec={cooldownSec}
        isStudioView={isStudioView}
        onNavigateView={navigateView}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {error && (
          <div className="flex items-center gap-2.5 border border-[#FF4655]/50 border-l-3 border-l-[#FF4655] bg-[#1D1720] px-4 py-3 text-sm text-[#FF8A94]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#FF4655]" />
            <span>{error}</span>
          </div>
        )}

        {isStudioView ? (
          <OverlayStudio
            data={data}
            config={overlayConfig}
            onChangeConfig={setOverlayConfig}
          />
        ) : (
          <>
            {loading && !data && (
              <div className="flex items-center justify-center gap-3 border border-[#ECE8E1]/12 bg-[#14202B] py-16 text-sm text-[#A3B0BD]">
                <Loader2 className="h-4 w-4 animate-spin text-[#FF4655]" />
                <span>Chargement des statistiques...</span>
              </div>
            )}

            {!loading && !data && (
              <div className="valo-cut border border-[#ECE8E1]/12 bg-[#14202B] px-6 py-12">
                <h2 className="font-display text-2xl font-bold uppercase tracking-wider text-[#ECE8E1]">
                  Aucun joueur chargé
                </h2>
                <p className="mt-1.5 text-sm text-[#8B97A4]">
                  Entrez un Riot ID (<span className="font-mono-num text-[#ECE8E1]">Pseudo#Tag</span>)
                  et sa région dans la barre supérieure.
                </p>
              </div>
            )}

            {data && (
              <>
                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <RankCard player={data.player} rank={data.rank} />
                  </div>
                  <div className="flex flex-col justify-center lg:col-span-7">
                    <StatsSummary stats={data.stats} matchCount={data.matches.length} />
                  </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <RrChart matches={data.matches} />
                  </div>
                  <div className="lg:col-span-6">
                    <MatchHistory matches={data.matches} />
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
