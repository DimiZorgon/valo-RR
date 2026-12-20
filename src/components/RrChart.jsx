import { useState } from 'react';
import { BarChart3 } from 'lucide-react';

export default function RrChart({ matches = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!matches.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-white/10 bg-[#16222E] text-sm text-slate-400">
        Aucune donnée compétitive récente à afficher.
      </div>
    );
  }

  // Chronologique : plus ancien à gauche, plus récent à droite
  const ordered = [...matches].reverse();
  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 26;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const maxRr = Math.max(100, ...ordered.map((m) => m.rrAfter ?? 0));
  const minRr = 0;

  const points = ordered.map((m, i) => {
    const x =
      ordered.length === 1
        ? padX + plotW / 2
        : padX + (i / (ordered.length - 1)) * plotW;
    const val = Math.max(minRr, Math.min(maxRr, m.rrAfter ?? 0));
    const y = padY + plotH - ((val - minRr) / Math.max(1, maxRr - minRr)) * plotH;
    return { x, y, match: m, index: i };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${points[0].x},${padY + plotH} ${polylinePoints} ${points[points.length - 1].x},${padY + plotH}`;
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="rounded-xl border border-white/10 bg-[#16222E] p-5 shadow-lg">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#FF4655]" />
          <h3 className="font-display text-lg font-bold tracking-wide text-white">
            Évolution RR ({ordered.length} dernières parties)
          </h3>
        </div>
        {activePoint ? (
          <div className="flex items-center gap-2 rounded bg-[#0F1923] px-2.5 py-1 text-xs">
            <span
              className={`font-bold ${
                activePoint.match.result === 'W' ? 'text-emerald-400' : 'text-[#FF4655]'
              }`}
            >
              {activePoint.match.result === 'W' ? 'Victoire' : activePoint.match.result === 'D' ? 'Égalité' : 'Défaite'}
            </span>
            <span className="text-slate-300">{activePoint.match.map}</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300">{activePoint.match.score}</span>
            <span className="text-slate-500">•</span>
            <span className="font-semibold text-white">{activePoint.match.rrAfter} RR</span>
            <span
              className={
                activePoint.match.rrDelta >= 0 ? 'text-emerald-400' : 'text-[#FF4655]'
              }
            >
              ({activePoint.match.rrDelta >= 0 ? `+${activePoint.match.rrDelta}` : activePoint.match.rrDelta})
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Survolez un point pour les détails</span>
        )}
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full overflow-visible"
          role="img"
          aria-label="Graphique d'évolution des RR"
        >
          <defs>
            <linearGradient id="rrAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF4655" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#FF4655" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Lignes de grille horizontales */}
          {[0, 25, 50, 75, 100].map((tick) => {
            if (tick > maxRr) return null;
            const y = padY + plotH - (tick / maxRr) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Aire sous la courbe */}
          <polygon points={areaPoints} fill="url(#rrAreaGrad)" />

          {/* Courbe RR */}
          <polyline
            fill="none"
            stroke="#FF4655"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polylinePoints}
          />

          {/* Points interactifs */}
          {points.map((p) => {
            const isWin = p.match.result === 'W';
            const isActive = hoveredIdx === p.index;
            return (
              <g
                key={p.match.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(p.index)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Zone de capture agrandie */}
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 6.5 : 4.5}
                  fill={isWin ? '#10B981' : '#FF4655'}
                  stroke="#0F1923"
                  strokeWidth="2"
                />
                <text
                  x={p.x}
                  y={height - 4}
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-semibold"
                >
                  {p.match.rrDelta >= 0 ? `+${p.match.rrDelta}` : p.match.rrDelta}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
