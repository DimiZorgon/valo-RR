import { getRankMeta, getRrProgressPercent } from '../utils/ranks';

/**
 * Composant pur de rendu de l'overlay OBS.
 * Utilisé à la fois dans la prévisualisation du Studio (/) et sur la page dédiée (/overlay).
 */
export default function OverlayRenderer({ data, config }) {
  if (!data) return null;

  const { player, rank, stats, matches } = data;
  const meta = getRankMeta(rank.tierName);
  const progress = getRrProgressPercent(rank.rr, rank.tierName);
  const accent = config.accent || '#FF4655';
  const alpha = ((config.opacity ?? 90) / 100).toFixed(2);
  const bgStyle = { backgroundColor: `rgba(15, 25, 35, ${alpha})` };
  const lastMatches = (matches || []).slice(0, 5);
  const delta = rank.lastRrChange ?? 0;

  const RankBadge = ({ size = 'md' }) => {
    const dim = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
    if (rank.tierIconUrl) {
      return (
        <img
          src={rank.tierIconUrl}
          alt={meta.label}
          className={`${dim} shrink-0 object-contain drop-shadow`}
        />
      );
    }
    return (
      <div
        className={`${dim} flex shrink-0 items-center justify-center rounded-md border border-white/15 font-display text-sm font-bold`}
        style={{ backgroundColor: meta.bg, color: meta.color }}
      >
        {meta.label.slice(0, 2).toUpperCase()}
      </div>
    );
  };

  /* 1. STYLE COMPACT / MINIMALISTE */
  if (config.style === 'compact') {
    return (
      <div
        style={{ ...bgStyle, borderColor: `${accent}55` }}
        className="w-[300px] overflow-hidden rounded-xl border p-3.5 text-white shadow-2xl backdrop-blur-md"
      >
        <div className="flex items-center gap-3">
          <RankBadge size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-display text-lg font-bold leading-tight">
                {meta.label}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                  delta >= 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-[#FF4655]/20 text-[#FF6B77]'
                }`}
              >
                {delta >= 0 ? `+${delta}` : delta} RR
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-300">
              <span className="truncate text-slate-400">
                {player.name}#{player.tag}
              </span>
              <span className="font-bold text-white">{rank.rr} RR</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, backgroundColor: accent }}
              />
            </div>
          </div>
        </div>

        {(config.showWinrate || config.showKd || config.showHistory) && (
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
            <div className="flex items-center gap-3">
              {config.showWinrate && (
                <div>
                  <span className="text-slate-400">WR </span>
                  <span className="font-bold text-white">{stats.winrateRecent}%</span>
                </div>
              )}
              {config.showKd && (
                <div>
                  <span className="text-slate-400">K/D </span>
                  <span className="font-bold text-white">{stats.kdRatio.toFixed(2)}</span>
                </div>
              )}
            </div>
            {config.showHistory && lastMatches.length > 0 && (
              <div className="flex items-center gap-1">
                {lastMatches.map((m) => (
                  <span
                    key={m.id}
                    className={`flex h-4 w-4 items-center justify-center rounded-[3px] text-[10px] font-bold ${
                      m.result === 'W'
                        ? 'bg-emerald-500/25 text-emerald-300'
                        : 'bg-[#FF4655]/25 text-[#FF6B77]'
                    }`}
                  >
                    {m.result}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  /* 3. STYLE BARRE HORIZONTALE */
  if (config.style === 'bar') {
    return (
      <div
        style={{ ...bgStyle, borderLeftColor: accent }}
        className="inline-flex items-center gap-4 rounded-lg border border-white/15 border-l-4 px-4 py-2.5 text-white shadow-2xl backdrop-blur-md"
      >
        <div className="flex items-center gap-2.5">
          <RankBadge size="sm" />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-base font-bold">{meta.label}</span>
              <span className="text-xs font-bold" style={{ color: accent }}>
                {rank.rr} RR
              </span>
            </div>
            <div className="mt-1 h-1 w-28 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full"
                style={{ width: `${progress}%`, backgroundColor: accent }}
              />
            </div>
          </div>
        </div>

        {config.showWinrate && (
          <div className="border-l border-white/10 pl-3.5 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Winrate</div>
            <div className="font-display text-sm font-bold text-white">
              {stats.winrateRecent}%
            </div>
          </div>
        )}

        {config.showKd && (
          <div className="border-l border-white/10 pl-3.5 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">K/D</div>
            <div className="font-display text-sm font-bold text-white">
              {stats.kdRatio.toFixed(2)}
            </div>
          </div>
        )}

        {config.showHistory && lastMatches.length > 0 && (
          <div className="flex items-center gap-1.5 border-l border-white/10 pl-3.5">
            {lastMatches.slice(0, 4).map((m) => (
              <span
                key={m.id}
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                  m.result === 'W'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-[#FF4655]/20 text-[#FF6B77]'
                }`}
              >
                {m.rrDelta >= 0 ? `+${m.rrDelta}` : m.rrDelta}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* 2. STYLE CARTE COMPLÈTE */
  return (
    <div
      style={{ ...bgStyle, borderColor: `${accent}55` }}
      className="w-[340px] overflow-hidden rounded-xl border text-white shadow-2xl backdrop-blur-md"
    >
      <div className="h-1 w-full" style={{ backgroundColor: accent }} />
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <RankBadge size="lg" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {player.name}#{player.tag}
              </p>
              <h3 className="font-display text-xl font-bold" style={{ color: meta.color }}>
                {meta.label}
              </h3>
              <p className="text-xs font-semibold text-white">
                {rank.rr} / 100 RR
                <span
                  className={`ml-2 ${
                    delta >= 0 ? 'text-emerald-400' : 'text-[#FF6B77]'
                  }`}
                >
                  ({delta >= 0 ? `+${delta}` : delta})
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, backgroundColor: accent }}
          />
        </div>

        {(config.showWinrate || config.showKd) && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {config.showWinrate && (
              <div className="rounded-lg bg-white/5 px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Winrate récent
                </div>
                <div className="font-display text-lg font-bold text-white">
                  {stats.winrateRecent}%
                </div>
              </div>
            )}
            {config.showKd && (
              <div className="rounded-lg bg-white/5 px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Ratio K/D
                </div>
                <div className="font-display text-lg font-bold text-white">
                  {stats.kdRatio.toFixed(2)}
                </div>
              </div>
            )}
          </div>
        )}

        {config.showHistory && lastMatches.length > 0 && (
          <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Dernières parties
            </div>
            {lastMatches.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded bg-white/5 px-2.5 py-1.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      m.result === 'W' ? 'bg-emerald-400' : 'bg-[#FF4655]'
                    }`}
                  />
                  <span className="font-medium text-white">{m.map}</span>
                  <span className="text-slate-400">{m.score}</span>
                </div>
                <span
                  className={`font-bold ${
                    m.rrDelta >= 0 ? 'text-emerald-400' : 'text-[#FF6B77]'
                  }`}
                >
                  {m.rrDelta >= 0 ? `+${m.rrDelta}` : m.rrDelta} RR
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
