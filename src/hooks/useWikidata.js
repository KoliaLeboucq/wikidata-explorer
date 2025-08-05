import { useState } from 'react';
import { WikidataAPI } from '../services/wikidataAPI';
import { SparqlService } from '../services/sparqlService';

export const useWikidata = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [entityDetails, setEntityDetails] = useState(null);
  const [relatedEntities, setRelatedEntities] = useState([]);

  const searchEntities = async (searchTerm) => {
    setLoading(true);
    try {
      const searchResults = await WikidataAPI.searchEntities(searchTerm);
      setResults(searchResults);
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      setResults([]);
    }
    setLoading(false);
  };

  const getEntityDetails = async (entityId) => {
    setLoading(true);
    try {
      const details = await WikidataAPI.getEntityDetails(entityId);
      setEntityDetails(details);
      
      // Récupération des entités liées
      const related = await SparqlService.getRelatedEntities(entityId);
      setRelatedEntities(related);
      
    } catch (error) {
      console.error('Erreur lors de la récupération des détails:', error);
    }
    setLoading(false);
  };

  const selectEntity = (entity) => {
    setSelectedEntity(entity);
    getEntityDetails(entity.id);
  };

  return {
    loading,
    results,
    selectedEntity,
    entityDetails,
    relatedEntities,
    searchEntities,
    getEntityDetails,
    selectEntity
  };
};