import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Monitor, Sliders } from 'lucide-react';
import OverlayRenderer from './OverlayRenderer';
import { buildOverlayUrl } from '../utils/overlayUrl';

const STYLES = [
  { id: 'compact', label: 'Compact', desc: 'Minimaliste et discret' },
  { id: 'card', label: 'Carte complète', desc: 'Stats + historique détaillé' },
  { id: 'bar', label: 'Barre horizontale', desc: 'Bandeau stream fin' },
];

const ACCENTS = ['#FF4655', '#18C97E', '#38BDF8', '#B489FF', '#FACC15'];

const BACKGROUNDS = [
  { id: 'ingame', label: 'Aperçu in-game' },
  { id: 'checker', label: 'Transparent (damier)' },
  { id: 'chroma', label: 'Chroma Key (vert)' },
];

export default function OverlayStudio({ data, config, onChangeConfig }) {
  const [previewBg, setPreviewBg] = useState('ingame');
  const [copied, setCopied] = useState(false);

  const overlayUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return buildOverlayUrl(config, origin);
  }, [config]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(overlayUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silencieux si clipboard bloqué
    }
  };

  const previewBgClass =
    previewBg === 'checker'
      ? 'bg-checkerboard'
      : previewBg === 'chroma'
        ? 'bg-[#00B140]'
        : 'bg-gradient-to-br from-[#0B1219] via-[#1A2634] to-[#261822]';

  return (
    <section className="rounded-xl border border-white/10 bg-[#16222E] p-5 shadow-lg">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <Sliders className="h-5 w-5 text-[#FF4655]" />
          <div>
            <h2 className="font-display text-xl font-bold tracking-wide text-white">
              Studio Overlay OBS
            </h2>
            <p className="text-xs text-slate-400">
              Personnalisez l&apos;overlay puis copiez l&apos;URL dans une Source Navigateur OBS.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Colonne contrôles */}
        <div className="space-y-5 lg:col-span-5">
          {/* Choix du style */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Style d&apos;overlay
            </label>
            <div className="grid grid-cols-3 gap-2">
              {STYLES.map((s) => {
                const active = config.style === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, style: s.id })}
                    className={`rounded-lg border p-2.5 text-left transition ${
                      active
                        ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                        : 'border-white/10 bg-[#0F1923] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="text-xs font-bold">{s.label}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{s.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Options d'affichage */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Éléments affichés
            </label>
            <div className="space-y-2 rounded-lg border border-white/10 bg-[#0F1923] p-3">
              {[
                { key: 'showWinrate', label: 'Afficher le Winrate' },
                { key: 'showKd', label: 'Afficher le Ratio K/D' },
                { key: 'showHistory', label: 'Afficher les dernières games' },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center justify-between text-xs text-slate-200"
                >
                  <span>{opt.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(config[opt.key])}
                    onChange={(e) =>
                      onChangeConfig({ ...config, [opt.key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#FF4655]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Couleur d'accent & Opacité */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Couleur d&apos;accent
              </label>
              <div className="flex items-center gap-2">
                {ACCENTS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, accent: hex })}
                    className={`h-6 w-6 rounded-full border-2 transition ${
                      config.accent.toUpperCase() === hex
                        ? 'scale-110 border-white'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Couleur ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={config.accent}
                  onChange={(e) => onChangeConfig({ ...config, accent: e.target.value })}
                  className="h-6 w-7 cursor-pointer rounded border border-white/15 bg-transparent"
                  aria-label="Couleur personnalisée"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                <span>Opacité fond</span>
                <span className="text-white">{config.opacity}%</span>
              </label>
              <input
                type="range"
                min="25"
                max="100"
                value={config.opacity}
                onChange={(e) =>
                  onChangeConfig({ ...config, opacity: Number(e.target.value) })
                }
                className="w-full accent-[#FF4655]"
              />
            </div>
          </div>

          {/* URL OBS générée */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              URL Source Navigateur OBS
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={overlayUrl}
                onClick={(e) => e.currentTarget.select()}
                className="w-full rounded-md border border-white/15 bg-[#0F1923] px-3 py-2 text-xs text-slate-300 focus:border-[#FF4655] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#FF4655] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#e53947]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copié' : "Copier l'URL"}
              </button>
              <a
                href={overlayUrl}
                target="_blank"
                rel="noreferrer"
                title="Ouvrir l'overlay dans un onglet"
                className="inline-flex shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#0F1923] p-2 text-slate-300 transition hover:border-white/30 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Colonne Prévisualisation */}
        <div className="flex flex-col lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Monitor className="h-3.5 w-3.5" /> Prévisualisation en direct
            </span>
            <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#0F1923] p-1">
              {BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setPreviewBg(bg.id)}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition ${
                    previewBg === bg.id
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 p-6 ${previewBgClass}`}
          >
            {previewBg === 'ingame' && (
              <div className="pointer-events-none absolute inset-0 opacity-20">
                <div className="absolute left-6 top-6 rounded border border-white/20 px-2 py-0.5 text-[10px] uppercase tracking-widest text-white">
                  HUD In-Game Simulé
                </div>
              </div>
            )}
            <div className="relative z-10 max-w-full overflow-x-auto">
              {data ? (
                <OverlayRenderer data={data} config={config} />
              ) : (
                <p className="rounded-lg bg-[#0F1923]/85 px-4 py-2.5 text-xs text-slate-300">
                  Chargez un Riot ID pour prévisualiser l&apos;overlay.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
