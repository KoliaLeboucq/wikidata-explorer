// Service pour les appels API Wikidata
export class WikidataAPI {
  static async searchEntities(searchTerm) {
    if (!searchTerm.trim()) return [];
    
    try {
      const response = await fetch(
        `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(searchTerm)}&language=fr&format=json&origin=*&limit=10`
      );
      const data = await response.json();
      return data.search || [];
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      return [];
    }
  }

  static async getEntityDetails(entityId) {
    try {
      const response = await fetch(
        `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${entityId}&languages=fr|en&format=json&origin=*`
      );
      const data = await response.json();
      return data.entities[entityId];
    } catch (error) {
      console.error('Erreur lors de la récupération des détails:', error);
      return null;
    }
  }
}