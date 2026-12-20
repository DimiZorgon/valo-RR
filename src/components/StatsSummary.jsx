export default function StatsSummary({ stats, matchCount }) {
  const items = [
    {
      label: `Winrate (${matchCount}G)`,
      value: `${stats.winrateRecent}%`,
      sub: 'Compétitif récent',
      accent: stats.winrateRecent >= 50 ? 'text-emerald-400' : 'text-[#FF4655]',
    },
    {
      label: 'Winrate Acte',
      value: stats.winrateSeason !== null ? `${stats.winrateSeason}%` : '—',
      sub:
        stats.gamesSeason > 0
          ? `${stats.winsSeason}V - ${stats.gamesSeason - stats.winsSeason}D`
          : 'Acte en cours',
      accent:
        stats.winrateSeason === null
          ? 'text-[#C8D0D8]'
          : stats.winrateSeason >= 50
            ? 'text-emerald-400'
            : 'text-[#FF4655]',
    },
    {
      label: 'Ratio K/D',
      value: stats.kdRatio.toFixed(2),
      sub: `${stats.avgKills}K / ${stats.avgDeaths}D moy.`,
      accent: stats.kdRatio >= 1 ? 'text-emerald-400' : 'text-amber-400',
    },
    {
      label: 'Kills / Match',
      value: String(stats.avgKills),
      sub: `Sur ${matchCount} parties`,
      accent: 'text-[#ECE8E1]',
    },
  ];

  return (
    <div className="grid grid-cols-2 divide-x divide-y divide-[#ECE8E1]/10 border border-[#ECE8E1]/12 bg-[#14202B] sm:grid-cols-4 sm:divide-y-0">
      {items.map((item) => (
        <div key={item.label} className="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-[#8B97A4]">
            {item.label}
          </div>
          <div className={`mt-2 font-mono-num text-2xl font-bold ${item.accent}`}>
            {item.value}
          </div>
          <div className="mt-1 font-mono-num text-[11px] text-[#5F6E7D]">{item.sub}</div>
        </div>
      ))}
    </div>
  );
}
