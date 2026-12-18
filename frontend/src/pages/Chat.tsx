import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon, Sparkles, Loader2, AlertCircle, FileText, Lightbulb } from 'lucide-react';
import api from '../api/axios';
import Header from '../components/Header';
import { useSettingsStore } from '../stores/settingsStore';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  processingTime?: number;
  error?: boolean;
}

export default function Chat() {
  const { t } = useSettingsStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: t.chat.welcome,
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (input) {
      const textarea = inputRef.current;
      if (textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
      }
    }
  }, [input]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await api.post('/chat/ask', {
        question: userMessage,
        analysisContext: null
      });

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.data.response,
        sources: response.data.sources || [],
        processingTime: response.data.processingTime
      }]);

    } catch (err: any) {
      console.error('Erreur chat:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Erreur de communication avec l\'assistant';
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: errorMessage,
        error: true
      }]);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedQuestions = t.chat.questions;

  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-gray-900 flex flex-col">
      <Header />
      
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-primary-50 via-light-bg to-light-bg dark:from-gray-800 dark:via-gray-900 dark:to-gray-900 border-b border-light-border dark:border-gray-700 pt-24 pb-8">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-primary-500 dark:bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text-primary dark:text-white">{t.chat.title}</h1>
              <p className="text-text-secondary dark:text-gray-300 mt-1">
                {t.chat.subtitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                {message.role === 'assistant' && (
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-500 dark:bg-primary-600 rounded-xl flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                )}

                <div className={`max-w-2xl ${message.role === 'user' ? 'order-first' : ''}`}>
                  <div
                    className={`px-6 py-4 rounded-2xl shadow-sm ${
                      message.role === 'user'
                        ? 'bg-primary-500 dark:bg-primary-600 text-white'
                        : message.error
                        ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
                        : 'bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 text-text-primary dark:text-white'
                    }`}
                  >
                    {message.error && (
                      <div className="flex items-center gap-2 mb-2 text-red-600">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">{t.chat.error}</span>
                      </div>
                    )}
                    {/* Format du contenu avec des listes à puces */}
                    <div className="text-base leading-relaxed">
                      {message.content.split('\n').map((line, idx) => {
                        // Détection des lignes avec - ou • ou *
                        if (line.trim().startsWith('-') || line.trim().startsWith('•') || line.trim().startsWith('*')) {
                          return (
                            <div key={idx} className="flex gap-2 my-1.5">
                              <span className="text-primary-500 dark:text-primary-400 flex-shrink-0 mt-1">•</span>
                              <span>{line.replace(/^[-•*]\s*/, '').replace(/\*\*/g, '')}</span>
                            </div>
                          );
                        }
                        // Détection des titres (lignes avec **)
                        else if (line.includes('**')) {
                          return (
                            <p key={idx} className="font-semibold mt-3 mb-1.5 text-primary-700 dark:text-primary-300">
                              {line.replace(/\*\*/g, '')}
                            </p>
                          );
                        }
                        // Lignes normales
                        else if (line.trim()) {
                          return <p key={idx} className="my-2">{line}</p>;
                        }
                        // Lignes vides
                        return <div key={idx} className="h-2"></div>;
                      })}
                    </div>
                    
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-light-border dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="w-4 h-4 text-text-secondary dark:text-gray-400" />
                          <span className="text-sm text-text-secondary dark:text-gray-400 font-medium">{t.chat.sources}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {message.sources.map((source, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-light-bg dark:bg-gray-900 rounded-full text-xs text-text-secondary dark:text-gray-400"
                            >
                              {source}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {message.processingTime && (
                      <div className="mt-2 text-xs text-text-muted dark:text-gray-500">
                        {t.chat.response} {message.processingTime.toFixed(2)}s
                      </div>
                    )}
                  </div>
                </div>

                {message.role === 'user' && (
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-primary-500 dark:text-primary-400" />
                  </div>
                )}
              </div>
            ))}

              {isLoading && (
              <div className="flex gap-4 animate-fade-in">
                <div className="flex-shrink-0 w-10 h-10 bg-primary-500 dark:bg-primary-600 rounded-xl flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div className="bg-white dark:bg-gray-800 border border-light-border dark:border-gray-700 px-6 py-4 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-primary-500 dark:text-primary-400 animate-spin" />
                    <span className="text-text-secondary dark:text-gray-300">{t.chat.thinking}</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-700 dark:text-red-400">{t.chat.error}</p>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors"
              >
                ×
              </button>
            </div>
          )}

          {/* Suggested Questions */}
          {messages.length === 1 && !isLoading && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-primary-500 dark:text-primary-400" />
                <p className="text-sm font-medium text-text-secondary dark:text-gray-300">{t.chat.suggested}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestedQuestions.map((question, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestedQuestion(question)}
                    className="px-5 py-4 bg-white dark:bg-gray-800 hover:bg-primary-50 dark:hover:bg-gray-700 border border-light-border dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500 rounded-xl text-left text-sm text-text-primary dark:text-white transition-all group"
                  >
                    <span className="group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors">{question}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-light-border dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <form onSubmit={handleSubmit}>
            <div className="bg-white dark:bg-gray-800 border-2 border-light-border dark:border-gray-700 focus-within:border-primary-300 dark:focus-within:border-primary-500 rounded-2xl overflow-hidden transition-all shadow-sm">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder={t.chat.placeholder}
                className="w-full px-6 py-4 bg-transparent text-text-primary dark:text-white placeholder-text-muted dark:placeholder-gray-500 resize-none focus:outline-none"
                rows={1}
                style={{ maxHeight: '150px' }}
                disabled={isLoading}
              />
              <div className="px-4 pb-4 flex items-center justify-between border-t border-light-border dark:border-gray-700 bg-light-bg/50 dark:bg-gray-900/50">
                <p className="text-xs text-text-muted dark:text-gray-500">
                  {t.chat.pressEnter} <kbd className="px-2 py-0.5 bg-white dark:bg-gray-700 border border-light-border dark:border-gray-600 rounded text-xs">Entrée</kbd> {t.chat.toSend}
                </p>
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="px-6 py-2.5 bg-primary-500 hover:bg-primary-400 text-white font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{t.chat.send}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="bg-primary-50 dark:bg-gray-800 border-t border-light-border dark:border-gray-700 py-4">
        <div className="max-w-4xl mx-auto px-6">
          <p className="text-xs text-text-muted dark:text-gray-500 text-center flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {t.chat.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
