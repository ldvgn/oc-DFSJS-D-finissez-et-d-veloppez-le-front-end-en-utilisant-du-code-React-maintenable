# Architecture Télésport

Ceci est la documentation de la nouvelle architecture front-end.
Pour le détail de l'audit initial voir [notes-architecture.md](./notes-architecture.md).

## Arborescence des dossiers

```txt
src/
├── components/       # composants "dumb" : UI pure, aucune logique métier ni accès aux données
│   ├── Chart.tsx
│   ├── Header.tsx
│   ├── Indicator.tsx
│   ├── LinkButton.tsx
│   └── StatusMessage.tsx
├── hooks/            # point d'accès unique aux données
│   └── useData.ts
├── models/           # interfaces TypeScript
│   └── olympic.ts
├── pages/            # composants "smart" : orchestrent useData et le rendu
│   ├── country.tsx
│   ├── home.tsx
│   └── not-found.tsx
├── App.tsx           # assemble l'application, ne fait que du routing
├── main.tsx
└── index.css
```

### Schéma des dépendances

```mermaid
flowchart TD
    App["App.tsx"] --> Home[pages/home.tsx]
    App --> Country[pages/country.tsx]
    App --> NotFound[pages/not-found.tsx]
    Country --> NotFound

    Home --> Header[components/Header.tsx]
    Home --> Indicator[components/Indicator.tsx]
    Home --> Chart[components/Chart.tsx]
    Home --> StatusMessage[components/StatusMessage.tsx]

    Country --> Header
    Country --> Indicator
    Country --> Chart
    Country --> LinkButton[components/LinkButton.tsx]
    Country --> StatusMessage

    NotFound --> Header
    NotFound --> LinkButton

    Home --> useData
    Country --> useData
    useData --> Models["models/olympic.ts"]
```

## Rôles des dossiers

### `components/` — composants dumb

Composants purement présentationnels : ils reçoivent des props et affichent, sans jamais appeler `useData` ni contenir de logique métier.

| Composant           | Rôle                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `Header.tsx`        | En-tête réutilisable (titre, description, eyebrow optionnel) partagé entre `home`, `country` et `not-found`                      |
| `Indicator.tsx`     | Carte affichant un indicateur/statistique (label + valeur + couleur) — évite la duplication entre le dashboard et la page détail |
| `Chart.tsx`         | Wrapper Chart.js typé (camembert ou courbe), reçoit les données déjà préparées par la page appelante                             |
| `LinkButton.tsx`    | Bouton de navigation (`react-router-dom` `Link`) stylé                                                                           |
| `StatusMessage.tsx` | Message centré pour les états de chargement / vide                                                                               |

### `pages/` — composants smart

Composants qui récupèrent les données via `useData`, gèrent les états (loading / vide / erreur de route) et assemblent les composants dumb pour le rendu.

| Page            | Route             | Rôle                                                                                                                                   |
| --------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `home.tsx`      | `/`               | Dashboard : liste des pays, indicateurs globaux, camembert des médailles (clic → navigation vers le pays)                              |
| `country.tsx`   | `/country/:id`    | Page détail d'un pays : indicateurs, courbe d'évolution des médailles. Redirige vers `/not-found` si l'`id` ne correspond à aucun pays |
| `not-found.tsx` | `/not-found`, `*` | Page d'erreur générique (route inconnue ou pays introuvable)                                                                           |

### `hooks/useData.ts` — accès aux données

Unique point d'accès aux données de l'application :

- `useData()` : hook retournant `{ data, isLoading }`. Simule pour l'instant la latence d'un appel réseau via `setTimeout`
- `calculateTotalMedals(country)` / `calculateTotalAthletes(country)` : fonctions utilitaires dérivant des totaux à partir d'un `Olympic`.

### `models/olympic.ts` — typage

Interfaces TypeScript partagées (`Olympic`, `Participation`), utilisées par `useData` et par toutes les pages/composants qui manipulent ces données. Aucun `any` dans le code.

## Gestion des états

- **loading** : porté par `useData` (`isLoading`), affiché via `StatusMessage`
- **empty** : déduit de `data.length === 0` dans `home.tsx`, affiché via `StatusMessage`
- **erreur de navigation** : gérée dans `country.tsx` via une redirection (`<Navigate to="/not-found" />`) si l'`id` de l'URL ne correspond à aucun pays, et dans `App.tsx` via une route catch-all (`*`) vers `NotFound`

## Préparation à l'intégration back-end

- `src/hooks/useData.ts` est l'unique point d'accès aux données de l'application. Le `setTimeout` ainsi que le tableau statique sera remplacé par `fetch` lors de l'implémentation de l'API.
- les composants `home.tsx` et `country.tsx` consomment le hook `useData` sans savoir d'où viennent les données. Ce qui permettra de ne pas avoir à retoucher à ces pages lorsque l'API sera livrée.
