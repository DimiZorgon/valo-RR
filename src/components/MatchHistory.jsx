import { History } from 'lucide-react';

export default function MatchHistory({ matches = [] }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#16222E] p-5 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#FF4655]" />
          <h3 className="font-display text-lg font-bold tracking-wide text-white">
            Derniers matchs compétitifs
          </h3>
        </div>
        <span className="text-xs text-slate-400">{matches.length} parties</span>
      </div>

      {!matches.length ? (
        <p className="py-8 text-center text-sm text-slate-400">
          Aucun match compétitif récent trouvé.
        </p>
      ) : (
        <div className="space-y-2">
          {matches.map((m) => {
            const isWin = m.result === 'W';
            const isDraw = m.result === 'D';
            const kd = (m.kills / Math.max(1, m.deaths)).toFixed(2);
            return (
              <div
                key={m.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#0F1923]/80 px-3.5 py-2.5 transition hover:border-white/15 ${
                  isWin
                    ? 'border-l-4 border-l-emerald-500'
                    : isDraw
                      ? 'border-l-4 border-l-slate-400'
                      : 'border-l-4 border-l-[#FF4655]'
                }`}
              >
                <div className="flex min-w-[160px] items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded text-xs font-bold ${
                      isWin
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : isDraw
                          ? 'bg-slate-500/20 text-slate-300'
                          : 'bg-[#FF4655]/15 text-[#FF4655]'
                    }`}
                  >
                    {m.result}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{m.map}</span>
                      <span className="rounded bg-white/5 px-1.5 py-0.5 text-[11px] text-slate-300">
                        {m.agent}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{m.dateLabel || 'Compétitif'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-right">
                  <div>
                    <div className="font-display text-base font-bold text-white">{m.score}</div>
                    <div className="text-[11px] text-slate-500">Score</div>
                  </div>

                  <div className="min-w-[84px]">
                    <div className="text-sm font-semibold text-slate-200">
                      {m.kills} / <span className="text-[#FF6B77]">{m.deaths}</span> / {m.assists}
                    </div>
                    <div className="text-[11px] text-slate-500">K/D {kd}</div>
                  </div>

                  <div
                    className={`min-w-[66px] rounded px-2 py-1 text-center text-xs font-bold ${
                      m.rrDelta >= 0
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-[#FF4655]/15 text-[#FF6B77]'
                    }`}
                  >
                    {m.rrDelta >= 0 ? `+${m.rrDelta}` : m.rrDelta} RR
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
