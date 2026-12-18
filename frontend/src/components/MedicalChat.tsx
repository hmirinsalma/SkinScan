import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, AlertCircle, Loader2 } from 'lucide-react';
import api from '../api/axios';

interface AnalysisContext {
  predictedClass?: string;
  confidence?: number;
  scores?: Record<string, number>;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  processingTime?: number;
  error?: boolean;
}

interface MedicalChatProps {
  analysisContext?: AnalysisContext | null;
}

/**
 * Composant de chat médical avec assistant LLM + RAG
 */
export default function MedicalChat({ analysisContext = null }: MedicalChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Bonjour ! Je suis votre assistant médical SkinScan. Je peux répondre à vos questions sur les lésions cutanées, les mélanomes, et interpréter vos résultats d\'analyse. Comment puis-je vous aider ?',
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll vers le bas
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Envoyer une question
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);

    // Ajouter le message utilisateur
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await api.post('/api/chat/ask', {
        question: userMessage,
        analysisContext: analysisContext
      });

      // Ajouter la réponse de l'assistant
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.data.response,
        sources: response.data.sources || [],
        processingTime: response.data.processingTime
      }]);

    } catch (err: any) {
      console.error('Erreur chat:', err);
      setError(err.response?.data?.error || 'Erreur de communication avec l\'assistant');
      
      // Message d'erreur visible
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Désolé, une erreur s\'est produite. Veuillez réessayer.',
        error: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex-shrink-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Assistant Médical</h3>
          <p className="text-sm text-gray-600">Propulsé par IA + Base de connaissances médicales</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              message.role === 'user' 
                ? 'bg-gray-200' 
                : message.error 
                  ? 'bg-red-100' 
                  : 'bg-blue-100'
            }`}>
              {message.role === 'user' ? (
                <User className="w-5 h-5 text-gray-700" />
              ) : message.error ? (
                <AlertCircle className="w-5 h-5 text-red-600" />
              ) : (
                <Bot className="w-5 h-5 text-blue-600" />
              )}
            </div>

            {/* Message content */}
            <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
              <div className={`inline-block p-3 rounded-lg ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : message.error
                    ? 'bg-red-50 text-red-900 border border-red-200'
                    : 'bg-gray-100 text-gray-900'
              }`}>
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
              </div>

              {/* Sources */}
              {message.sources && message.sources.length > 0 && (
                <div className="mt-2 text-xs text-gray-500">
                  <p className="font-medium">Sources:</p>
                  <ul className="list-disc list-inside">
                    {message.sources.map((source, i) => (
                      <li key={i}>{source}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Processing time */}
              {message.processingTime && (
                <div className="mt-1 text-xs text-gray-400">
                  Réponse en {message.processingTime.toFixed(1)}s
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Indicateur de chargement */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <Bot className="w-5 h-5 text-blue-600" />
            </div>
            <div className="bg-gray-100 rounded-lg p-3">
              <Loader2 className="w-5 h-5 text-gray-600 animate-spin" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error banner */}
      {error && (
        <div className="mx-4 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Context info */}
      {analysisContext && (
        <div className="mx-4 mb-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
          <p className="text-blue-900">
            <strong>Contexte d'analyse:</strong> {analysisContext.predictedClass} 
            {' '}({((analysisContext.confidence || 0) * 100).toFixed(1)}% de confiance)
          </p>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Posez votre question..."
            disabled={isLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
