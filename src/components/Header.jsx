import { useState } from 'react';
import { ArrowLeft, KeyRound, RefreshCw, Search, Settings } from 'lucide-react';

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
  cooldownSec,
  isStudioView,
  onNavigateView,
}) {
  const [showKeyPanel, setShowKeyPanel] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitSearch();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#ECE8E1]/12 bg-[#0F1923]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="h-7 w-1 bg-[#FF4655]" />
          <div>
            <h1 className="font-display text-2xl font-extrabold uppercase leading-none tracking-widest text-[#ECE8E1]">
              VALO <span className="text-[#FF4655]">HUD</span>
            </h1>
            <p className="mt-0.5 text-[11px] uppercase tracking-widest text-[#8B97A4]">
              {isStudioView ? 'Paramètres // Studio OBS' : 'Compétitif // Suivi RR'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
          <div className="flex items-center border border-[#ECE8E1]/15 bg-[#14202B] focus-within:border-[#FF4655]">
            <Search className="ml-2.5 h-3.5 w-3.5 text-[#8B97A4]" />
            <input
              type="text"
              value={riotIdInput}
              onChange={(e) => onRiotIdInputChange(e.target.value)}
              placeholder="Pseudo#Tag"
              aria-label="Riot ID"
              className="w-36 bg-transparent px-2.5 py-1.5 text-sm text-[#ECE8E1] placeholder-[#5F6E7D] focus:outline-none sm:w-44"
            />
            <select
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              aria-label="Région"
              className="border-l border-[#ECE8E1]/12 bg-[#1A2836] px-2 py-1.5 font-mono-num text-xs font-semibold uppercase text-[#ECE8E1] focus:outline-none"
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
            className="valo-cut-sm bg-[#FF4655] px-4 py-1.5 font-display text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#e53947] disabled:opacity-50"
          >
            Charger
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || cooldownSec > 0}
            title={
              cooldownSec > 0
                ? `Prochain appel API dans ${cooldownSec}s`
                : 'Rafraîchir'
            }
            className="inline-flex items-center gap-1.5 border border-[#ECE8E1]/15 bg-[#14202B] px-2.5 py-1.5 font-mono-num text-xs text-[#ECE8E1] transition-colors hover:border-[#ECE8E1]/35 disabled:opacity-45"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-[#FF4655]' : ''}`} />
            {cooldownSec > 0 && <span className="text-[#8B97A4]">{cooldownSec}s</span>}
          </button>

          <button
            type="button"
            onClick={() => onNavigateView(isStudioView ? 'dashboard' : 'studio')}
            title={isStudioView ? 'Retour Dashboard' : 'Paramètres & Studio OBS'}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              isStudioView
                ? 'border-[#FF4655] bg-[#FF4655]/15 text-white'
                : 'border-[#ECE8E1]/15 bg-[#14202B] text-[#C8D0D8] hover:border-[#ECE8E1]/35 hover:text-white'
            }`}
          >
            {isStudioView ? (
              <>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </>
            ) : (
              <>
                <Settings className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Paramètres</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowKeyPanel((v) => !v)}
            title="Clé API HenrikDev"
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              customApiKey || hasEnvKey
                ? 'border-emerald-500/40 bg-[#14202B] text-emerald-400'
                : 'border-[#ECE8E1]/15 bg-[#14202B] text-[#C8D0D8] hover:border-[#ECE8E1]/35'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clé API</span>
          </button>
        </form>
      </div>

      {showKeyPanel && (
        <div className="border-t border-[#ECE8E1]/12 bg-[#14202B] px-4 py-2.5 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#A3B0BD]">
              {hasEnvKey
                ? 'Clé .env active (VITE_HENRIK_API_KEY). Surcharge locale optionnelle :'
                : 'Aucune clé .env détectée. Saisissez une clé HenrikDev :'}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={customApiKey}
                onChange={(e) => onCustomApiKeyChange(e.target.value)}
                placeholder="HDEV-..."
                className="w-60 border border-[#ECE8E1]/15 bg-[#0F1923] px-2.5 py-1 font-mono-num text-xs text-[#ECE8E1] placeholder-[#5F6E7D] focus:border-[#FF4655] focus:outline-none"
              />
              {customApiKey && (
                <button
                  type="button"
                  onClick={() => onCustomApiKeyChange('')}
                  className="border border-[#ECE8E1]/15 px-2 py-1 text-xs text-[#C8D0D8] hover:text-white"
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
