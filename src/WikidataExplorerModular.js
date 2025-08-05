import React, { useState, useEffect } from 'react';
import { Globe, Network, Loader2 } from 'lucide-react';

// Import des composants modulaires
import TabNavigation from './components/ui/TabNavigation';
import SearchTab from './components/search/SearchTab';
import GeointDashboard from './components/geoint/GeointDashboard';

// Import des hooks
import { useWikidata } from './hooks/useWikidata';
import { useStatistics } from './hooks/useStatistics';

// Import des utilitaires
import { formatProperty } from './utils/formatters';

const WikidataExplorerModular = () => {
  const [activeTab, setActiveTab] = useState('search');
  
  // Hooks personnalisés
  const {
    loading: wikidataLoading,
    results,
    selectedEntity,
    entityDetails,
    relatedEntities,
    searchEntities,
    selectEntity
  } = useWikidata();

  const {
    loading: statsLoading,
    statistics,
    getStatistics
  } = useStatistics();

  // Charger les statistiques quand l'onglet stats est sélectionné
  useEffect(() => {
    if (activeTab === 'stats') {
      getStatistics();
    }
  }, [activeTab, getStatistics]);

  // Passer à l'onglet détails lors de la sélection d'une entité
  const handleSelectEntity = (entity) => {
    selectEntity(entity);
    setActiveTab('details');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <Globe className="text-blue-600" />
            Explorateur Wikidata GEOINT
          </h1>
          <p className="text-gray-600">Intelligence géospatiale avec données Wikidata (Version Modulaire)</p>
        </div>

        {/* Navigation */}
        <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Search Tab */}
        {activeTab === 'search' && (
          <SearchTab
            results={results}
            loading={wikidataLoading}
            onSearch={searchEntities}
            onSelectEntity={handleSelectEntity}
          />
        )}

        {/* Details Tab */}
        {activeTab === 'details' && (
          <div className="max-w-6xl mx-auto">
            {selectedEntity && entityDetails ? (
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Main Entity Details */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Globe size={24} />
                    {entityDetails.labels?.fr?.value || entityDetails.labels?.en?.value || selectedEntity.label}
                  </h2>
                  
                  <p className="text-gray-600 mb-6">
                    {entityDetails.descriptions?.fr?.value || entityDetails.descriptions?.en?.value || selectedEntity.description}
                  </p>

                  {/* Properties */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-700">Propriétés principales</h3>
                    {entityDetails.claims && Object.entries(entityDetails.claims).slice(0, 8).map(([prop, claims]) => {
                      const claim = claims[0];
                      let displayValue = 'Non disponible';
                      
                      if (claim?.mainsnak?.datavalue) {
                        try {
                          displayValue = formatProperty(prop, claim.mainsnak.datavalue);
                        } catch (error) {
                          console.error('Erreur formatage:', error);
                          displayValue = 'Erreur d\'affichage';
                        }
                      }
                      
                      return (
                        <div key={prop} className="border-l-4 border-blue-200 pl-4">
                          <div className="text-sm font-medium text-gray-600">{prop}</div>
                          <div className="text-gray-800">
                            {displayValue}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Related Entities */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Network size={20} />
                    Entités liées
                  </h3>
                  
                  {wikidataLoading ? (
                    <div className="flex justify-center p-8">
                      <Loader2 size={32} className="animate-spin text-blue-600" />
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {relatedEntities.slice(0, 15).map((entity, index) => {
                        const itemName = entity.itemLabel?.value || entity.item?.value || 'Sans nom';
                        const relationName = entity.relationLabel?.value || entity.relation?.value || 'Relation inconnue';
                        
                        return (
                          <div key={`${entity.item?.value || 'unknown'}-${index}`} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className="font-medium text-gray-800">
                              {String(itemName)}
                            </div>
                            <div className="text-sm text-gray-600">
                              via: {String(relationName)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Network size={64} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Sélectionnez une entité depuis l'onglet Recherche pour voir les détails</p>
              </div>
            )}
          </div>
        )}

        {/* GEOINT Dashboard Tab */}
        {activeTab === 'geoint' && <GeointDashboard />}

        {/* Statistics Tab */}
        {activeTab === 'stats' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">Statistiques Wikidata</h2>
            
            {statsLoading ? (
              <div className="flex justify-center p-12">
                <Loader2 size={48} className="animate-spin text-blue-600" />
              </div>
            ) : statistics ? (
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                  <Globe size={48} className="mx-auto text-blue-600 mb-4" />
                  <div className="text-3xl font-bold text-gray-800 mb-2">
                    {statistics.totalPersons?.value ? 
                      parseInt(statistics.totalPersons.value).toLocaleString('fr-FR') : 
                      'N/A'
                    }
                  </div>
                  <div className="text-gray-600">Personnes</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                  <Globe size={48} className="mx-auto text-green-600 mb-4" />
                  <div className="text-3xl font-bold text-gray-800 mb-2">
                    {statistics.totalPlaces?.value ? 
                      parseInt(statistics.totalPlaces.value).toLocaleString('fr-FR') : 
                      'N/A'
                    }
                  </div>
                  <div className="text-gray-600">Lieux</div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                  <Globe size={48} className="mx-auto text-purple-600 mb-4" />
                  <div className="text-3xl font-bold text-gray-800 mb-2">
                    {statistics.totalOrganizations?.value ? 
                      parseInt(statistics.totalOrganizations.value).toLocaleString('fr-FR') : 
                      'N/A'
                    }
                  </div>
                  <div className="text-gray-600">Organisations</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">Impossible de charger les statistiques</p>
              </div>
            )}

            <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">À propos de Wikidata</h3>
              <p className="text-gray-600 leading-relaxed">
                Wikidata est une base de connaissances collaborative et libre qui peut être lue et modifiée
                par les humains et les machines. Elle fournit des données structurées pour soutenir Wikipédia,
                Wikimedia Commons et d'autres projets Wikimedia, ainsi que pour quiconque dans le monde.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WikidataExplorerModular;