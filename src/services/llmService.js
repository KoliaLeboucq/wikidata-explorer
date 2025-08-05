// Service pour l'intégration Ollama LLM
export class LLMService {

  
  // Configuration directe vers Ollama
  static OLLAMA_BASE_URL = 'http://192.168.1.220:11434/api';
  static MODEL_NAME = 'codellama:7b';

  // Test de connexion à Ollama
  static async isOllamaAvailable() {
    if (!this.OLLAMA_BASE_URL) {
      console.log('[LLM] Ollama désactivé - pas d\'URL configurée');
      return false;
    }
    
    try {
      // Test avec l'endpoint /generate qui existe vraiment
      const response = await fetch(`${this.OLLAMA_BASE_URL}/generate`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.MODEL_NAME,
          prompt: "test",
          stream: false
        })
      });
      console.log(`[LLM] Test connexion vers: ${this.OLLAMA_BASE_URL}/generate -> ${response.status}`);
      
      return response.ok;
    } catch (error) {
      console.error('[LLM] Erreur connexion:', error.message);
      return false;
    }
  }


  // Génération de requête SPARQL via LLM
  static async generateSparqlQuery(naturalLanguageQuery, context = {}) {
    if (!await this.isOllamaAvailable()) {
      throw new Error('Ollama n\'est pas disponible. Assurez-vous qu\'il est lancé avec "ollama serve"');
    }

    const prompt = this.buildSparqlPrompt(naturalLanguageQuery, context);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 secondes

      const response = await fetch(`${this.OLLAMA_BASE_URL}/generate`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: this.MODEL_NAME,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.1,
            top_p: 0.9,
            num_predict: 200  // Réduit pour plus de rapidité
          }
        })
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Erreur Ollama: ${response.status}`);
      }

      const data = await response.json();
      return this.extractSparqlFromResponse(data.response);
    } catch (error) {
      console.error('Erreur génération SPARQL:', error);
      throw error;
    }
  }

  // Optimisation de requête SPARQL existante
  static async optimizeSparqlQuery(existingQuery, optimization_goal = 'performance') {
    if (!await this.isOllamaAvailable()) {
      return existingQuery; // Retourne la requête originale si LLM indisponible
    }

    const prompt = this.buildOptimizationPrompt(existingQuery, optimization_goal);
    
    try {
      const response = await fetch(`${this.OLLAMA_BASE_URL}/generate`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.MODEL_NAME,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.1,
            num_predict: 400
          }
        })
      });

      const data = await response.json();
      const optimizedQuery = this.extractSparqlFromResponse(data.response);
      
      // Validation basique : retourne l'original si l'optimisation échoue
      return this.isValidSparql(optimizedQuery) ? optimizedQuery : existingQuery;
    } catch (error) {
      console.warn('Erreur optimisation SPARQL:', error);
      return existingQuery;
    }
  }

  // Explication contextuelle des résultats GEOINT
  static async explainGeointResults(results, query, country) {
    if (!await this.isOllamaAvailable()) {
      return "Analyse LLM non disponible - Ollama n'est pas connecté.";
    }

    const prompt = this.buildExplanationPrompt(results, query, country);
    
    try {
      const response = await fetch(`${this.OLLAMA_BASE_URL}/generate`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.MODEL_NAME,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.3, // Un peu plus de créativité pour les explications
            num_predict: 300
          }
        })
      });

      const data = await response.json();
      return data.response.trim();
    } catch (error) {
      console.warn('Erreur explication GEOINT:', error);
      return "Impossible de générer l'analyse contextuelle.";
    }
  }

  // Construction du prompt pour génération SPARQL
  static buildSparqlPrompt(naturalQuery, context) {
    const { country, types = [], limit = 50 } = context;
    
    let typeExamples = '';
    if (types.includes('military')) {
      typeExamples += '\n- Installations militaires: wdt:P31/wdt:P279* wd:Q759454 (base militaire)';
    }
    if (types.includes('airport')) {
      typeExamples += '\n- Aéroports: wdt:P31/wdt:P279* wd:Q1248784 (aéroport)';
    }
    if (types.includes('port')) {
      typeExamples += '\n- Ports: wdt:P31/wdt:P279* wd:Q44782 (port)';
    }
    if (types.includes('power')) {
      typeExamples += '\n- Centrales électriques: wdt:P31/wdt:P279* wd:Q159719 (centrale électrique)';
    }

    return `Tu es un expert SPARQL pour Wikidata spécialisé en GEOINT (intelligence géospatiale).

CONTEXTE:
- Requête utilisateur: "${naturalQuery}"
${country ? `- Pays ciblé: ${country}` : ''}
- Limite de résultats: ${limit}

PROPRIÉTÉS WIKIDATA IMPORTANTES:
- wdt:P17 = pays/territoire
- wdt:P31 = instance de (type)
- wdt:P625 = coordonnées géographiques
- wdt:P279* = sous-classe de (hiérarchie)
${typeExamples}

RÈGLES STRICTES:
1. Utilise TOUJOURS les préfixes: wd: wdt: bd: wikibase:
2. Inclus SERVICE wikibase:label pour les labels
3. Utilise DISTINCT pour éviter les doublons
4. Ajoute OPTIONAL pour les coordonnées si demandé
5. Limite avec LIMIT ${limit}
6. Génère UNIQUEMENT la requête SPARQL, pas d'explication

EXEMPLE FORMAT:
SELECT DISTINCT ?item ?itemLabel ?coord WHERE {
  ?item wdt:P31/wdt:P279* wd:Q759454 .
  ?item wdt:P17 wd:Q142 .
  OPTIONAL { ?item wdt:P625 ?coord }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
}
LIMIT ${limit}

Génère maintenant la requête SPARQL pour: "${naturalQuery}"`;
  }

  // Construction du prompt pour optimisation
  static buildOptimizationPrompt(query, goal) {
    return `Tu es un expert en optimisation SPARQL pour Wikidata.

REQUÊTE ACTUELLE:
${query}

OBJECTIF D'OPTIMISATION: ${goal}

OPTIMISATIONS POSSIBLES:
- Réorganiser l'ordre des clauses WHERE pour améliorer les performances  
- Utiliser des filtres plus spécifiques
- Optimiser les jointures avec des propriétés directes
- Réduire le nombre de variables si possible
- Utiliser des sous-requêtes si nécessaire

Génère une version optimisée de cette requête SPARQL (UNIQUEMENT la requête, pas d'explication):`;
  }

  // Construction du prompt pour explication contextuelle
  static buildExplanationPrompt(results, query, country) {
    const resultsCount = {
      military: results.militaryBases?.length || 0,
      airports: results.airports?.length || 0,
      ports: results.ports?.length || 0,
      power: results.powerPlants?.length || 0
    };

    return `Tu es un analyste GEOINT spécialisé en intelligence géospatiale.

ANALYSE À EFFECTUER:
Pays: ${country}
Requête utilisateur: "${query}"

RÉSULTATS TROUVÉS:
- ${resultsCount.military} installations militaires
- ${resultsCount.airports} aéroports  
- ${resultsCount.ports} ports
- ${resultsCount.power} centrales électriques

CONTEXTE GÉOPOLITIQUE:
Fais une analyse concise (2-3 phrases) de ces résultats dans leur contexte géostratégique.
Mentionne l'importance relative de ces installations pour ce pays.
Reste factuel et basé sur les données ouvertes uniquement.

Ton analyse:`;
  }

  // Extraction et nettoyage du SPARQL depuis la réponse LLM
  static extractSparqlFromResponse(response) {
    // Cherche le code SPARQL entre des blocs de code ou des marqueurs
    const codeBlockRegex = /```(?:sparql)?\s*(SELECT.*?)```/is;
    const match = response.match(codeBlockRegex);
    
    if (match) {
      return match[1].trim();
    }

    // Si pas de bloc de code, cherche une requête SELECT directe
    const selectRegex = /(SELECT\s+.*?)(?:\n\n|\n(?![A-Z\s])|$)/is;
    const selectMatch = response.match(selectRegex);
    
    if (selectMatch) {
      return selectMatch[1].trim();
    }

    // Fallback : retourne la réponse nettoyée
    return response.trim();
  }

  // Validation basique SPARQL
  static isValidSparql(query) {
    if (!query || typeof query !== 'string') return false;
    
    const lowerQuery = query.toLowerCase();
    return (
      lowerQuery.includes('select') &&
      lowerQuery.includes('where') &&
      lowerQuery.includes('{') &&
      lowerQuery.includes('}')
    );
  }

  // Suggestions automatiques basées sur le contexte
  static generateQuerySuggestions(country, types) {
    const suggestions = [];
    
    if (types.includes('military')) {
      suggestions.push(`Bases militaires en ${country}`);
      suggestions.push(`Installations de défense stratégiques en ${country}`);
    }
    
    if (types.includes('airport')) {
      suggestions.push(`Aéroports internationaux en ${country}`);
      suggestions.push(`Bases aériennes militaires en ${country}`);
    }
    
    if (types.includes('port')) {
      suggestions.push(`Ports stratégiques en ${country}`);
      suggestions.push(`Bases navales en ${country}`);
    }
    
    if (types.includes('power')) {
      suggestions.push(`Centrales nucléaires en ${country}`);
      suggestions.push(`Infrastructure énergétique critique en ${country}`);
    }

    // Suggestions combinées
    if (types.length > 1) {
      suggestions.push(`Infrastructure critique complète en ${country}`);
      suggestions.push(`Analyse GEOINT multi-domaines pour ${country}`);
    }

    return suggestions;
  }

  // Status et diagnostics
  static async getServiceStatus() {
    const isAvailable = await this.isOllamaAvailable();
    
    return {
      ollama: {
        available: isAvailable,
        url: this.OLLAMA_BASE_URL,
        model: this.MODEL_NAME
      },
      features: {
        sparqlGeneration: isAvailable,
        queryOptimization: isAvailable,
        contextualExplanation: isAvailable,
        suggestions: true // Toujours disponible
      }
    };
  }
}