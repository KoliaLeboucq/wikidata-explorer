import React, { useEffect, useState, useCallback } from 'react';
import { Target, Users, Shield, Plane, Anchor, Zap, Loader2, MapPin } from 'lucide-react';
import InteractiveMap from './InteractiveMap';
import GeointConfig from './GeointConfig';
import GeointChat from './GeointChat';
import { useGeoint } from '../../hooks/useGeoint';

const GeointDashboard = () => {
  const {
    geointLoading,
    countries,
    selectedCountry,
    countryData,
    mapData,
    getCountries,
    handleCountrySelect,
    refreshCountryData
  } = useGeoint();

  // États pour la configuration
  const [limits, setLimits] = useState({
    military: 100,
    airport: 50,
    port: 50,
    power: 50
  });

  const [enabledTypes, setEnabledTypes] = useState({
    military: true,
    airport: true,
    port: true,
    power: true
  });

  useEffect(() => {
    getCountries();
  }, [getCountries]);

  // Fonction pour rafraichir avec debounce
  const handleConfigChange = useCallback(() => {
    if (selectedCountry) {
      refreshCountryData({ limits, enabledTypes });
    }
  }, [selectedCountry, limits, enabledTypes, refreshCountryData]);

  // Fonction pour exécuter une requête personnalisée depuis le chat
  const handleExecuteCustomQuery = useCallback((sparqlQuery) => {
    console.log('Exécution requête personnalisée:', sparqlQuery);
    // TODO: Implémenter l'exécution de requêtes SPARQL personnalisées
    // Cette fonction pourrait utiliser SparqlService.executeQuery directement
  }, []);

  // Rafraîchir les données quand la configuration change
  useEffect(() => {
    handleConfigChange();
  }, [handleConfigChange]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-3">
          <Target className="text-red-600" />
          Dashboard GEOINT par Pays
        </h2>
        <p className="text-gray-600">Analyse géospatiale des infrastructures critiques et capacités stratégiques</p>
      </div>

      {/* Sélecteur de pays */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <label className="block text-lg font-semibold text-gray-700 mb-4">
          Sélectionner un pays pour l'analyse GEOINT :
        </label>
        
        {countries.length === 0 ? (
          <div className="text-gray-500 p-3 border rounded-lg">
            Chargement de la liste des pays...
          </div>
        ) : (
          <select
            value={selectedCountry}
            onChange={(e) => handleCountrySelect(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">-- Choisir un pays ({countries.length} disponibles) --</option>
            {countries.map((country, idx) => (
              <option key={`${country.country.value}-${idx}`} value={country.country.value.split('/').pop()}>
                {country.countryLabel.value} {country.iso?.value ? `(${country.iso.value})` : ''}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Configuration GEOINT */}
      <GeointConfig
        limits={limits}
        onLimitsChange={setLimits}
        enabledTypes={enabledTypes}
        onTypesChange={setEnabledTypes}
      />

      {/* Assistant IA GEOINT */}
      <GeointChat
        selectedCountry={selectedCountry}
        countryData={countryData}
        enabledTypes={enabledTypes}
        limits={limits}
        onExecuteQuery={handleExecuteCustomQuery}
      />

      {selectedCountry && (
        <div>
          {geointLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 size={48} className="animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* Données démographiques */}
              {countryData.demographics && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Users className="text-blue-600" />
                    Données Démographiques & Géographiques
                  </h3>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-800">
                        {parseInt(countryData.demographics.population?.value || 0).toLocaleString('fr-FR')}
                      </div>
                      <div className="text-blue-600">Population</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-800">
                        {parseInt(countryData.demographics.area?.value || 0).toLocaleString('fr-FR')} km²
                      </div>
                      <div className="text-green-600">Superficie</div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="text-xl font-bold text-purple-800">
                        {countryData.demographics.capitalLabel?.value || 'N/A'}
                      </div>
                      <div className="text-purple-600">Capitale</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Grille des infrastructures critiques */}
              <div className="grid lg:grid-cols-2 gap-8">
                
                {/* Installations militaires */}
                {enabledTypes.military && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Shield className="text-red-600" />
                    Installations Militaires ({countryData.militaryBases.length})
                  </h3>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {countryData.militaryBases.length > 0 ? (
                      countryData.militaryBases.map((base, idx) => (
                        <div key={idx} className="p-3 bg-red-50 rounded-lg border-l-4 border-red-400">
                          <div className="font-medium text-gray-800">
                            {base.itemLabel?.value || 'Installation militaire'}
                          </div>
                          {base.typeLabel && (
                            <div className="text-sm text-red-600">
                              Type: {base.typeLabel.value}
                            </div>
                          )}
                          {base.coord && (
                            <div className="text-sm text-gray-600">
                              📍 Géolocalisée
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500 text-center py-4">
                        Recherche en cours... Les données militaires peuvent être limitées dans les sources ouvertes.
                      </div>
                    )}
                  </div>
                </div>
                )}

                {/* Aéroports */}
                {enabledTypes.airport && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Plane className="text-blue-600" />
                    Aéroports ({countryData.airports.length})
                  </h3>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {countryData.airports.map((airport, idx) => (
                      <div key={idx} className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                        <div className="font-medium text-gray-800">
                          {airport.itemLabel?.value || 'Aéroport'}
                        </div>
                        {airport.typeLabel && (
                          <div className="text-sm text-blue-600">
                            Type: {airport.typeLabel.value}
                          </div>
                        )}
                        {airport.icao && (
                          <div className="text-sm text-blue-600">
                            Code ICAO: {airport.icao.value}
                          </div>
                        )}
                        {airport.coord && (
                          <div className="text-sm text-gray-600">
                            📍 Géolocalisé
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                )}

                {/* Ports */}
                {enabledTypes.port && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Anchor className="text-teal-600" />
                    Ports & Infrastructure Maritime ({countryData.ports.length})
                  </h3>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {countryData.ports.map((port, idx) => (
                      <div key={idx} className="p-3 bg-teal-50 rounded-lg border-l-4 border-teal-400">
                        <div className="font-medium text-gray-800">
                          {port.itemLabel?.value || 'Port'}
                        </div>
                        {port.typeLabel && (
                          <div className="text-sm text-teal-600">
                            Type: {port.typeLabel.value}
                          </div>
                        )}
                        {port.coord && (
                          <div className="text-sm text-gray-600">
                            📍 Géolocalisé
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                )}

                {/* Centrales électriques */}
                {enabledTypes.power && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Zap className="text-yellow-600" />
                    Centrales Électriques ({countryData.powerPlants.length})
                  </h3>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {countryData.powerPlants.map((plant, idx) => (
                      <div key={idx} className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                        <div className="font-medium text-gray-800">
                          {plant.itemLabel?.value || 'Centrale électrique'}
                        </div>
                        {plant.typeLabel && (
                          <div className="text-sm text-yellow-600">
                            Type: {plant.typeLabel.value}
                          </div>
                        )}
                        {plant.coord && (
                          <div className="text-sm text-gray-600">
                            📍 Géolocalisée
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                )}
              </div>

              {/* Carte Interactive Leaflet */}
              {mapData.length > 0 && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <MapPin className="text-green-600" />
                    Carte Interactive GEOINT ({mapData.length} points géolocalisés)
                  </h3>
                  
                  {/* Légende */}
                  <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                      <span className="text-sm font-medium">Sites Militaires ({mapData.filter(p => p.type === 'military').length})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-medium">Aéroports ({mapData.filter(p => p.type === 'airport').length})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-teal-500 rounded-full"></div>
                      <span className="text-sm font-medium">Ports ({mapData.filter(p => p.type === 'port').length})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm font-medium">Énergie ({mapData.filter(p => p.type === 'power').length})</span>
                    </div>
                  </div>

                  {/* Carte Leaflet */}
                  <InteractiveMap mapData={mapData} />
                  
                  {/* Guide d'utilisation */}
                  <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4 border border-blue-200 mt-6">
                    <h5 className="font-semibold text-blue-800 mb-3">💡 Guide d'utilisation :</h5>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="font-medium text-blue-700 mb-2">🗺️ Carte interactive :</div>
                        <ul className="text-blue-600 space-y-1">
                          <li>• Cliquez et faites glisser pour naviguer</li>
                          <li>• Utilisez la molette pour zoomer</li>
                          <li>• Cliquez sur les marqueurs pour plus d'infos</li>
                        </ul>
                      </div>
                      <div>
                        <div className="font-medium text-blue-700 mb-2">📋 Fonctionnalités :</div>
                        <ul className="text-blue-600 space-y-1">
                          <li>• Coordonnées GPS précises</li>
                          <li>• Liens vers cartes externes</li>
                          <li>• Informations détaillées par site</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {mapData.length === 0 && selectedCountry && !geointLoading && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                  <MapPin className="mx-auto text-yellow-600 mb-4" size={48} />
                  <h4 className="font-semibold text-yellow-800 mb-3">Pas de coordonnées GPS trouvées</h4>
                  <p className="text-yellow-700 mb-4">
                    Les installations détectées n'ont pas de coordonnées géographiques dans Wikidata.
                  </p>
                  
                  {/* Affichage des installations sans coordonnées */}
                  <div className="text-left space-y-2 max-w-md mx-auto">
                    {countryData.militaryBases.length > 0 && (
                      <div className="bg-red-100 p-3 rounded border-l-4 border-red-400">
                        <div className="font-medium text-red-800">🛡️ {countryData.militaryBases.length} Sites militaires détectés</div>
                      </div>
                    )}
                    {countryData.airports.length > 0 && (
                      <div className="bg-blue-100 p-3 rounded border-l-4 border-blue-400">
                        <div className="font-medium text-blue-800">✈️ {countryData.airports.length} Aéroports détectés</div>
                      </div>
                    )}
                    {countryData.ports.length > 0 && (
                      <div className="bg-teal-100 p-3 rounded border-l-4 border-teal-400">
                        <div className="font-medium text-teal-800">⚓ {countryData.ports.length} Ports détectés</div>
                      </div>
                    )}
                    {countryData.powerPlants.length > 0 && (
                      <div className="bg-yellow-100 p-3 rounded border-l-4 border-yellow-400">
                        <div className="font-medium text-yellow-800">⚡ {countryData.powerPlants.length} Centrales détectées</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Résumé stratégique */}
              <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl shadow-lg p-8 text-white">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Target className="text-red-400" />
                  Résumé Stratégique GEOINT
                </h3>
                <div className="grid md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-red-400">
                      {countryData.militaryBases.length}
                    </div>
                    <div className="text-gray-300">Sites Militaires</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-400">
                      {countryData.airports.length}
                    </div>
                    <div className="text-gray-300">Aéroports</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-teal-400">
                      {countryData.ports.length}
                    </div>
                    <div className="text-gray-300">Ports</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-yellow-400">
                      {countryData.powerPlants.length}
                    </div>
                    <div className="text-gray-300">Centrales</div>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-gray-700 rounded-lg">
                  <h4 className="font-semibold text-yellow-400 mb-2">⚠️ Note Classification</h4>
                  <p className="text-gray-300 text-sm">
                    Les données présentées proviennent de sources ouvertes (Wikidata) et sont à usage d'information générale. 
                    Pour une analyse GEOINT complète, des sources classifiées et des données de renseignement spécialisées sont nécessaires.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GeointDashboard;