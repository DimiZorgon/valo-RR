import { Award, TrendingDown, TrendingUp } from 'lucide-react';
import { getRankMeta, getRrProgressPercent } from '../utils/ranks';

export default function RankCard({ player, rank }) {
  const meta = getRankMeta(rank.tierName);
  const peakMeta = rank.peakTierName ? getRankMeta(rank.peakTierName) : null;
  const progress = getRrProgressPercent(rank.rr, rank.tierName);
  const delta = rank.lastRrChange ?? 0;

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#16222E] p-5 shadow-lg">
      {/* Liseré d'accent supérieur */}
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: meta.color }}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {rank.tierIconUrl ? (
            <img
              src={rank.tierIconUrl}
              alt={meta.label}
              className="h-16 w-16 shrink-0 object-contain drop-shadow"
            />
          ) : (
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-white/10 font-display text-xl font-bold"
              style={{ backgroundColor: meta.bg, color: meta.color }}
            >
              {meta.tierNumber || meta.label.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {player.name}
              <span className="text-slate-500">#{player.tag}</span> ·{' '}
              <span className="uppercase">{player.region}</span>
            </p>
            <h2
              className="mt-0.5 font-display text-2xl font-bold tracking-wide"
              style={{ color: meta.color }}
            >
              {meta.label}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
              <span>{rank.elo ? `${rank.elo} ELO` : 'Compétitif'}</span>
              {peakMeta && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Award className="h-3.5 w-3.5 text-amber-400" />
                    Peak : {peakMeta.label}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Badge dernière variation RR */}
        <div
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold ${
            delta >= 0
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              : 'bg-[#FF4655]/15 text-[#FF6B77] border border-[#FF4655]/30'
          }`}
        >
          {delta >= 0 ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" />
          )}
          {delta >= 0 ? `+${delta}` : delta} RR
        </div>
      </div>

      {/* Barre de progression RR */}
      <div className="mt-5">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Progression RR
          </span>
          <span className="font-display text-lg font-bold text-white">
            {rank.rr} <span className="text-xs font-normal text-slate-400">/ 100 RR</span>
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0F1923]">
          <div
            className="h-full rounded-full transition-all duration-500"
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
