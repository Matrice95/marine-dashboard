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

## [0.2.0] - 2025-09-22

### 🌊 SUPPRESSION COMPLÈTE DES DONNÉES SIMULÉES
- **Élimination totale** : Suppression de toutes les données simulées, Math.random() et valeurs fictives
- **API Unique** : Migration complète vers Open-Meteo Marine API pour 100% des données
- **Données Réelles** : Toutes les variables utilisent maintenant les vraies données météorologiques
- **Composants Nettoyés** : 
  - RealTimeWeatherCard : vraies données temp/humidité/pression/visibilité
  - OffshoreMap : popup avec données réelles de l'API
  - useSettings : calculs d'alertes basés sur vraies données
  - GlobalHeader : notifications vides au lieu de simulées
- **Utilitaires** : Suppression de WeatherUtils.generateMock*Data()
- **Documentation** : Mise à jour des labels pour refléter l'utilisation de données réelles

### 🔧 Améliorations Techniques
- **Performance** : Une seule source API au lieu de multiples
- **Cohérence** : Données synchronisées avec mêmes timestamps
- **Fiabilité** : Données officielles Open-Meteo Marine
- **Types** : Extension des interfaces pour nouvelles propriétés

---

## [0.1.0] - 2025-09-21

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