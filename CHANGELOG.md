# Changelog - Marine Dashboard

Toutes les modifications notables de ce projet seront documentées dans ce fichier.

## [v2.0.0] - 2025-01-22

### 🌊 Refactorisation majeure : Dashboard marin avec API réelles

#### ✨ Nouvelles fonctionnalités
- **API Multi-sources** : Integration Open-Meteo Marine + Météo-France + NOAA simulation
- **Données réelles niveau de mer** : Utilisation du paramètre `sea_level_height_msl`
- **Calculs ensemble forecast** : Moyennes pondérées (70% 10m, 30% 50m) avec incertitudes statistiques
- **Directions harmonisées** : Calculs angulaires corrects avec secteurs de probabilité
- **Pages debug** : `/debug` et `/verify` pour vérification des sources de données

#### 🔧 Corrections techniques
- **Synchronisation temporelle** : Harmonie entre en-tête et conditions météo
- **Coordonnées correctes** : CNR International Côte d'Ivoire (5.0333°N, 4.4500°O)
- **Gestion d'erreurs** : Optional chaining operators pour éviter les crashes
- **Calculs statistiques** : Incertitudes centrées et directions probables cohérentes

#### 📊 Sources de données (100% réelles)
- **Vent** : Météo-France API (`wind_speed_10m`, `wind_speed_50m`, directions)
- **Vagues** : Open-Meteo Marine API (`wave_height`, `wind_wave_*`, `swell_wave_*`)
- **Niveau de mer** : Open-Meteo Marine `sea_level_height_msl` (vraies données)
- **Courants** : Open-Meteo Marine `ocean_current_velocity` et `ocean_current_direction`
- **Conditions météo** : Météo-France API (température, humidité, pression, visibilité)

#### 🎯 Améliorations UX
- **Interface ensemble forecast** : Diagrammes circulaires avec directions probables
- **Indicateurs de criticité** : Harmonisation visuelle des alertes
- **Traductions** : Mise à jour FR/EN avec nouveaux termes
- **Carte offshore** : Nom et coordonnées corrects de la plateforme

#### 🏗️ Architecture
- **Hook useWeatherData** : Gestion état réactif avec auto-refresh et retry
- **Service openMeteoApi** : Agrégation multi-sources avec transformation de données
- **Types TypeScript** : `ApiError`, `WeatherDataState` et interfaces complètes
- **Gestion robuste** : Retry automatique et gestion de la connectivité

## [v1.0.0] - 2025-01-22

### 🚀 Version initiale
- Dashboard maritime complet avec simulation de données
- Graphiques interactifs (vent, vagues, courants, niveau d'eau)
- Interface multilingue (FR/EN)
- Système d'alertes et de notifications
- Carte interactive avec position offshore
- Génération de rapports PDF
- Interface responsive et moderne

---

## Légende
- 🌊 Fonctionnalités marines
- ✨ Nouvelles fonctionnalités
- 🔧 Corrections de bugs
- 📊 Données et API
- 🎯 Améliorations UX
- 🏗️ Architecture technique
- 🚀 Versions majeures