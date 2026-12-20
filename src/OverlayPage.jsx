import { useCallback, useEffect, useState } from 'react';
import OverlayRenderer from './components/OverlayRenderer';
import { fetchValorantStats, resolveApiKey } from './services/henrikApi';
import { OVERLAY_POSITION_MAP, parseOverlayParams } from './utils/overlayUrl';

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
    const intervalMs = Math.max(60, config.refreshSec || 60) * 1000;
    const timer = setInterval(loadData, intervalMs);
    return () => clearInterval(timer);
  }, [loadData, config.refreshSec]);

  const posMeta = OVERLAY_POSITION_MAP[config.pos] || OVERLAY_POSITION_MAP.tl;
  const scaleFactor = (config.scale ?? 100) / 100;

  if (error) {
    return (
      <div className={`flex h-screen w-screen p-4 ${posMeta.alignClass}`}>
        <div className="valo-cut-sm max-w-sm border border-[#FF4655]/60 border-l-3 border-l-[#FF4655] bg-[#0F1923]/95 px-4 py-3 text-xs text-[#ECE8E1]">
          <div className="font-display text-sm font-extrabold uppercase tracking-wider text-[#FF4655]">
            VALO HUD // Erreur Overlay
          </div>
          <p className="mt-1 text-[#C8D0D8]">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className={`flex h-screen w-screen p-4 ${posMeta.alignClass}`}>
      <div
        style={{
          transform: `scale(${scaleFactor})`,
          transformOrigin: posMeta.origin,
        }}
      >
        <OverlayRenderer data={data} config={config} />
      </div>
    </div>
  );
}
