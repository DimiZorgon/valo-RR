# VALO HUD — Stats Valorant & Overlay OBS

Application web statique légère (**Vite + React + Tailwind CSS**) dédiée au suivi des statistiques compétitives Valorant et à la génération d'overlays OBS 100 % transparents via l'API **HenrikDev**.

## Fonctionnalités

- **Page principale (`/`) — Dashboard & Studio** :
  - **Connexion API HenrikDev** : recherche par Riot ID (`Pseudo#Tag`) et région (`eu`, `na`, `ap`, `kr`) avec sauvegarde `localStorage`.
  - **Clé API** : configurée via `.env` (`VITE_HENRIK_API_KEY`) ou saisie optionnelle dans l'interface.
  - **Tableau de bord** : rang actuel, barre de progression RR, winrate récent/saison, ratio K/D, graphique interactif SVG des 10 dernières parties compétitives et historique détaillé.
  - **Studio Overlay OBS** : 3 styles (*Compact*, *Carte complète*, *Barre horizontale*), options temps réel, prévisualisation (*in-game*, *damier transparent*, *Chroma Key vert*) et génération de l'URL prête à copier.
- **Page dédiée (`/overlay/`)** :
  - Fond strictement transparent (`background: transparent`), sans barre de navigation.
  - Lecture des paramètres URL (`name`, `tag`, `region`, `style`, `winrate`, `kd`, `history`, `accent`, `opacity`, `refresh`).
  - Rafraîchissement automatique toutes les 60 secondes (configurable via `?refresh=60`).

## Configuration

1. Installer les dépendances :
   ```bash
   npm install
   ```

2. Configurer la clé API HenrikDev :
   ```bash
   cp .env.example .env
   ```
   Renseignez `VITE_HENRIK_API_KEY=votre_cle` dans `.env`.

## Développement

```bash
npm run dev
```

- Dashboard & Studio : `http://localhost:5173/`
- Overlay OBS : `http://localhost:5173/overlay/?name=Pseudo&tag=EUW&region=eu&style=compact`

## Build statique (`dist/`)

```bash
npm run build
```

Le dossier `dist/` contient le site statique prêt à être hébergé (Netlify, Vercel, GitHub Pages, Cloudflare Pages, etc.) avec deux points d'entrée :
- `dist/index.html` (`/`)
- `dist/overlay/index.html` (`/overlay/`)
