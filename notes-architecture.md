# Audit Télésport : notes d'architecture

## Points hors périmètre

Des mises à jour des bibliothèques sont à prévoir. Elles semblent être majoritairement liées à des dépendances de dev (version mineur). Néanmoins une version majeur de `react-router` règlerait la vulnérabilité et le warning dans la console du navigateur.

## Problèmes identifiés

### Typage

> [!NOTE]
>
> - Anti-pattern 3 : Utilisation de `any` — typer pour garder les bénéfices TypeScript.

Pour rappel les types ont été fournis dans le cahier des charges, ainsi que l'emplacement `src/models/` (cf. p.5 du cahier des charges).

```ts
export interface Participation {
  id: number;
  year: number;
  city: string;
  medalsCount: number;
  athleteCount: number;
}
export interface Olympic {
  id: number;
  country: string;
  participations: Participation[];
}
```

> [!WARNING]
> le `olympicsData` actuel ne semble pas respecter le typage du cahier des charges (ex : `name: 'États-Unis'` au lieu de `country: 'États-Unis'`).
> **L'utilisation de `any` a empêché de voir cette erreur.**

### Placement (logique et données)

> [!NOTE]
>
> - Anti-pattern 1 : Données hardcodées dans le composant
> - Anti-pattern 2 : Composant incohérent avec le nom du fichier
> - Anti-pattern 4 : useEffect avec logique lourde dans le composant
> - Anti-pattern 6 : Logique métier complexe directement dans le composant (cf. calculateTotalMedals)
> - Anti-pattern 9 : Plusieurs composants dans le même fichier — un fichier par composant recommandé.
> - Anti-pattern 10 : Préparation des données du graphique dans le composant — extraire dans une fonction ou un hook pour séparer UI et > logique. https://react.dev/learn/thinking-in-react
> - Anti-pattern 11 : Routing dans App.tsx — idéalement : module dédié. → le role de App devrait servir à assembler l'application donc juste le router rien de plus

#### Les données et la logique dans `src/hooks/useData.ts`

1. Stockage temporaire des données en atttendant l'API
   → **`olympicsData`** (L.28 à 144) à déplacer ici

2. Un Custom Hook chargé de retourner les données olympiques ainsi que l'état Loading. Pour le moment on simule la latence d'un serveur via `setTimeout` mais qui sera remplacé par l'appel API en `fetch`
   → **`useEffect`** (L.154 à 162) à déplacer ici

3. Deux fonctions utilitaires liées à la donnée à déplacer ici :
   - `calculateTotalMedals` (L.165 à 170) (dupliqué avec `totalMedals` en L.276 à 279)
   - `totalAthletes` (L.280 à 283) à renommer en `calculateTotalAthletes` pour la cohérence des noms

#### Un composant par fichier

le nom du fichier reflète le composant qu'il exporte, ainsi :

- le composant `Home` dans `pages/home.tsx`
- le composant `Country` dans `pages/country.tsx`
  → conséquence : une fois `Home` et `Country` déplacés dans `pages/`, `App.tsx` ne contient plus que le routeur.

#### Préparer les données pour les graphiques

- création d'un composant `Chart.tsx` en y spécifiant un type.
  → devra rester un composant dumb, le parent transmettra la donnée

### Duplication

> [!NOTE]
>
> - Anti-pattern 8 — Cartes dupliquées — extraire en composant réutilisable (Indicator.tsx).

1. **Cartes dupliquées** (L.234 à 245; L.338 à 351) : création d'un composant `Indicator.tsx`
2. **Header.tsx** : construire un composant pour ne pas répéter le header (cf. "la page d’accueil et la page de détails d’un pays ont une structure d’en-tête similaire" dans le cahier des charges p.6)
3. **Classes tailwindCSS répétées :**
   - body : `min-h-screen bg-gray-900 text-white p-8` (L.219 et 332)
   - h1 : `text-4xl font-bold mb-8` (L.221 et 334)
   - h3 à transformer en h2 : `text-xl font-semibold mb-2` (L.235, 241, 339, 345, 349)

> [!TIP]
> Les classes TailwindCSS sont à traiter en utilisant la directive `@layer base {[...]}` ce qui renforcera l'hamonisation générale.
> Il ne s'agira pas de mettre en place des classes sémantiques déconseillées par TailwindCSS

### Gestion des états

> [!NOTE]
>
> - Anti-pattern 7 — État de chargement dérivé des données au lieu d'un état dédié (loading/error).

Le code actuel confond "chargement en cours" et "aucune donnée" (cf. `if (!data) return <div>Chargement...</div>` (L.176 à 178)).

Les 3 état attendus :

- **loading** : géré dans `useEffect` dans le Custom Hook
- **empty** : est une valeur déduite de data, directement dans la page
  ```tsx
  const { data, loading, error } = useData();
  if (loading) return <p>Chargement...</p>;
  if (error) return <p>Une erreur s'est produite</p>;
  if (data.length === 0) return <p>Aucune donnée</p>;
  ```
- **error** :
  - non géré dans le useData car pour le moment on n'a pas d'appel API donc on ne tombera pas dans ce cas.
  - dans `App.tsx` : déclarer un route vers `not-found` dans le cas où le pattern de la route n'existe pas
  - dans `country.tsx` : faire une redirection dans le cas où la route match avec un pattern (cf. `country/:id`) mais que l'id du pays n'existe pas dans `data`.

### Divers

> [!NOTE]
>
> - Anti-pattern 5 — console.log à retirer.

1. **Résidu de debug :** les console.log sont à retirer (L.156, 160, 269, 274 et 371)
2. Le **bouton retour** n'est pas présent dans la page détail. (cf. "US‑04 – En tant que visiteur, je veux pouvoir revenir au Dashboard depuis la page de détail, afin de naviguer facilement entre les pages." et "Bouton « Retour » sur la page détail (routerLink="/")" p.5 et p.6 du cahier des charges)

## Architecture

```txt
├── src/
│   ├── components/        # composant dumb (UI pure, aucune logique métier ni accès aux données)
│   │   ├── Chart.tsx
│   │   ├── Header.tsx
│   │   └── Indicator.tsx
│   ├── hooks/             # point d'accès unique aux données (`useData`)
│   │   └── useData.ts
│   ├── models/            # interfaces TypeScript
│   │   └── olympic.ts
│   ├── pages/             # composants "smart" (orchestrent l'appel à `useData` et le rendu)
│   │   ├── country.tsx
│   │   ├── home.tsx
│   │   ├── not-found.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
```

### Schéma des dépendances entre les futurs modules

```mermaid
flowchart TD
    App["App.tsx"] --> Home[home.tsx]
    App --> Detail[country.tsx]
    App --> Error[not-found.tsx]
    Detail --> Error[not-found.tsx]

    Home --> Header[Header.tsx]
    Home --> Indicator[Indicator.tsx]
    Home --> Chart[Chart.tsx]

    Detail --> Header[Header.tsx]
    Detail --> Indicator[Indicator.tsx]
    Detail --> Chart[Chart.tsx]

    Home --> useData
    Detail --> useData
    useData --> Models["models/olympic.ts"]
```

### Priorisation des problèmes

| Priorité    | Problème                                                                                                         | Impact                                                                                                             |
| ----------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Haute**   | Typage : suppression des `any`, ajout des interfaces `Participation`/`Olympic` dans `src/models/`                | Base de tout le reste ; masque actuellement un vrai bug (`name` au lieu de `country`)                              |
| **Haute**   | Centralisation dans `useData.ts` (`olympicsData`, `useEffect`, `calculateTotalMedals`, `calculateTotalAthletes`) | Prérequis explicite du cahier des charges ; condition pour gérer proprement loading/empty/error ensuite            |
| **Haute**   | Découpage de `App.tsx` en pages dédiées (`Home`, `Country`) + `App.tsx` réduit au routing                        | Résout la duplication de composants dans un même fichier ; prépare l'ajout de la page d'erreur et de la navigation |
| **Moyenne** | Gestion explicite des 3 états loading/empty/error + création de la page `not-found`                              | Requis par les critères d'acceptation (ID invalide, mauvaise URL) ; sans ça l'UX reste cassée sur les cas limites  |
| **Moyenne** | Extraction de `Indicator.tsx` (cartes dupliquées)                                                                | Élimine une duplication concrète entre le dashboard et la page détail                                              |
| **Moyenne** | Extraction de `Header.tsx` (composant réutilisable demandé p.6 du cahier des charges)                            | Structure d'en-tête dupliquée entre les deux pages, à mutualiser                                                   |
| **Moyenne** | Extraction de `Chart.tsx` (préparation des données de graphique hors des pages)                                  | Sépare présentation et orchestration ; améliore la lisibilité sans bloquer le reste                                |
| **Basse**   | Harmonisation des classes Tailwind dupliquées (body/h1/h3)                                                       | Cohérence visuelle uniquement, aucun impact fonctionnel                                                            |
| **Basse**   | Ajout du bouton retour sur la page détail (US-04)                                                                | Fonctionnalité mineure manquante, correction rapide                                                                |
| **Basse**   | Suppression des `console.log` résiduels                                                                          | Nettoyage avant livraison, aucun impact fonctionnel                                                                |

## Préparation à l'intégration back-end

- `src/hooks/useData.ts` est l'unique point d'accès aux données de l'application
- les composants `home.tsx` et `country.tsx` consomment le hook `useData` sans savoir d'où viennent les données. Ce qui permettra de ne pas avoir à retoucher à ces pages lorsque l'API sera livrée.
- Il suffira donc de remplacer l'implémentation des données par un appel API via `fetch`
