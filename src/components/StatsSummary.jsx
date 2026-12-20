import { Crosshair, Flame, Percent, Swords } from 'lucide-react';

export default function StatsSummary({ stats, matchCount }) {
  const cards = [
    {
      label: `Winrate (${matchCount} dernières)`,
      value: `${stats.winrateRecent}%`,
      sub: 'Parties compétitives récentes',
      icon: Flame,
      accent: stats.winrateRecent >= 50 ? 'text-emerald-400' : 'text-[#FF4655]',
    },
    {
      label: 'Winrate Saison',
      value: stats.winrateSeason !== null ? `${stats.winrateSeason}%` : '—',
      sub:
        stats.gamesSeason > 0
          ? `${stats.winsSeason}V / ${stats.gamesSeason - stats.winsSeason}D (${stats.gamesSeason} matchs)`
          : 'Acte en cours',
      icon: Percent,
      accent:
        stats.winrateSeason === null
          ? 'text-slate-300'
          : stats.winrateSeason >= 50
            ? 'text-emerald-400'
            : 'text-[#FF4655]',
    },
    {
      label: 'Ratio K/D',
      value: stats.kdRatio.toFixed(2),
      sub: `${stats.avgKills} K / ${stats.avgDeaths} D par match`,
      icon: Crosshair,
      accent: stats.kdRatio >= 1 ? 'text-emerald-400' : 'text-amber-400',
    },
    {
      label: 'Kills moyens',
      value: stats.avgKills,
      sub: `Sur ${matchCount} parties`,
      icon: Swords,
      accent: 'text-sky-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-white/10 bg-[#16222E] p-4 shadow-sm"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">{card.label}</span>
              <Icon className="h-4 w-4 opacity-70" />
            </div>
            <div className={`mt-2 font-display text-2xl font-bold ${card.accent}`}>
              {card.value}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
