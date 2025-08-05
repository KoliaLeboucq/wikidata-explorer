// Service pour les requêtes SPARQL
export class SparqlService {
  static async executeQuery(sparqlQuery) {
    try {
      const response = await fetch(
        `https://query.wikidata.org/sparql?query=${encodeURIComponent(sparqlQuery)}&format=json`,
        { headers: { 'Accept': 'application/json' } }
      );
      
      if (response.ok) {
        const data = await response.json();
        return data.results.bindings || [];
      }
      return [];
    } catch (error) {
      console.error('Erreur lors de la requête SPARQL:', error);
      return [];
    }
  }

  static async getRelatedEntities(entityId) {
    const sparqlQuery = `
      SELECT DISTINCT ?item ?itemLabel ?relation ?relationLabel WHERE {
        {
          wd:${entityId} ?relation ?item .
          ?item wdt:P31 ?type .
          FILTER(?type != wd:Q4167410)
        }
        UNION
        {
          ?item ?relation wd:${entityId} .
          ?item wdt:P31 ?type .
          FILTER(?type != wd:Q4167410)
        }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      LIMIT 20
    `;
    
    return this.executeQuery(sparqlQuery);
  }

  static async getCountries() {
    const sparqlQuery = `
      SELECT DISTINCT ?country ?countryLabel ?iso ?population WHERE {
        ?country wdt:P31 wd:Q6256 .
        OPTIONAL { ?country wdt:P297 ?iso }
        OPTIONAL { ?country wdt:P1082 ?population }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      ORDER BY ?countryLabel
      LIMIT 200
    `;
    
    const results = await this.executeQuery(sparqlQuery);
    
    // Assurer que les grands pays sont toujours présents
    const essentialCountries = [
      { country: { value: 'http://www.wikidata.org/entity/Q148' }, countryLabel: { value: 'Chine' }, iso: { value: 'CN' } },
      { country: { value: 'http://www.wikidata.org/entity/Q668' }, countryLabel: { value: 'Inde' }, iso: { value: 'IN' } },
      { country: { value: 'http://www.wikidata.org/entity/Q30' }, countryLabel: { value: 'États-Unis' }, iso: { value: 'US' } },
      { country: { value: 'http://www.wikidata.org/entity/Q159' }, countryLabel: { value: 'Russie' }, iso: { value: 'RU' } },
      { country: { value: 'http://www.wikidata.org/entity/Q142' }, countryLabel: { value: 'France' }, iso: { value: 'FR' } },
      { country: { value: 'http://www.wikidata.org/entity/Q183' }, countryLabel: { value: 'Allemagne' }, iso: { value: 'DE' } },
      { country: { value: 'http://www.wikidata.org/entity/Q145' }, countryLabel: { value: 'Royaume-Uni' }, iso: { value: 'GB' } },
      { country: { value: 'http://www.wikidata.org/entity/Q17' }, countryLabel: { value: 'Japon' }, iso: { value: 'JP' } },
      { country: { value: 'http://www.wikidata.org/entity/Q155' }, countryLabel: { value: 'Brésil' }, iso: { value: 'BR' } },
      { country: { value: 'http://www.wikidata.org/entity/Q96' }, countryLabel: { value: 'Mexique' }, iso: { value: 'MX' } }
    ];
    
    if (results.length === 0) {
      return essentialCountries;
    }
    
    // Fusionner les résultats avec les pays essentiels
    const countryIds = new Set(results.map(r => r.country.value));
    const missingEssentialCountries = essentialCountries.filter(
      country => !countryIds.has(country.country.value)
    );
    
    // Combiner et trier par ordre alphabétique
    const allCountries = [...missingEssentialCountries, ...results];
    return allCountries.sort((a, b) => 
      a.countryLabel.value.localeCompare(b.countryLabel.value, 'fr', { numeric: true })
    );
  }

  static async getCountryGeointData(countryId, options = {}) {
    const {
      limits = { military: 100, airport: 25, port: 25, power: 25 },
      enabledTypes = { military: true, airport: true, port: true, power: true }
    } = options;
    // Requêtes pour installations militaires
    const militaryQuery = `
      SELECT DISTINCT ?item ?itemLabel ?coord ?typeLabel WHERE {
        ?item wdt:P17 wd:${countryId} .
        {
          ?item wdt:P31/wdt:P279* wd:Q759454 .  # Base militaire
        } UNION {
          ?item wdt:P31/wdt:P279* wd:Q1976594 .  # Installation militaire
        } UNION {
          ?item wdt:P31/wdt:P279* wd:Q28971830 . # Caserne
        } UNION {
          ?item wdt:P31/wdt:P279* wd:Q57821 .    # Forteresse
        } UNION {
          ?item wdt:P31/wdt:P279* wd:Q744099 .   # Arsenal
        } UNION {
          ?item wdt:P31 wd:Q2087181 .            # Base navale
        } UNION {
          ?item wdt:P31 wd:Q695850 .             # Base aérienne militaire
        }
        OPTIONAL { ?item wdt:P625 ?coord }
        OPTIONAL { ?item wdt:P31 ?type }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      LIMIT ${limits.military}
    `;
    
    // Aéroports
    const airportsQuery = `
      SELECT DISTINCT ?item ?itemLabel ?coord ?icao ?typeLabel WHERE {
        ?item wdt:P17 wd:${countryId} .
        {
          ?item wdt:P31/wdt:P279* wd:Q1248784 .  # Aéroport
        } UNION {
          ?item wdt:P31 wd:Q695850 .             # Base aérienne militaire
        } UNION {
          ?item wdt:P31 wd:Q62447 .              # Aéroport international
        }
        OPTIONAL { ?item wdt:P625 ?coord }
        OPTIONAL { ?item wdt:P239 ?icao }
        OPTIONAL { ?item wdt:P31 ?type }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      LIMIT ${limits.airport}
    `;
    
    // Ports
    const portsQuery = `
      SELECT DISTINCT ?item ?itemLabel ?coord ?typeLabel WHERE {
        ?item wdt:P17 wd:${countryId} .
        {
          ?item wdt:P31/wdt:P279* wd:Q44782 .    # Port
        } UNION {
          ?item wdt:P31 wd:Q2087181 .            # Base navale
        } UNION {
          ?item wdt:P31/wdt:P279* wd:Q283202 .   # Port de commerce
        }
        OPTIONAL { ?item wdt:P625 ?coord }
        OPTIONAL { ?item wdt:P31 ?type }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      LIMIT ${limits.port}
    `;
    
    // Centrales électriques
    const powerQuery = `
      SELECT DISTINCT ?item ?itemLabel ?coord ?type ?typeLabel WHERE {
        ?item wdt:P17 wd:${countryId} .
        {
          ?item wdt:P31/wdt:P279* wd:Q159719 .   # Centrale électrique
        } UNION {
          ?item wdt:P31 wd:Q134447 .             # Centrale nucléaire
        } UNION {
          ?item wdt:P31/wdt:P279* wd:Q2290976 .  # Raffinerie
        } UNION {
          ?item wdt:P31/wdt:P279* wd:Q12323 .    # Barrage
        }
        OPTIONAL { ?item wdt:P625 ?coord }
        OPTIONAL { ?item wdt:P31 ?type }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      LIMIT ${limits.power}
    `;
    
    // Données démographiques
    const demoQuery = `
      SELECT ?country ?population ?area ?capital ?capitalLabel WHERE {
        wd:${countryId} wdt:P1082 ?population .
        wd:${countryId} wdt:P2046 ?area .
        wd:${countryId} wdt:P36 ?capital .
        SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
      }
      LIMIT 1
    `;

    // Exécuter seulement les requêtes pour les types activés
    const queries = [];
    const queryTypes = [];

    if (enabledTypes.military && limits.military > 0) {
      queries.push(this.executeQuery(militaryQuery));
      queryTypes.push('military');
    }
    if (enabledTypes.airport && limits.airport > 0) {
      queries.push(this.executeQuery(airportsQuery));
      queryTypes.push('airport');
    }
    if (enabledTypes.port && limits.port > 0) {
      queries.push(this.executeQuery(portsQuery));
      queryTypes.push('port');
    }
    if (enabledTypes.power && limits.power > 0) {
      queries.push(this.executeQuery(powerQuery));
      queryTypes.push('power');
    }
    
    // Toujours exécuter la requête démographique
    queries.push(this.executeQuery(demoQuery));
    queryTypes.push('demographics');

    const results = await Promise.all(queries);
    
    // Reconstruct les données selon les types demandés
    const data = {
      militaryBases: [],
      airports: [],
      ports: [],
      powerPlants: [],
      demographics: null
    };

    queryTypes.forEach((type, index) => {
      switch (type) {
        case 'military':
          data.militaryBases = results[index];
          break;
        case 'airport':
          data.airports = results[index];
          break;
        case 'port':
          data.ports = results[index];
          break;
        case 'power':
          data.powerPlants = results[index];
          break;
        case 'demographics':
          data.demographics = results[index][0] || null;
          break;
        default:
          console.warn(`Type de requête inconnu: ${type}`);
          break;
      }
    });

    return data;
  }

  static async getStatistics() {
    const sparqlQuery = `
      SELECT 
        (COUNT(DISTINCT ?person) as ?totalPersons)
        (COUNT(DISTINCT ?place) as ?totalPlaces)
        (COUNT(DISTINCT ?organization) as ?totalOrganizations)
      WHERE {
        {
          ?person wdt:P31 wd:Q5 .
        }
        UNION
        {
          ?place wdt:P31/wdt:P279* wd:Q618123 .
        }
        UNION
        {
          ?organization wdt:P31/wdt:P279* wd:Q43229 .
        }
      }
    `;
    
    const results = await this.executeQuery(sparqlQuery);
    return results[0] || null;
  }

  // Méthode pour dédupliquer les résultats basée sur l'item.value
  static deduplicateResults(results) {
    if (!Array.isArray(results)) return results;
    
    const seen = new Set();
    return results.filter(item => {
      const itemId = item.item?.value;
      if (!itemId) return true; // Garde les éléments sans ID
      
      if (seen.has(itemId)) {
        return false; // Filtre les doublons
      }
      seen.add(itemId);
      return true;
    });
  }
}