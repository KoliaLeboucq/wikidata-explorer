import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Configuration des icônes personnalisées
const createCustomIcon = (type) => {
  const colors = {
    military: '#dc2626', // rouge
    airport: '#2563eb',  // bleu
    port: '#0891b2',     // teal
    power: '#ca8a04'     // jaune
  };
  
  const icons = {
    military: '🛡️',
    airport: '✈️',
    port: '⚓',
    power: '⚡'
  };

  return L.divIcon({
    html: `
      <div style="
        background-color: ${colors[type]};
        color: white;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        border: 3px solid white;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      ">
        ${icons[type]}
      </div>
    `,
    className: 'custom-map-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

// Corriger le problème des marqueurs par défaut de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const InteractiveMap = ({ mapData, className = '' }) => {
  // Calculer le centre de la carte
  const getMapCenter = () => {
    if (mapData.length === 0) return [46.2276, 2.2137]; // Centre de la France par défaut
    
    const lats = mapData.map(point => point.lat);
    const lngs = mapData.map(point => point.lng);
    
    return [
      (Math.min(...lats) + Math.max(...lats)) / 2,
      (Math.min(...lngs) + Math.max(...lngs)) / 2
    ];
  };

  // Calculer le niveau de zoom approprié
  const getZoomLevel = () => {
    if (mapData.length === 0) return 6;
    
    const lats = mapData.map(point => point.lat);
    const lngs = mapData.map(point => point.lng);
    
    const latRange = Math.max(...lats) - Math.min(...lats);
    const lngRange = Math.max(...lngs) - Math.min(...lngs);
    const maxRange = Math.max(latRange, lngRange);
    
    if (maxRange > 20) return 4;
    if (maxRange > 10) return 5;
    if (maxRange > 5) return 6;
    if (maxRange > 2) return 7;
    if (maxRange > 1) return 8;
    return 9;
  };

  const center = getMapCenter();
  const zoom = getZoomLevel();

  return (
    <div className={`w-full h-96 rounded-lg overflow-hidden border-2 border-gray-200 ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {mapData.map((point, index) => (
          <Marker
            key={`${point.name}-${index}`}
            position={[point.lat, point.lng]}
            icon={createCustomIcon(point.type)}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-gray-800 mb-2">{point.name}</h3>
                <p className="text-sm text-gray-600 mb-1">
                  <strong>Type:</strong> {point.category}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>GPS:</strong> {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                </p>
                {point.icao && (
                  <p className="text-sm text-blue-600 mb-2">
                    <strong>Code ICAO:</strong> {point.icao}
                  </p>
                )}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => window.open(`https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lng}&zoom=15`, '_blank')}
                    className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                  >
                    🗺️ OSM
                  </button>
                  <button
                    onClick={() => window.open(`https://www.google.com/maps/@${point.lat},${point.lng},15z`, '_blank')}
                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                  >
                    🌍 Google
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default InteractiveMap;