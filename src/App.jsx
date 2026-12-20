import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import Header from './components/Header';
import MatchHistory from './components/MatchHistory';
import OverlayStudio from './components/OverlayStudio';
import RankCard from './components/RankCard';
import RrChart from './components/RrChart';
import StatsSummary from './components/StatsSummary';
import { fetchValorantStats, resolveApiKey } from './services/henrikApi';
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

export default function App() {
  const hasEnvKey = Boolean((import.meta.env.VITE_HENRIK_API_KEY || '').trim());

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

  // Synchronise le Riot ID et la région avec la config Overlay Studio
  useEffect(() => {
    const { name, tag } = parseRiotId(riotIdInput);
    setOverlayConfig((prev) => ({
      ...prev,
      name: name || prev.name,
      tag: tag || prev.tag,
      region,
    }));
  }, [riotIdInput, region]);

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue.');
    } finally {
      setLoading(false);
    }
  }, [customApiKey, region, riotIdInput]);

  useEffect(() => {
    const { name, tag } = parseRiotId(riotIdInput);
    if (name && tag && resolveApiKey(customApiKey)) {
      loadStats();
    }
    // Chargement initial si un Riot ID est déjà sauvegardé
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
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {error && (
          <div className="flex items-center gap-2.5 rounded-lg border border-[#FF4655]/40 bg-[#FF4655]/10 px-4 py-3 text-sm text-[#FF8A94]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#FF4655]" />
            <span>{error}</span>
          </div>
        )}

        {loading && !data && (
          <div className="flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#16222E] py-16 text-sm text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-[#FF4655]" />
            <span>Chargement des statistiques Valorant...</span>
          </div>
        )}

        {!loading && !data && (
          <div className="rounded-xl border border-white/10 bg-[#16222E] px-6 py-12 text-center">
            <h2 className="font-display text-2xl font-bold text-white">
              Entrez votre Riot ID pour commencer
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Saisissez <span className="font-semibold text-white">Pseudo#Tag</span> et votre région
              dans la barre ci-dessus puis cliquez sur <span className="text-[#FF4655]">Charger</span>.
            </p>
          </div>
        )}

        {data && (
          <>
            {/* Section Tableau de bord */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <RankCard player={data.player} rank={data.rank} />
              </div>
              <div className="flex flex-col justify-center lg:col-span-7">
                <StatsSummary stats={data.stats} matchCount={data.matches.length} />
              </div>
            </div>

            {/* Graphique + Historique */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <RrChart matches={data.matches} />
              </div>
              <div className="lg:col-span-6">
                <MatchHistory matches={data.matches} />
              </div>
            </div>
          </>
        )}

        {/* Studio Overlay OBS */}
        <OverlayStudio
          data={data}
          config={overlayConfig}
          onChangeConfig={setOverlayConfig}
        />
      </main>
    </div>
  );
}
