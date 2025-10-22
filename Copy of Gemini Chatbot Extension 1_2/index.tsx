/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  GoogleGenAI,
  Chat
} from '@google/genai';
import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { marked } from 'marked';

interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
}

type Theme = 'light' | 'dark';

const LoadingView = () => (
    <div className="loading-container">
        <div className="loading-spinner"></div>
    </div>
);

const ChatView = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<Theme>('light');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const initializeChat = (initialHistory: Message[]) => {
    setIsLoading(true);
    try {
      // API Key is handled by the environment as per instructions.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const chatSession = ai.chats.create({
        model: 'gemini-2.5-flash-preview-04-17',
        history: initialHistory.filter(m => m.parts[0].text.trim() !== ''),
        config: { systemInstruction: 'You are a friendly and helpful chatbot.' },
      });
      setChat(chatSession);
      setChatHistory(initialHistory);
    } catch (error) {
      console.error('Failed to initialize GoogleGenAI:', error);
      setChatHistory([{ role: 'model', parts: [{ text: 'Error: Could not initialize AI. The API key might be invalid, not configured, or there was a network issue.' }] }]);
      // Chat is disabled since initialization failed.
      setChat(null);
    } finally {
        setIsLoading(false);
    }
  };

  // Initialize chat and load saved state from localStorage
  useEffect(() => {
    const savedTheme = (localStorage.getItem('theme') as Theme) || 'light';
    setTheme(savedTheme);
    document.body.dataset.theme = savedTheme;

    let savedHistory: Message[] = [];
    try {
        const storedHistory = localStorage.getItem('chatHistory');
        if (storedHistory) {
            savedHistory = JSON.parse(storedHistory);
        }
    } catch (e) {
        console.error("Failed to parse chat history from localStorage", e);
        savedHistory = []; // Reset on parse error
    }
    
    initializeChat(savedHistory);
  }, []);
  
  // Persist theme and history to storage
  useEffect(() => {
    // Only save when chat has been initialized and is not loading
    if (chat) {
      localStorage.setItem('theme', theme);
      try {
        localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
      } catch (e) {
          console.error("Failed to save chat history to localStorage", e);
      }
    }
  }, [theme, chatHistory, chat]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [userInput]);
  
  // Add copy buttons to code blocks
  useEffect(() => {
    document.querySelectorAll('.message.model pre').forEach(pre => {
      if (pre.querySelector('.copy-button')) return;

      const button = document.createElement('button');
      button.className = 'copy-button';
      button.title = 'Copy code';
      button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6" /></svg>`;
      
      button.onclick = () => {
        const code = pre.querySelector('code')?.innerText || '';
        navigator.clipboard.writeText(code);
        button.classList.add('copied');
        button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`
        setTimeout(() => {
          button.classList.remove('copied');
          button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6" /></svg>`;
        }, 2000);
      };
      pre.appendChild(button);
    });
  }, [chatHistory]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading || !chat) return;

    const userMessage: Message = { role: 'user', parts: [{ text: userInput }] };
    setIsLoading(true);
    setChatHistory((prev) => [...prev, userMessage]);
    const currentInput = userInput;
    setUserInput('');

    try {
      const result = await chat.sendMessageStream({ message: currentInput });
      
      let modelResponse = '';
      setChatHistory((prev) => [...prev, { role: 'model', parts: [{ text: '' }] }]);

      for await (const chunk of result) {
        modelResponse += chunk.text;
        setChatHistory((prev) => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1].parts[0].text = modelResponse;
          return newHistory;
        });
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = { role: 'model', parts: [{ text: 'Sorry, something went wrong. Please try again.' }] };
      setChatHistory((prev) => {
         const newHistory = [...prev];
         // In case the streaming placeholder was added, remove it before adding error
         if (newHistory.length > 0 && newHistory[newHistory.length -1].parts[0].text === '') {
            newHistory.pop();
         }
         return [...newHistory, errorMessage];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setIsLoading(true);
    setChatHistory([]);
    localStorage.setItem('chatHistory', JSON.stringify([]));
    initializeChat([]);
  };

  const handleToggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.body.dataset.theme = newTheme;
  };

  if (isLoading && chatHistory.length === 0) {
      return <LoadingView />;
  }

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h1>Gemini Chat</h1>
        <div className="header-buttons">
          <button className="icon-button" onClick={handleNewChat} title="New Chat" disabled={isLoading || !chat}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          </button>
          <button className="icon-button" onClick={handleToggleTheme} title="Toggle Theme">
             {theme === 'light' ? (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" /></svg>
             ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>
             )}
          </button>
        </div>
      </header>
      <div className="chat-messages">
        {chatHistory.map((message, index) => (
          <div
            key={index}
            className={`message ${message.role}`}
            dangerouslySetInnerHTML={{ __html: marked.parse(message.parts[0].text) }}
          />
        ))}
        {isLoading && chatHistory.length > 0 && chatHistory[chatHistory.length - 1]?.role === 'user' && (
          <div className="message model">
            <div className="loading-indicator"><div className="dot-flashing"></div></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <textarea
          ref={textareaRef}
          className="chat-input"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Type your message..."
          rows={1}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage(e as unknown as React.FormEvent);
            }
          }}
          disabled={isLoading || !chat}
        />
        <button type="submit" className="send-button" disabled={!userInput.trim() || isLoading || !chat}>
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
        </button>
      </form>
    </div>
  );
};

const App = () => {
  return <ChatView />;
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<App />);