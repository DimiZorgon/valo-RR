import { useCallback, useEffect, useState } from 'react';
import OverlayRenderer from './components/OverlayRenderer';
import { fetchValorantStats, resolveApiKey } from './services/henrikApi';
import { parseOverlayParams } from './utils/overlayUrl';

/**
 * Page dédiée exclusivement à l'overlay OBS (/overlay).
 * Fond 100% transparent, aucun mode démo si la clé API est absente,
 * rafraîchissement automatique périodique (60s par défaut).
 */
export default function OverlayPage() {
  const [config] = useState(() => parseOverlayParams(window.location.search));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    const savedKey = localStorage.getItem('valo_hud_api_key') || '';
    const apiKey = resolveApiKey(savedKey);
    if (!apiKey) {
      setError('Clé API HenrikDev manquante (VITE_HENRIK_API_KEY dans .env).');
      return;
    }
    if (!config.name || !config.tag) {
      setError('Paramètres URL manquants : ?name=Pseudo&tag=Tag&region=eu');
      return;
    }

    try {
      const result = await fetchValorantStats({
        name: config.name,
        tag: config.tag,
        region: config.region,
        apiKey,
      });
      setData(result);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des stats.');
    }
  }, [config.name, config.region, config.tag]);

  useEffect(() => {
    loadData();
    const intervalMs = (config.refreshSec || 60) * 1000;
    const timer = setInterval(loadData, intervalMs);
    return () => clearInterval(timer);
  }, [loadData, config.refreshSec]);

  if (error) {
    return (
      <div className="inline-block p-3">
        <div className="max-w-sm rounded-lg border border-[#FF4655]/60 bg-[#0F1923]/95 px-4 py-3 text-xs text-white shadow-xl">
          <div className="font-display text-sm font-bold uppercase tracking-wider text-[#FF4655]">
            VALO HUD — Erreur Overlay
          </div>
          <p className="mt-1 text-slate-200">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="inline-block p-3">
      <OverlayRenderer data={data} config={config} />
    </div>
  );
}
