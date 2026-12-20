import { useState } from 'react';
import { KeyRound, RefreshCw, Search, ShieldAlert } from 'lucide-react';

const REGIONS = [
  { value: 'eu', label: 'EU' },
  { value: 'na', label: 'NA' },
  { value: 'ap', label: 'AP' },
  { value: 'kr', label: 'KR' },
];

export default function Header({
  riotIdInput,
  onRiotIdInputChange,
  region,
  onRegionChange,
  onSubmitSearch,
  onRefresh,
  hasEnvKey,
  customApiKey,
  onCustomApiKeyChange,
  loading,
}) {
  const [showKeyPanel, setShowKeyPanel] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitSearch();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0F1923]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Identité VALO HUD */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded bg-[#FF4655] font-display text-lg font-bold tracking-wider text-white shadow-lg shadow-[#FF4655]/25">
            VH
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-wider text-white">
              VALO <span className="text-[#FF4655]">HUD</span>
            </h1>
            <p className="text-xs text-slate-400">Stats Valorant &amp; Studio Overlay OBS</p>
          </div>
        </div>

        {/* Formulaire Riot ID + Région + Actions */}
        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-md border border-white/15 bg-[#16222E] focus-within:border-[#FF4655]">
            <Search className="ml-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={riotIdInput}
              onChange={(e) => onRiotIdInputChange(e.target.value)}
              placeholder="Pseudo#Tag"
              aria-label="Riot ID (Pseudo#Tag)"
              className="w-40 bg-transparent px-2.5 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none sm:w-48"
            />
            <select
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              aria-label="Région"
              className="border-l border-white/10 bg-[#1B2836] px-2 py-1.5 text-xs font-semibold uppercase text-slate-200 focus:outline-none"
            >
              {REGIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-[#FF4655] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#e53947] disabled:opacity-50"
          >
            Charger
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Rafraîchir les stats"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#16222E] px-2.5 py-1.5 text-sm text-slate-200 transition hover:border-white/30 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#FF4655]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowKeyPanel((v) => !v)}
            title="Configurer la clé API HenrikDev"
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
              customApiKey || hasEnvKey
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-white/15 bg-[#16222E] text-slate-300 hover:border-white/30'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clé API</span>
          </button>
        </form>
      </div>

      {/* Panneau optionnel de saisie de clé API dans l'UI */}
      {showKeyPanel && (
        <div className="border-t border-white/10 bg-[#131E29] px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <ShieldAlert className="h-4 w-4 text-[#FF4655]" />
              <span>
                {hasEnvKey
                  ? 'Clé .env détectée (VITE_HENRIK_API_KEY). Vous pouvez la surcharger ici :'
                  : 'Aucune clé .env détectée. Saisissez une clé HenrikDev (stockée en localStorage) :'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={customApiKey}
                onChange={(e) => onCustomApiKeyChange(e.target.value)}
                placeholder="HDEV-xxxxxxxx-xxxx-..."
                className="w-64 rounded border border-white/15 bg-[#0F1923] px-2.5 py-1 text-xs text-white placeholder-slate-500 focus:border-[#FF4655] focus:outline-none"
              />
              {customApiKey && (
                <button
                  type="button"
                  onClick={() => onCustomApiKeyChange('')}
                  className="rounded border border-white/15 px-2 py-1 text-xs text-slate-300 hover:text-white"
                >
                  Effacer
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
