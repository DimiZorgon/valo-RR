import { useState } from 'react';

export default function RrChart({ matches = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!matches.length) {
    return (
      <div className="flex h-64 items-center justify-center border border-[#ECE8E1]/12 bg-[#14202B] text-sm text-[#8B97A4]">
        Aucune partie compétitive récente.
      </div>
    );
  }

  const ordered = [...matches].reverse();
  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 26;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const maxRr = Math.max(100, ...ordered.map((m) => m.rrAfter ?? 0));

  const points = ordered.map((m, i) => {
    const x =
      ordered.length === 1
        ? padX + plotW / 2
        : padX + (i / (ordered.length - 1)) * plotW;
    const val = Math.max(0, Math.min(maxRr, m.rrAfter ?? 0));
    const y = padY + plotH - (val / Math.max(1, maxRr)) * plotH;
    return { x, y, match: m, index: i };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${points[0].x},${padY + plotH} ${polylinePoints} ${points[points.length - 1].x},${padY + plotH}`;
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="border border-[#ECE8E1]/12 bg-[#14202B] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE8E1]/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="h-4 w-1 bg-[#FF4655]" />
          <h3 className="font-display text-lg font-bold uppercase tracking-wider text-[#ECE8E1]">
            Évolution RR ({ordered.length} dernières)
          </h3>
        </div>
        {activePoint ? (
          <div className="flex items-center gap-2 border border-[#ECE8E1]/15 bg-[#0F1923] px-2.5 py-1 font-mono-num text-[11px]">
            <span
              className={`font-bold ${
                activePoint.match.result === 'W' ? 'text-emerald-400' : 'text-[#FF4655]'
              }`}
            >
              {activePoint.match.result}
            </span>
            <span className="text-[#ECE8E1]">{activePoint.match.map}</span>
            <span className="text-[#5F6E7D]">/</span>
            <span className="text-[#C8D0D8]">{activePoint.match.score}</span>
            <span className="text-[#5F6E7D]">/</span>
            <span className="font-bold text-white">{activePoint.match.rrAfter} RR</span>
            <span
              className={
                activePoint.match.rrDelta >= 0 ? 'text-emerald-400' : 'text-[#FF4655]'
              }
            >
              ({activePoint.match.rrDelta >= 0 ? `+${activePoint.match.rrDelta}` : activePoint.match.rrDelta})
            </span>
          </div>
        ) : (
          <span className="font-mono-num text-[11px] uppercase tracking-wider text-[#5F6E7D]">
            Survoler un point
          </span>
        )}
      </div>

      <div className="w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full overflow-visible"
          role="img"
          aria-label="Graphique d'évolution des RR"
        >
          <defs>
            <linearGradient id="rrAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF4655" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FF4655" stopOpacity="0" />
            </linearGradient>
          </defs>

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
                  stroke="rgba(236,232,225,0.08)"
                />
                <text
                  x={padX - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-[#5F6E7D] font-mono text-[10px]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          <polygon points={areaPoints} fill="url(#rrAreaGrad)" />

          <polyline
            fill="none"
            stroke="#FF4655"
            strokeWidth="2"
            strokeLinejoin="miter"
            points={polylinePoints}
          />

          {points.map((p) => {
            const isWin = p.match.result === 'W';
            const isActive = hoveredIdx === p.index;
            const size = isActive ? 9 : 6;
            return (
              <g
                key={p.match.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(p.index)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                <rect
                  x={p.x - size / 2}
                  y={p.y - size / 2}
                  width={size}
                  height={size}
                  fill={isWin ? '#10B981' : '#FF4655'}
                  stroke="#0F1923"
                  strokeWidth="1.5"
                />
                <text
                  x={p.x}
                  y={height - 4}
                  textAnchor="middle"
                  className="fill-[#8B97A4] font-mono text-[10px] font-semibold"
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
