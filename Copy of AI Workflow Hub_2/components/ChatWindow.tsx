
import React, { useState, useRef, useEffect } from 'react';
import { getChatStream } from '../services/geminiService';
import { ChatMessage } from '../types';
import { SendIcon, UserIcon, SparklesIcon } from './IconComponents';
import LoadingSpinner from './LoadingSpinner';

const ChatWindow: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const modelMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, { id: modelMessageId, role: 'model', text: '' }]);

    const history = messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));

    try {
        const stream = await getChatStream(history, input);
        let text = '';
        for await (const chunk of stream) {
            text += chunk.text;
            setMessages((prev) =>
                prev.map((msg) => (msg.id === modelMessageId ? { ...msg, text } : msg))
            );
        }
    } catch (error) {
        console.error(error);
        setMessages((prev) =>
            prev.map((msg) => (msg.id === modelMessageId ? { ...msg, text: 'Sorry, something went wrong.' } : msg))
        );
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 rounded-xl shadow-lg">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-xl font-semibold text-gray-300">AI Assistant</h2>
      </div>
      <div className="flex-1 p-4 overflow-y-auto space-y-6">
        {messages.map((message) => (
          <div key={message.id} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
            {message.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                <SparklesIcon className="w-5 h-5 text-cyan-400" />
              </div>
            )}
            <div className={`max-w-xl p-3 rounded-lg ${message.role === 'user' ? 'bg-indigo-500/30 text-indigo-200' : 'bg-gray-700 text-gray-300'}`}>
              <p className="whitespace-pre-wrap">{message.text || <LoadingSpinner />}</p>
            </div>
             {message.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-5 h-5 text-indigo-300" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-700">
        <form onSubmit={handleSend} className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-gray-300"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3 bg-cyan-500 rounded-lg text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-cyan-600 transition-colors"
          >
            {isLoading ? <LoadingSpinner /> : <SendIcon />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
