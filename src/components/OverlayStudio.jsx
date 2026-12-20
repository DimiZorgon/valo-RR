import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import OverlayRenderer from './OverlayRenderer';
import { buildOverlayUrl, OVERLAY_POSITION_MAP } from '../utils/overlayUrl';

const STYLES = [
  { id: 'compact', label: 'Compact', desc: 'Minimaliste' },
  { id: 'card', label: 'Carte complète', desc: 'Stats + matchs' },
  { id: 'bar', label: 'Barre horizontale', desc: 'Bandeau fin' },
];

const POSITIONS = [
  { id: 'tl', label: 'Haut-Gauche' },
  { id: 'tc', label: 'Haut-Centre' },
  { id: 'tr', label: 'Haut-Droite' },
  { id: 'bl', label: 'Bas-Gauche' },
  { id: 'bc', label: 'Bas-Centre' },
  { id: 'br', label: 'Bas-Droite' },
];

const ACCENTS = ['#FF4655', '#18C97E', '#38BDF8', '#ECE8E1', '#FACC15'];

const BACKGROUNDS = [
  { id: 'ingame', label: 'In-game' },
  { id: 'checker', label: 'Transparent' },
  { id: 'chroma', label: 'Chroma Key' },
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
      // Clipboard indisponible
    }
  };

  const previewBgClass =
    previewBg === 'checker'
      ? 'bg-checkerboard'
      : previewBg === 'chroma'
        ? 'bg-[#00B140]'
        : 'bg-[#0B1218]';

  return (
    <section className="border border-[#ECE8E1]/12 bg-[#14202B] p-5">
      <div className="mb-5 flex items-center gap-2.5 border-b border-[#ECE8E1]/10 pb-3.5">
        <div className="h-5 w-1 bg-[#FF4655]" />
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase leading-none tracking-wider text-[#ECE8E1]">
            Studio Overlay OBS
          </h2>
          <p className="mt-1 text-xs text-[#8B97A4]">
            Configurez le rendu puis copiez l&apos;URL dans une Source Navigateur OBS.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div>
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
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
                    className={`border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                        : 'border-[#ECE8E1]/12 bg-[#0F1923] text-[#C8D0D8] hover:border-[#ECE8E1]/30'
                    }`}
                  >
                    <div className="font-display text-sm font-bold uppercase tracking-wide">
                      {s.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8B97A4]">{s.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
              Éléments affichés
            </label>
            <div className="divide-y divide-[#ECE8E1]/8 border border-[#ECE8E1]/12 bg-[#0F1923]">
              {[
                { key: 'showWinrate', label: 'Winrate' },
                { key: 'showKd', label: 'Ratio K/D' },
                { key: 'showHistory', label: 'Dernières parties' },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center justify-between px-3 py-2.5 text-xs text-[#ECE8E1]"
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
                Accent
              </label>
              <div className="flex items-center gap-2">
                {ACCENTS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, accent: hex })}
                    className={`h-6 w-6 border-2 ${
                      config.accent.toUpperCase() === hex
                        ? 'border-white'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Couleur ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={config.accent}
                  onChange={(e) => onChangeConfig({ ...config, accent: e.target.value })}
                  className="h-6 w-7 cursor-pointer border border-[#ECE8E1]/15 bg-transparent"
                  aria-label="Couleur personnalisée"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 flex justify-between text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
                <span>Opacité</span>
                <span className="font-mono-num text-[#ECE8E1]">{config.opacity}%</span>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 flex justify-between text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
                <span>Taille</span>
                <span className="font-mono-num text-[#ECE8E1]">{config.scale ?? 100}%</span>
              </label>
              <input
                type="range"
                min="60"
                max="160"
                step="5"
                value={config.scale ?? 100}
                onChange={(e) =>
                  onChangeConfig({ ...config, scale: Number(e.target.value) })
                }
                className="w-full accent-[#FF4655]"
              />
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
                Position (Source 1080p)
              </label>
              <div className="grid grid-cols-3 gap-1">
                {POSITIONS.map((p) => {
                  const active = (config.pos || 'tl') === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, pos: p.id })}
                      className={`border px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wide transition-colors ${
                        active
                          ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                          : 'border-[#ECE8E1]/12 bg-[#0F1923] text-[#8B97A4] hover:border-[#ECE8E1]/30 hover:text-[#ECE8E1]'
                      }`}
                    >
                      {p.label.replace('-', ' ')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
              URL Source Navigateur OBS
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={overlayUrl}
                onClick={(e) => e.currentTarget.select()}
                className="min-w-0 flex-1 border border-[#ECE8E1]/15 bg-[#0F1923] px-3 py-2 font-mono-num text-xs text-[#C8D0D8] focus:border-[#FF4655] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="valo-cut-sm inline-flex shrink-0 items-center gap-1.5 bg-[#FF4655] px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#e53947]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copié' : 'Copier'}
              </button>
              <a
                href={overlayUrl}
                target="_blank"
                rel="noreferrer"
                title="Ouvrir l'overlay"
                className="inline-flex shrink-0 items-center justify-center border border-[#ECE8E1]/15 bg-[#0F1923] p-2 text-[#C8D0D8] transition-colors hover:border-[#ECE8E1]/35 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
              Prévisualisation
            </span>
            <div className="flex items-center border border-[#ECE8E1]/12 bg-[#0F1923]">
              {BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setPreviewBg(bg.id)}
                  className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    previewBg === bg.id
                      ? 'bg-[#FF4655] text-white'
                      : 'text-[#8B97A4] hover:text-[#ECE8E1]'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`relative flex min-h-80 flex-1 border border-[#ECE8E1]/12 p-5 ${previewBgClass} ${
              (OVERLAY_POSITION_MAP[config.pos] || OVERLAY_POSITION_MAP.tl).alignClass
            }`}
          >
            {previewBg === 'ingame' && (
              <div className="pointer-events-none absolute right-4 top-3 font-mono-num text-[10px] uppercase tracking-widest text-[#ECE8E1]/25">
                CAPTURE // 1920x1080
              </div>
            )}
            <div className="relative z-10 overflow-visible">
              {data ? (
                <div
                  style={{
                    transform: `scale(${(config.scale ?? 100) / 100})`,
                    transformOrigin: (OVERLAY_POSITION_MAP[config.pos] || OVERLAY_POSITION_MAP.tl)
                      .origin,
                  }}
                >
                  <OverlayRenderer data={data} config={config} />
                </div>
              ) : (
                <p className="border border-[#ECE8E1]/15 bg-[#0F1923] px-4 py-2.5 text-xs text-[#A3B0BD]">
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
