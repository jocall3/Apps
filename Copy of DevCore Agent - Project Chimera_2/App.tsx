
import React, { useState, useCallback, useEffect } from 'react';
import type { FileNode, ChatMessage, LoadingState } from './types';
import { MOCK_PROJECT } from './constants';
import { analyzeProject, getAgentResponse } from './services/geminiService';
import ProjectExplorer from './components/ProjectExplorer';
import EditorView from './components/EditorView';
import AgentCore from './components/AgentCore';
import { GithubIcon } from './components/icons/GithubIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [project, setProject] = useState<FileNode | null>(null);
  const [activeFile, setActiveFile] = useState<FileNode | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>('IDLE');
  const [agentKnowledge, setAgentKnowledge] = useState<string | null>(null);
  const [userInput, setUserInput] = useState('');

  const findFileByPath = (nodes: FileNode[], path: string): FileNode | null => {
    for (const node of nodes) {
      if (node.path === path) return node;
      if (node.children) {
        const found = findFileByPath(node.children, path);
        if (found) return found;
      }
    }
    return null;
  };

  const handleSelectFile = useCallback((path: string) => {
    if (project?.children) {
      const file = findFileByPath(project.children, path);
      if (file && file.type === 'file') {
        setActiveFile(file);
      }
    }
  }, [project]);

  const handleImportProject = useCallback(async () => {
    setLoadingState('INGESTING');
    setChatHistory([{
      role: 'agent',
      content: 'Ingesting project... Building unified consciousness model.'
    }]);
    
    // Simulate API call to ingest and analyze project
    try {
      const analysis = await analyzeProject(MOCK_PROJECT);
      setAgentKnowledge(analysis);
      setProject(MOCK_PROJECT);
      setChatHistory(prev => [...prev, {
        role: 'agent',
        content: 'Project analysis complete. I have established a unified consciousness of the codebase. How can I assist you?'
      }]);
      // Automatically open App.tsx
      handleSelectFile('src/App.tsx');
    } catch (error) {
      console.error('Project ingestion failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      setChatHistory(prev => [...prev, {
        role: 'agent',
        content: `Error: Failed to analyze the project. ${errorMessage}`
      }]);
    } finally {
      setLoadingState('IDLE');
    }
  }, [handleSelectFile]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim() || loadingState === 'THINKING') return;

    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: message }];
    setChatHistory(newHistory);
    setLoadingState('THINKING');
    setUserInput('');

    try {
      const response = await getAgentResponse(newHistory, agentKnowledge || '', message);
      setChatHistory(prev => [...prev, { role: 'agent', content: response }]);
    } catch (error) {
        console.error('Agent response failed:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        setChatHistory(prev => [...prev, {
            role: 'agent',
            content: `Sorry, I encountered an error. ${errorMessage}`
        }]);
    } finally {
        setLoadingState('IDLE');
    }
  }, [chatHistory, agentKnowledge, loadingState]);
  
  // A small effect to show a welcome message from the agent.
  useEffect(() => {
    if (!project) {
        setChatHistory([{
            role: 'agent',
            content: 'DevCore Agent Initialized. Ready to achieve project consciousness. Please import a project to begin.'
        }]);
    }
  }, [project]);


  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-slate-300 font-sans p-4">
        <div className="text-center max-w-2xl">
          <div className="flex items-center justify-center gap-4 mb-4">
            <SparklesIcon className="w-16 h-16 text-cyan-400" />
            <h1 className="text-5xl font-bold text-slate-100">DevCore Agent</h1>
          </div>
          <p className="text-lg text-slate-400 mb-2">Project Chimera: Pillar 1</p>
          <p className="text-xl font-semibold text-slate-200 mb-8">Unified Project Consciousness</p>
          <p className="mb-8 text-slate-400">This is not a passive toolkit; it's an active collaborator. The agent will ingest an entire codebase to build an internal model of its structure, dependencies, and style. It doesn't just respond, it understands.</p>
          <button
            onClick={handleImportProject}
            disabled={loadingState === 'INGESTING'}
            className="flex items-center justify-center gap-3 px-8 py-4 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-wait text-white font-bold rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            {loadingState === 'INGESTING' ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Ingesting Repo...
              </>
            ) : (
              <>
                <GithubIcon className="w-6 h-6" />
                Import Mock Project & Begin
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-slate-900 text-slate-300 font-sans overflow-hidden">
      <div className="w-1/5 min-w-[250px] max-w-[350px] bg-slate-800/50 border-r border-slate-700 overflow-y-auto">
        <ProjectExplorer project={project} onSelectFile={handleSelectFile} activeFile={activeFile} />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <EditorView file={activeFile} />
      </div>
      <div className="w-1/3 min-w-[350px] max-w-[500px] bg-slate-800/50 border-l border-slate-700 flex flex-col">
        <AgentCore
          knowledge={agentKnowledge}
          chatHistory={chatHistory}
          onSendMessage={handleSendMessage}
          loadingState={loadingState}
          userInput={userInput}
          setUserInput={setUserInput}
        />
      </div>
    </div>
  );
};

export default App;
