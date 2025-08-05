import React from 'react';
import { Settings, Shield, Plane, Anchor, Zap } from 'lucide-react';

const GeointConfig = ({ 
  limits, 
  onLimitsChange, 
  enabledTypes, 
  onTypesChange 
}) => {
  const installationTypes = [
    { 
      id: 'military', 
      label: 'Installations Militaires', 
      icon: Shield, 
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    },
    { 
      id: 'airport', 
      label: 'Aéroports', 
      icon: Plane, 
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    { 
      id: 'port', 
      label: 'Ports', 
      icon: Anchor, 
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200'
    },
    { 
      id: 'power', 
      label: 'Centrales Électriques', 
      icon: Zap, 
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    }
  ];

  const handleLimitChange = (type, value) => {
    onLimitsChange({
      ...limits,
      [type]: parseInt(value) || 0
    });
  };

  const handleTypeToggle = (type) => {
    onTypesChange({
      ...enabledTypes,
      [type]: !enabledTypes[type]
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
      <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Settings className="text-blue-600" />
        Configuration GEOINT
      </h3>

      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* Configuration des limites */}
        <div>
          <h4 className="text-lg font-semibold text-gray-700 mb-4">
            📊 Nombre de résultats par type
          </h4>
          <div className="space-y-4">
            {installationTypes.map(({ id, label, icon: Icon, color }) => (
              <div key={id} className="flex items-center gap-3">
                <Icon size={20} className={color} />
                <label className="flex-1 text-gray-700 font-medium">
                  {label}
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={limits[id] || 0}
                  onChange={(e) => handleLimitChange(id, e.target.value)}
                  className="w-20 p-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            ))}
          </div>
          
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              💡 <strong>Conseil :</strong> Des limites élevées (>100) peuvent ralentir les requêtes.
              Commencez avec 50-100 pour un bon équilibre performance/données.
            </p>
          </div>
        </div>

        {/* Filtres par type */}
        <div>
          <h4 className="text-lg font-semibold text-gray-700 mb-4">
            🎯 Types d'installations à afficher
          </h4>
          <div className="space-y-3">
            {installationTypes.map(({ id, label, icon: Icon, color, bgColor, borderColor }) => (
              <div key={id} className={`p-4 rounded-lg border-2 transition-all ${
                enabledTypes[id] 
                  ? `${bgColor} ${borderColor}` 
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enabledTypes[id] || false}
                    onChange={() => handleTypeToggle(id)}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <Icon size={20} className={enabledTypes[id] ? color : 'text-gray-400'} />
                  <span className={`font-medium ${
                    enabledTypes[id] ? 'text-gray-800' : 'text-gray-500'
                  }`}>
                    {label}
                  </span>
                  <span className={`ml-auto text-sm px-2 py-1 rounded ${
                    enabledTypes[id] 
                      ? 'text-green-700 bg-green-100' 
                      : 'text-gray-500 bg-gray-100'
                  }`}>
                    {enabledTypes[id] ? 'Activé' : 'Désactivé'}
                  </span>
                </label>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-700">
              🔍 <strong>Filtrage intelligent :</strong> Décochez les types non souhaités pour 
              des requêtes plus rapides et des cartes moins encombrées.
            </p>
          </div>
        </div>
      </div>

      {/* Résumé de la configuration */}
      <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
        <h5 className="font-semibold text-green-800 mb-2">📋 Configuration actuelle :</h5>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {installationTypes.map(({ id, label }) => (
            <div key={id} className={`text-center ${enabledTypes[id] ? 'text-green-700' : 'text-gray-500'}`}>
              <div className="font-bold">
                {enabledTypes[id] ? (limits[id] || 0) : '0'}
              </div>
              <div className="truncate">{label}</div>
            </div>
          ))}
        </div>
        <div className="mt-2 text-center text-green-700 font-semibold">
          Total estimé : {Object.entries(enabledTypes)
            .filter(([_, enabled]) => enabled)
            .reduce((sum, [type, _]) => sum + (limits[type] || 0), 0)} installations
        </div>
      </div>
    </div>
  );
};

export default GeointConfig;