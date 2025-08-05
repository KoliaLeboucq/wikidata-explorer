import { useState, useEffect, useCallback } from 'react';
import { SparqlService } from '../services/sparqlService';
import { prepareMapData } from '../utils/formatters';

export const useGeoint = () => {
  const [geointLoading, setGeointLoading] = useState(false);
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [countryData, setCountryData] = useState({
    militaryBases: [],
    airports: [],
    ports: [],
    powerPlants: [],
    demographics: null,
    resources: []
  });
  const [mapData, setMapData] = useState([]);

  // Récupération des pays disponibles
  const getCountries = useCallback(async () => {
    try {
      const countryList = await SparqlService.getCountries();
      console.log('Pays récupérés:', countryList.length);
      setCountries(countryList);
    } catch (error) {
      console.error('Erreur lors de la récupération des pays:', error);
    }
  }, []);

  // Récupération des données GEOINT pour un pays
  const getCountryGeointData = useCallback(async (countryId, options = {}) => {
    if (!countryId) return;
    
    setGeointLoading(true);
    
    try {
      const geointData = await SparqlService.getCountryGeointData(countryId, options);
      
      console.log('Données militaires trouvées:', geointData.militaryBases.length);
      console.log('Données aéroports trouvées:', geointData.airports.length);

      setCountryData(geointData);

      // Préparer les données pour la carte
      const preparedMapData = prepareMapData(geointData);
      setMapData(preparedMapData);
      
      console.log('Points cartographiques préparés:', preparedMapData.length);
      console.log('Exemples de points:', preparedMapData.slice(0, 3));
      
    } catch (error) {
      console.error('Erreur lors de la récupération des données GEOINT:', error);
    }
    
    setGeointLoading(false);
  }, []);

  // Effet pour charger les données du pays sélectionné
  useEffect(() => {
    if (selectedCountry) {
      getCountryGeointData(selectedCountry);
    }
  }, [selectedCountry, getCountryGeointData]);

  const handleCountrySelect = (countryId) => {
    setSelectedCountry(countryId);
  };

  const refreshCountryData = useCallback((options) => {
    if (selectedCountry) {
      getCountryGeointData(selectedCountry, options);
    }
  }, [selectedCountry, getCountryGeointData]);

  return {
    geointLoading,
    countries,
    selectedCountry,
    countryData,
    mapData,
    getCountries,
    handleCountrySelect,
    refreshCountryData
  };
};