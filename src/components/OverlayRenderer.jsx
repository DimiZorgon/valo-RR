import { getRankMeta, getRrProgressPercent } from '../utils/ranks';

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
          className={`${dim} shrink-0 object-contain`}
        />
      );
    }
    return (
      <div
        className={`${dim} flex shrink-0 items-center justify-center border border-[#ECE8E1]/15 font-display text-sm font-bold`}
        style={{ backgroundColor: meta.bg, color: meta.color }}
      >
        {meta.label.slice(0, 2).toUpperCase()}
      </div>
    );
  };

  if (config.style === 'compact') {
    return (
      <div
        style={{ ...bgStyle, borderColor: `${accent}66`, borderLeftColor: accent }}
        className="valo-cut-sm w-76 border border-l-3 p-3.5 text-[#ECE8E1]"
      >
        <div className="flex items-center gap-3">
          <RankBadge size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-display text-xl font-extrabold uppercase leading-none tracking-wide">
                {meta.label}
              </span>
              <span
                className={`border px-1.5 py-0.5 font-mono-num text-[11px] font-bold ${
                  delta >= 0
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-[#FF4655]/40 bg-[#FF4655]/15 text-[#FF6B77]'
                }`}
              >
                {delta >= 0 ? `+${delta}` : delta}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between font-mono-num text-xs">
              <span className="truncate text-[#8B97A4]">
                {player.name}#{player.tag}
              </span>
              <span className="font-bold text-white">{rank.rr} RR</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-[#ECE8E1]/10">
              <div
                className="h-full transition-[width] duration-300"
                style={{ width: `${progress}%`, backgroundColor: accent }}
              />
            </div>
          </div>
        </div>

        {(config.showWinrate || config.showKd || config.showHistory) && (
          <div className="mt-3 flex items-center justify-between border-t border-[#ECE8E1]/10 pt-2.5 font-mono-num text-xs">
            <div className="flex items-center gap-3">
              {config.showWinrate && (
                <div>
                  <span className="text-[#8B97A4]">WR </span>
                  <span className="font-bold text-white">{stats.winrateRecent}%</span>
                </div>
              )}
              {config.showKd && (
                <div>
                  <span className="text-[#8B97A4]">K/D </span>
                  <span className="font-bold text-white">{stats.kdRatio.toFixed(2)}</span>
                </div>
              )}
            </div>
            {config.showHistory && lastMatches.length > 0 && (
              <div className="flex items-center gap-1">
                {lastMatches.map((m) => (
                  <span
                    key={m.id}
                    className={`flex h-4 w-4 items-center justify-center text-[10px] font-bold ${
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

  if (config.style === 'bar') {
    return (
      <div
        style={{ ...bgStyle, borderLeftColor: accent }}
        className="valo-cut-sm inline-flex items-center gap-4 border border-[#ECE8E1]/15 border-l-4 px-4 py-2.5 text-[#ECE8E1]"
      >
        <div className="flex items-center gap-2.5">
          <RankBadge size="sm" />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-extrabold uppercase leading-none tracking-wide">
                {meta.label}
              </span>
              <span className="font-mono-num text-xs font-bold" style={{ color: accent }}>
                {rank.rr} RR
              </span>
            </div>
            <div className="mt-1 h-1 w-28 bg-[#ECE8E1]/10">
              <div
                className="h-full"
                style={{ width: `${progress}%`, backgroundColor: accent }}
              />
            </div>
          </div>
        </div>

        {config.showWinrate && (
          <div className="border-l border-[#ECE8E1]/12 pl-3.5 text-center">
            <div className="text-[10px] uppercase tracking-widest text-[#8B97A4]">WR</div>
            <div className="font-mono-num text-sm font-bold text-white">
              {stats.winrateRecent}%
            </div>
          </div>
        )}

        {config.showKd && (
          <div className="border-l border-[#ECE8E1]/12 pl-3.5 text-center">
            <div className="text-[10px] uppercase tracking-widest text-[#8B97A4]">K/D</div>
            <div className="font-mono-num text-sm font-bold text-white">
              {stats.kdRatio.toFixed(2)}
            </div>
          </div>
        )}

        {config.showHistory && lastMatches.length > 0 && (
          <div className="flex items-center gap-1 border-l border-[#ECE8E1]/12 pl-3.5 font-mono-num">
            {lastMatches.slice(0, 4).map((m) => (
              <span
                key={m.id}
                className={`px-1.5 py-0.5 text-[11px] font-bold ${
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

  return (
    <div
      style={{ ...bgStyle, borderColor: `${accent}55` }}
      className="valo-cut w-84 border text-[#ECE8E1]"
    >
      <div className="h-1 w-full" style={{ backgroundColor: accent }} />
      <div className="p-4">
        <div className="flex items-center gap-3">
          <RankBadge size="lg" />
          <div>
            <p className="font-mono-num text-[11px] uppercase tracking-wider text-[#8B97A4]">
              {player.name}#{player.tag}
            </p>
            <h3
              className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide"
              style={{ color: meta.color }}
            >
              {meta.label}
            </h3>
            <p className="mt-1 font-mono-num text-xs font-bold text-white">
              {rank.rr} / 100 RR
              <span className={`ml-2 ${delta >= 0 ? 'text-emerald-400' : 'text-[#FF6B77]'}`}>
                ({delta >= 0 ? `+${delta}` : delta})
              </span>
            </p>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full bg-[#ECE8E1]/10">
          <div
            className="h-full transition-[width] duration-300"
            style={{ width: `${progress}%`, backgroundColor: accent }}
          />
        </div>

        {(config.showWinrate || config.showKd) && (
          <div className="mt-3 grid grid-cols-2 divide-x divide-[#ECE8E1]/10 border border-[#ECE8E1]/10 bg-[#0F1923]/60">
            {config.showWinrate && (
              <div className="px-3 py-2">
                <div className="text-[10px] uppercase tracking-widest text-[#8B97A4]">
                  Winrate
                </div>
                <div className="font-mono-num text-base font-bold text-white">
                  {stats.winrateRecent}%
                </div>
              </div>
            )}
            {config.showKd && (
              <div className="px-3 py-2">
                <div className="text-[10px] uppercase tracking-widest text-[#8B97A4]">
                  Ratio K/D
                </div>
                <div className="font-mono-num text-base font-bold text-white">
                  {stats.kdRatio.toFixed(2)}
                </div>
              </div>
            )}
          </div>
        )}

        {config.showHistory && lastMatches.length > 0 && (
          <div className="mt-3 divide-y divide-[#ECE8E1]/8 border border-[#ECE8E1]/10 bg-[#0F1923]/60">
            {lastMatches.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className={`flex items-center justify-between border-l-2 px-2.5 py-1.5 font-mono-num text-xs ${
                  m.result === 'W' ? 'border-l-emerald-400' : 'border-l-[#FF4655]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold uppercase tracking-wide text-white">
                    {m.map}
                  </span>
                  <span className="text-[#8B97A4]">{m.score}</span>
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
