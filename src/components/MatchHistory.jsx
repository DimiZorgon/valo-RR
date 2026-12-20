export default function MatchHistory({ matches = [] }) {
  return (
    <div className="border border-[#ECE8E1]/12 bg-[#14202B] p-5">
      <div className="mb-4 flex items-center justify-between border-b border-[#ECE8E1]/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="h-4 w-1 bg-[#FF4655]" />
          <h3 className="font-display text-lg font-bold uppercase tracking-wider text-[#ECE8E1]">
            Historique compétitif
          </h3>
        </div>
        <span className="font-mono-num text-[11px] uppercase tracking-wider text-[#8B97A4]">
          {matches.length} matchs
        </span>
      </div>

      {!matches.length ? (
        <p className="py-8 text-center text-sm text-[#8B97A4]">
          Aucun match compétitif récent.
        </p>
      ) : (
        <div className="divide-y divide-[#ECE8E1]/8 border border-[#ECE8E1]/10 bg-[#0F1923]">
          {matches.map((m) => {
            const isWin = m.result === 'W';
            const isDraw = m.result === 'D';
            const kd = (m.kills / Math.max(1, m.deaths)).toFixed(2);
            return (
              <div
                key={m.id}
                className={`grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 border-l-3 px-3 py-2.5 sm:gap-5 sm:px-4 ${
                  isWin
                    ? 'border-l-emerald-500'
                    : isDraw
                      ? 'border-l-[#8B97A4]'
                      : 'border-l-[#FF4655]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-base font-bold uppercase tracking-wide text-[#ECE8E1]">
                      {m.map}
                    </span>
                    <span className="border border-[#ECE8E1]/12 bg-[#14202B] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A3B0BD]">
                      {m.agent}
                    </span>
                  </div>
                  <p className="font-mono-num text-[10px] text-[#5F6E7D]">
                    {m.dateLabel || 'Compétitif'}
                  </p>
                </div>

                <div className="text-right font-mono-num text-sm font-bold text-[#ECE8E1]">
                  {m.score}
                </div>

                <div className="hidden text-right font-mono-num sm:block">
                  <div className="text-xs text-[#ECE8E1]">
                    {m.kills}/<span className="text-[#FF6B77]">{m.deaths}</span>/{m.assists}
                  </div>
                  <div className="text-[10px] text-[#5F6E7D]">K/D {kd}</div>
                </div>

                <div
                  className={`w-16 border py-1 text-center font-mono-num text-xs font-bold ${
                    m.rrDelta >= 0
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                      : 'border-[#FF4655]/35 bg-[#FF4655]/10 text-[#FF6B77]'
                  }`}
                >
                  {m.rrDelta >= 0 ? `+${m.rrDelta}` : m.rrDelta}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
