import { getRankMeta, getRrProgressPercent } from '../utils/ranks';

export default function RankCard({ player, rank }) {
  const meta = getRankMeta(rank.tierName);
  const peakMeta = rank.peakTierName ? getRankMeta(rank.peakTierName) : null;
  const progress = getRrProgressPercent(rank.rr, rank.tierName);
  const delta = rank.lastRrChange ?? 0;

  return (
    <div className="valo-cut relative border border-[#ECE8E1]/12 bg-[#14202B] p-5">
      <div
        className="absolute inset-x-0 top-0 h-0.5"
        style={{ backgroundColor: meta.color }}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {rank.tierIconUrl ? (
            <img
              src={rank.tierIconUrl}
              alt={meta.label}
              className="h-16 w-16 shrink-0 object-contain"
            />
          ) : (
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#ECE8E1]/15 font-display text-2xl font-bold"
              style={{ backgroundColor: meta.bg, color: meta.color }}
            >
              {meta.tierNumber || meta.label.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <p className="font-mono-num text-xs uppercase tracking-wider text-[#8B97A4]">
              {player.name}
              <span className="text-[#5F6E7D]">#{player.tag}</span> // {player.region}
            </p>
            <h2
              className="mt-0.5 font-display text-3xl font-extrabold uppercase leading-none tracking-wide"
              style={{ color: meta.color }}
            >
              {meta.label}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num text-[11px] text-[#8B97A4]">
              <span>{rank.elo ? `${rank.elo} ELO` : 'COMPÉTITIF'}</span>
              {peakMeta && <span className="text-[#C8D0D8]">PEAK {peakMeta.label}</span>}
            </div>
          </div>
        </div>

        <span
          className={`border px-2 py-0.5 font-mono-num text-xs font-bold ${
            delta >= 0
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
              : 'border-[#FF4655]/40 bg-[#FF4655]/10 text-[#FF6B77]'
          }`}
        >
          {delta >= 0 ? `+${delta}` : delta} RR
        </span>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
            Progression palier
          </span>
          <span className="font-mono-num text-sm font-bold text-[#ECE8E1]">
            {rank.rr} <span className="text-xs font-normal text-[#8B97A4]">/ 100 RR</span>
          </span>
        </div>
        <div className="h-2 w-full bg-[#0F1923]">
          <div
            className="h-full transition-[width] duration-300"
            style={{
              width: `${progress}%`,
              backgroundColor: meta.color,
            }}
          />
        </div>
      </div>
    </div>
  );
}
