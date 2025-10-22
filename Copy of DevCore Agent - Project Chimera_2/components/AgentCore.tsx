
import React from 'react';
import type { ChatMessage, LoadingState } from '../types';
import ProjectConsciousness from './ProjectConsciousness';
import CommandCenter from './CommandCenter';

interface AgentCoreProps {
  knowledge: string | null;
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => void;
  loadingState: LoadingState;
  userInput: string;
  setUserInput: (input: string) => void;
}

const AgentCore: React.FC<AgentCoreProps> = (props) => {
  return (
    <div className="flex flex-col h-full bg-slate-800">
      <div className="p-4 border-b border-slate-700">
        <h2 className="text-lg font-semibold text-slate-200">Agent Core</h2>
        <p className="text-sm text-slate-400">Pillar 1: Unified Consciousness</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <ProjectConsciousness knowledge={props.knowledge} />
      </div>
      <div className="border-t border-slate-700">
        <CommandCenter 
          chatHistory={props.chatHistory}
          onSendMessage={props.onSendMessage}
          loadingState={props.loadingState}
          userInput={props.userInput}
          setUserInput={props.setUserInput}
        />
      </div>
    </div>
  );
};

export default AgentCore;
