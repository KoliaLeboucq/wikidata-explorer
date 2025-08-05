import React from 'react';
import { ExternalLink } from 'lucide-react';

// Fonction ultra-sécurisée qui garantit de toujours retourner une string ou un élément React
export const formatProperty = (key, datavalue) => {
  const safeStringify = (obj) => {
    if (obj === null || obj === undefined) return 'Non disponible';
    if (typeof obj === 'string' || typeof obj === 'number' || typeof obj === 'boolean') {
      return String(obj);
    }
    if (typeof obj === 'object') {
      if (obj.amount !== undefined && obj.unit !== undefined) {
        return `${obj.amount} ${obj.unit}`;
      }
      if (obj.amount !== undefined) {
        return String(obj.amount);
      }
      if (obj.text) return String(obj.text);
      if (obj.value) return String(obj.value);
      if (obj.id) return String(obj.id);
      return 'Donnée complexe';
    }
    return String(obj);
  };

  if (!datavalue) return 'Non disponible';
  
  try {
    // Gestion des dates
    if (datavalue.type === 'time' && datavalue.value?.time) {
      try {
        return new Date(datavalue.value.time).toLocaleDateString('fr-FR');
      } catch {
        return safeStringify(datavalue.value.time);
      }
    }
    
    // Gestion des URLs
    if (datavalue.type === 'string' && datavalue.value && typeof datavalue.value === 'string' && datavalue.value.includes('http')) {
      return (
        <a href={datavalue.value} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
          <ExternalLink size={14} />
          Lien externe
        </a>
      );
    }
    
    // Gestion des quantités
    if (datavalue.type === 'quantity' && datavalue.value) {
      return safeStringify(datavalue.value);
    }
    
    // Gestion des coordonnées
    if (datavalue.type === 'globecoordinate' && datavalue.value) {
      const lat = safeStringify(datavalue.value.latitude);
      const lon = safeStringify(datavalue.value.longitude);
      return `${lat}, ${lon}`;
    }
    
    // Gestion des entités Wikidata
    if (datavalue.type === 'wikibase-entityid' && datavalue.value?.id) {
      return safeStringify(datavalue.value.id);
    }
    
    // Tout le reste - conversion forcée en string
    return safeStringify(datavalue.value);
    
  } catch (error) {
    console.error('Erreur dans formatProperty:', error, datavalue);
    return 'Erreur de formatage';
  }
};

// Utilitaire pour extraire les coordonnées GPS des données Wikidata
export const extractCoordinates = (coordString) => {
  if (!coordString) return null;
  
  const coords = coordString.match(/Point\(([^ ]+) ([^ ]+)\)/);
  if (coords && coords.length >= 3) {
    return {
      lat: parseFloat(coords[2]),
      lng: parseFloat(coords[1])
    };
  }
  return null;
};

// Préparer les données pour la carte
export const prepareMapData = (geointData) => {
  const allMapData = [];
  
  // Traiter les installations militaires
  geointData.militaryBases?.forEach(item => {
    const coords = extractCoordinates(item.coord?.value);
    if (coords) {
      allMapData.push({
        name: item.itemLabel?.value || 'Installation militaire',
        lat: coords.lat,
        lng: coords.lng,
        type: 'military',
        category: item.typeLabel?.value || 'Installation militaire'
      });
    }
  });
  
  // Traiter les aéroports
  geointData.airports?.forEach(item => {
    const coords = extractCoordinates(item.coord?.value);
    if (coords) {
      allMapData.push({
        name: item.itemLabel?.value || 'Aéroport',
        lat: coords.lat,
        lng: coords.lng,
        type: 'airport',
        category: item.typeLabel?.value || 'Aéroport',
        icao: item.icao?.value
      });
    }
  });
  
  // Traiter les ports
  geointData.ports?.forEach(item => {
    const coords = extractCoordinates(item.coord?.value);
    if (coords) {
      allMapData.push({
        name: item.itemLabel?.value || 'Port',
        lat: coords.lat,
        lng: coords.lng,
        type: 'port',
        category: item.typeLabel?.value || 'Port'
      });
    }
  });
  
  // Traiter les centrales électriques
  geointData.powerPlants?.forEach(item => {
    const coords = extractCoordinates(item.coord?.value);
    if (coords) {
      allMapData.push({
        name: item.itemLabel?.value || 'Centrale électrique',
        lat: coords.lat,
        lng: coords.lng,
        type: 'power',
        category: item.typeLabel?.value || 'Centrale électrique'
      });
    }
  });
  
  return allMapData;
};