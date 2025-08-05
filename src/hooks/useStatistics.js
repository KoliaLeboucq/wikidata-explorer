import { useState } from 'react';
import { SparqlService } from '../services/sparqlService';

export const useStatistics = () => {
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState(null);

  const getStatistics = async () => {
    setLoading(true);
    try {
      const stats = await SparqlService.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
    }
    setLoading(false);
  };

  return {
    loading,
    statistics,
    getStatistics
  };
};