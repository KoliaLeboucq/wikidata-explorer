# 🌍 Explorateur Wikidata GEOINT

Une application React moderne pour l'exploration de données géospatiales et l'intelligence géographique (GEOINT) utilisant les données ouvertes de Wikidata.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/react-19.1.1-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Fonctionnalités

### 🔍 **Recherche Intelligente**
- Recherche d'entités Wikidata en temps réel
- Exploration des relations entre entités
- Formatage intelligent des propriétés

### 🗺️ **Cartographie Interactive**
- **Carte Leaflet** avec marqueurs personnalisés par type d'installation
- **Navigation fluide** : zoom, déplacement, popups informatifs
- **Intégration externe** : liens vers OpenStreetMap et Google Maps
- **Légende interactive** avec statistiques en temps réel

### 🎯 **Dashboard GEOINT**
- **Analyse par pays** : sélection de 200+ pays
- **4 types d'installations** :
  - 🛡️ **Installations militaires** (bases, casernes, arsenaux)
  - ✈️ **Aéroports** (civils et militaires)
  - ⚓ **Ports** (commerciaux et navals)
  - ⚡ **Centrales électriques** (nucléaires, conventionnelles)

### ⚙️ **Configuration Avancée**
- **Limites configurables** : 0-500 résultats par type
- **Filtres intelligents** : activation/désactivation par type
- **Mise à jour en temps réel** des requêtes
- **Optimisation performance** : requêtes conditionnelles

### 📊 **Statistiques Wikidata**
- Compteurs globaux : personnes, lieux, organisations
- Données démographiques par pays
- Résumés stratégiques GEOINT

## 🏗️ Architecture

### **Structure Modulaire**
```
src/
├── components/              # Composants réutilisables
│   ├── ui/                 # Éléments d'interface
│   │   └── TabNavigation.js
│   ├── search/             # Fonctionnalités de recherche
│   │   └── SearchTab.js
│   └── geoint/             # Dashboard GEOINT
│       ├── GeointDashboard.js
│       ├── GeointConfig.js
│       └── InteractiveMap.js
├── services/               # Services API
│   ├── wikidataAPI.js      # API Wikidata
│   └── sparqlService.js    # Requêtes SPARQL
├── hooks/                  # Hooks personnalisés
│   ├── useWikidata.js
│   ├── useGeoint.js
│   └── useStatistics.js
├── utils/                  # Utilitaires
│   └── formatters.js
└── WikidataExplorerModular.js  # Composant principal
```

### **Technologies Utilisées**
- **React 19.1.1** avec Hooks
- **React-Leaflet 5.0.0** pour cartographie
- **Tailwind CSS** pour styling
- **Lucide React** pour icônes
- **APIs Wikidata** et **SPARQL**

## 🚀 Installation

### Prérequis
- Node.js >= 16
- npm ou yarn

### Étapes
```bash
# Cloner le repository
git clone <votre-repo>
cd wikidata-explorer

# Installer les dépendances
npm install

# Lancer l'application
npm start -- --host 0.0.0.0

# L'application sera disponible sur http://localhost:3000
```

## 🎮 Utilisation

### 1. **Recherche d'Entités**
- Tapez votre recherche dans la barre principale
- Cliquez sur une entité pour voir ses détails et relations

### 2. **Analyse GEOINT**
- Sélectionnez l'onglet **GEOINT**
- Choisissez un pays dans la liste déroulante
- Configurez les types d'installations et limites
- Explorez la carte interactive et les données

### 3. **Configuration**
- **Limites** : Ajustez le nombre de résultats (0-500)
- **Types** : Activez/désactivez les catégories d'installations
- **Performance** : Des limites élevées peuvent ralentir les requêtes

## 🔧 Configuration Avancée

### Variables d'Environnement
Aucune configuration requise - utilise les APIs publiques Wikidata.

### Personnalisation des Requêtes
Modifiez `src/services/sparqlService.js` pour ajuster les requêtes SPARQL selon vos besoins.

## 📈 Performance

- **Requêtes parallèles** pour optimisation
- **Cache intelligent** des pays
- **Requêtes conditionnelles** selon la configuration
- **Optimisation Leaflet** pour grandes quantités de marqueurs

## 🛡️ Sécurité

- **Sources ouvertes** uniquement (Wikidata)
- **Pas de données sensibles** stockées
- **Formatage sécurisé** des données
- **Validation d'entrée** sur toutes les requêtes

## 🤝 Contribution

Les contributions sont les bienvenues ! 

### Roadmap
- [ ] Intégration LLM pour requêtes en langage naturel
- [ ] Export des données (CSV, JSON, KML)
- [ ] Couches cartographiques additionnelles
- [ ] Mode hors-ligne
- [ ] API REST personnalisée

## 📄 License

MIT License - voir le fichier LICENSE pour plus de détails.

## 🙏 Remerciements

- **Wikidata** pour les données ouvertes
- **OpenStreetMap** pour la cartographie
- **React-Leaflet** pour l'intégration cartographique
- **Tailwind CSS** pour le design

---

**⚠️ Note importante** : Cette application utilise des sources ouvertes à des fins d'information générale. Pour une analyse GEOINT complète, des sources classifiées et des données de renseignement spécialisées sont nécessaires.
