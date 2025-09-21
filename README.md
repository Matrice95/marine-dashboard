# Tableau de Bord Météorologique Maritime

Un tableau de bord professionnel Next.js pour visualiser les données météorologiques marines en temps réel avec des graphiques sophistiqués et des prévisions d'ensemble.

## 🌊 Fonctionnalités Principales

### 1. Section Vents
- **Courbes horaires (pas de 6h)** : Vent moyen et rafales à 10m et 50m
- **Double axe** : Vitesse en nœuds (kt) et m/s
- **Flèches directionnelles** : Direction du vent pour chaque point de données
- **Code couleur** : Intensité basée sur la vitesse du vent

### 2. Section Vagues
- **Hauteur significative (Hs)** : Ligne continue sombre
- **Hauteur maximale (Hmax)** : Ligne pointillée
- **Composante déferlement** : Swell Hs (ligne claire)
- **Houle de vent** : Wind Wave Hs (ligne pointillée claire)
- **Direction des vagues** : Indicateurs sous le graphique
- **Périodes quotidiennes** : Valeurs Tz en secondes

### 3. Section Courants et Marée
- **Vitesse totale** : Ligne rouge continue
- **Composante résiduelle** : Ligne pointillée rouge
- **Composante de marée** : Ligne bleue
- **Direction quotidienne** : Flèches bleues avec code couleur d'intensité

### 4. Section Niveau d'Eau
- **Cycle de marée** : Hauteur au-dessus du LAT (Lowest Astronomical Tide)
- **Détection automatique** : Marées hautes et basses
- **Résumé quotidien** : Horaires et hauteurs des extrêmes
- **Visualisation fluide** : Courbe lissée avec remplissage

### 5. Section Ensemble Forecast
- **Moyenne d'ensemble** : Ligne noire pour vent à 50m
- **Bandes d'incertitude** :
  - 5%-95% : Zone grisée foncée
  - 25%-75% : Zone grisée claire
- **Diagrammes circulaires** : Direction probable du vent sur 7 jours
- **Secteurs de probabilité** : Visualisation des incertitudes directionnelles

## 🚀 Technologies Utilisées

- **Frontend** : Next.js 14 avec TypeScript
- **Styling** : Tailwind CSS
- **Graphiques** : Chart.js et React-Chart.js-2
- **Icons** : Lucide React
- **État** : React Hooks (useState, useEffect)
- **Types** : TypeScript strict

## 📦 Installation et Démarrage

### Prérequis
- Node.js 18+ 
- npm ou yarn

### Installation
```bash
# Cloner le projet
git clone [repository-url]
cd marine-dashboard

# Installer les dépendances
npm install

# Démarrer en mode développement
npm run dev
```

### Scripts Disponibles
```bash
npm run dev          # Serveur de développement avec Turbopack
npm run build        # Build de production
npm run start        # Serveur de production
npm run lint         # Vérification ESLint
```

## 🏗️ Structure du Projet

```
src/
├── app/                 # App Router Next.js
│   ├── layout.tsx      # Layout principal
│   └── page.tsx        # Page d'accueil (Dashboard)
├── components/         # Composants React
│   ├── charts/        # Composants graphiques
│   │   ├── WindChart.tsx
│   │   ├── WaveChart.tsx
│   │   ├── CurrentChart.tsx
│   │   ├── WaterLevelChart.tsx
│   │   └── EnsembleForecastChart.tsx
│   └── MarineDashboard.tsx  # Composant principal
├── types/             # Définitions TypeScript
│   └── weather.ts     # Types pour données météo
└── utils/             # Fonctions utilitaires
    └── weather.ts     # Conversion d'unités et données de test
```
