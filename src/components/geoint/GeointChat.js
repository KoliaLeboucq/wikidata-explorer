import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Loader2, Brain, Zap, AlertCircle, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { LLMService } from '../../services/llmService';

const GeointChat = ({ 
  selectedCountry, 
  countryData, 
  enabledTypes, 
  limits, 
  onExecuteQuery 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [llmStatus, setLlmStatus] = useState(null);
  const messagesEndRef = useRef(null);

  // Vérifier le statut LLM au chargement
  useEffect(() => {
    const checkStatus = async () => {
      const status = await LLMService.getServiceStatus();
      setLlmStatus(status);
    };
    checkStatus();
  }, []);

  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Message de bienvenue
  useEffect(() => {
    if (messages.length === 0 && selectedCountry) {
      const countryName = selectedCountry; // Vous pourriez mapper l'ID vers le nom
      const welcomeMessage = {
        id: Date.now(),
        type: 'assistant',
        content: `🤖 **Assistant GEOINT activé**\n\nJe peux vous aider à analyser les données de **${countryName}** :\n\n• Générer des requêtes SPARQL personnalisées\n• Expliquer les résultats géostratégiques\n• Optimiser vos recherches\n\nQue souhaitez-vous analyser ?`,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [selectedCountry, messages.length]);

  const handleSendMessage = async () => {
    if (!currentMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: currentMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsLoading(true);

    try {
      // Déterminer le type de requête
      const lowerMessage = currentMessage.toLowerCase();
      
      if (lowerMessage.includes('expliqu') || lowerMessage.includes('analys') || lowerMessage.includes('pourquoi')) {
        // Explication contextuelle
        await handleExplainRequest(userMessage);
      } else {
        // Génération de requête SPARQL
        await handleSparqlRequest(userMessage);
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: `❌ **Erreur**: ${error.message}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsLoading(false);
  };

  const handleSparqlRequest = async (userMessage) => {
    try {
      // Contexte pour la génération SPARQL
      const context = {
        country: selectedCountry,
        types: Object.keys(enabledTypes).filter(type => enabledTypes[type]),
        limit: Math.max(...Object.values(limits))
      };

      const sparqlQuery = await LLMService.generateSparqlQuery(userMessage.content, context);
      
      const responseMessage = {
        id: Date.now() + 1,
        type: 'assistant',
        content: `🧠 **Requête SPARQL générée :**\n\n\`\`\`sparql\n${sparqlQuery}\n\`\`\`\n\n💡 Voulez-vous que j'exécute cette requête ?`,
        timestamp: new Date(),
        sparqlQuery: sparqlQuery,
        actions: ['execute', 'optimize']
      };

      setMessages(prev => [...prev, responseMessage]);
    } catch (error) {
      throw new Error(`Génération SPARQL échouée: ${error.message}`);
    }
  };

  const handleExplainRequest = async (userMessage) => {
    if (!countryData || !selectedCountry) {
      throw new Error('Sélectionnez d\'abord un pays pour obtenir une analyse');
    }

    try {
      const explanation = await LLMService.explainGeointResults(
        countryData, 
        userMessage.content, 
        selectedCountry
      );
      
      const responseMessage = {
        id: Date.now() + 1,
        type: 'analyst',
        content: `🎯 **Analyse GEOINT :**\n\n${explanation}`,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, responseMessage]);
    } catch (error) {
      throw new Error(`Analyse contextuelle échouée: ${error.message}`);
    }
  };

  const handleActionClick = async (action, message) => {
    if (action === 'execute' && message.sparqlQuery) {
      // Intégration avec votre système existant
      if (onExecuteQuery) {
        onExecuteQuery(message.sparqlQuery);
      }
      
      const confirmMessage = {
        id: Date.now(),
        type: 'system',
        content: '✅ Requête exécutée ! Consultez les résultats dans le tableau de bord.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, confirmMessage]);
    }
    
    if (action === 'optimize' && message.sparqlQuery) {
      setIsLoading(true);
      try {
        const optimizedQuery = await LLMService.optimizeSparqlQuery(message.sparqlQuery, 'performance');
        
        const optimizedMessage = {
          id: Date.now(),
          type: 'assistant',
          content: `⚡ **Requête optimisée :**\n\n\`\`\`sparql\n${optimizedQuery}\n\`\`\`\n\n🔄 Cette version devrait être plus rapide.`,
          timestamp: new Date(),
          sparqlQuery: optimizedQuery,
          actions: ['execute']
        };
        
        setMessages(prev => [...prev, optimizedMessage]);
      } catch (error) {
        const errorMessage = {
          id: Date.now(),
          type: 'error',
          content: `❌ Optimisation échouée: ${error.message}`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
      setIsLoading(false);
    }
  };

  const getSuggestions = () => {
    if (!selectedCountry) return [];
    
    const activeTypes = Object.keys(enabledTypes).filter(type => enabledTypes[type]);
    return LLMService.generateQuerySuggestions(selectedCountry, activeTypes).slice(0, 3);
  };

  const handleSuggestionClick = (suggestion) => {
    setCurrentMessage(suggestion);
  };

  const getMessageTypeStyle = (type) => {
    switch (type) {
      case 'user':
        return 'bg-blue-600 text-white ml-auto';
      case 'assistant':
        return 'bg-gray-100 text-gray-800';
      case 'analyst':
        return 'bg-green-50 text-green-800 border border-green-200';
      case 'system':
        return 'bg-yellow-50 text-yellow-800 border border-yellow-200';
      case 'error':
        return 'bg-red-50 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getMessageIcon = (type) => {
    switch (type) {
      case 'assistant':
        return <Brain size={16} className="text-blue-600" />;
      case 'analyst':
        return <Zap size={16} className="text-green-600" />;
      case 'system':
        return <Lightbulb size={16} className="text-yellow-600" />;
      case 'error':
        return <AlertCircle size={16} className="text-red-600" />;
      default:
        return null;
    }
  };

  if (!llmStatus) {
    return (
      <div className="bg-gray-100 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <Loader2 size={20} className="animate-spin" />
          <span>Initialisation de l'assistant LLM...</span>
        </div>
      </div>
    );
  }

  if (!llmStatus.ollama.available) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-red-800 mb-2">
          <AlertCircle size={20} />
          <span className="font-semibold">Assistant LLM indisponible</span>
        </div>
        <p className="text-red-700 text-sm mb-3">
          Ollama n'est pas connecté. Pour activer l'assistant intelligent :
        </p>
        <div className="bg-red-100 p-3 rounded text-sm font-mono text-red-800">
          1. Installer : curl -fsSL https://ollama.ai/install.sh | sh<br/>
          2. Lancer : ollama serve<br/>
          3. Modèle : ollama pull codellama:7b
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200">
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <MessageCircle className="text-blue-600" size={24} />
          <div>
            <h3 className="font-semibold text-gray-800">Assistant GEOINT</h3>
            <p className="text-sm text-gray-600">
              {isOpen ? 'Posez vos questions en langage naturel' : 'Cliquez pour ouvrir le chat'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {llmStatus.ollama.available && (
            <div className="flex items-center gap-1 text-green-600 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>IA connectée</span>
            </div>
          )}
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </div>

      {/* Chat Content */}
      {isOpen && (
        <div className="flex flex-col h-96">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="flex flex-col">
                <div className={`p-3 rounded-lg max-w-[80%] ${getMessageTypeStyle(message.type)}`}>
                  {message.type !== 'user' && (
                    <div className="flex items-center gap-2 mb-2">
                      {getMessageIcon(message.type)}
                      <span className="text-xs font-medium opacity-75">
                        {message.type === 'assistant' ? 'Assistant IA' : 
                         message.type === 'analyst' ? 'Analyste GEOINT' :
                         message.type === 'system' ? 'Système' : 'Erreur'}
                      </span>
                    </div>
                  )}
                  <div className="whitespace-pre-wrap text-sm">
                    {message.content}
                  </div>
                  
                  {/* Actions */}
                  {message.actions && (
                    <div className="flex gap-2 mt-3">
                      {message.actions.map(action => (
                        <button
                          key={action}
                          onClick={() => handleActionClick(action, message)}
                          className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                        >
                          {action === 'execute' ? '▶️ Exécuter' : 
                           action === 'optimize' ? '⚡ Optimiser' : action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-1 px-1">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex items-center gap-2 text-gray-600">
                <Loader2 size={16} className="animate-spin" />
                <span className="text-sm">L'assistant réfléchit...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {getSuggestions().length > 0 && (
            <div className="border-t border-gray-200 p-3">
              <div className="text-xs text-gray-600 mb-2">💡 Suggestions :</div>
              <div className="flex flex-wrap gap-2">
                {getSuggestions().map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs text-gray-700 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Demandez une analyse GEOINT en langage naturel..."
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !currentMessage.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeointChat;