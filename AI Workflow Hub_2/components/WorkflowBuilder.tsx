
import React, { useState } from 'react';
import { summarizeText, translateText } from '../services/geminiService';
import { WorkflowStepStatus } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { CheckCircleIcon, DocumentTextIcon, GlobeAltIcon, PlayIcon } from './IconComponents';

interface Step {
  id: number;
  title: string;
  description: string;
  status: WorkflowStepStatus;
  output: string | null;
  icon: React.ReactNode;
}

const WorkflowBuilder: React.FC = () => {
  const initialSteps: Step[] = [
    { id: 1, title: 'Summarize Text', description: 'Condense the input text into a concise summary.', status: WorkflowStepStatus.Pending, output: null, icon: <DocumentTextIcon /> },
    { id: 2, title: 'Translate to Spanish', description: 'Translate the summary into Spanish.', status: WorkflowStepStatus.Pending, output: null, icon: <GlobeAltIcon /> },
  ];

  const [inputText, setInputText] = useState('');
  const [steps, setSteps] = useState<Step[]>(initialSteps);
  const [isProcessing, setIsProcessing] = useState(false);

  const updateStep = (id: number, newStatus: WorkflowStepStatus, output: string | null = null) => {
    setSteps(prevSteps => prevSteps.map(step => 
      step.id === id ? { ...step, status: newStatus, output: output !== null ? output : step.output } : step
    ));
  };

  const runWorkflow = async () => {
    if (!inputText.trim() || isProcessing) return;

    setIsProcessing(true);
    setSteps(initialSteps); // Reset steps
    let currentInput = inputText;

    // Step 1: Summarize
    updateStep(1, WorkflowStepStatus.InProgress);
    try {
      const summary = await summarizeText(currentInput);
      updateStep(1, WorkflowStepStatus.Completed, summary);
      currentInput = summary;
    } catch (e) {
      updateStep(1, WorkflowStepStatus.Failed, "Summarization failed.");
      setIsProcessing(false);
      return;
    }
    
    // Step 2: Translate
    updateStep(2, WorkflowStepStatus.InProgress);
    try {
      const translation = await translateText(currentInput, 'Spanish');
      updateStep(2, WorkflowStepStatus.Completed, translation);
    } catch (e) {
      updateStep(2, WorkflowStepStatus.Failed, "Translation failed.");
    }

    setIsProcessing(false);
  };
  
  const getStatusIndicator = (status: WorkflowStepStatus) => {
      switch (status) {
          case WorkflowStepStatus.Pending:
              return <div className="w-4 h-4 rounded-full bg-gray-600 border-2 border-gray-500"></div>;
          case WorkflowStepStatus.InProgress:
              return <LoadingSpinner size="small" />;
          case WorkflowStepStatus.Completed:
              return <CheckCircleIcon className="w-5 h-5 text-green-400" />;
          case WorkflowStepStatus.Failed:
              return <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-400"></div>;
      }
  }

  return (
    <div className="h-full flex flex-col gap-6 p-2">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-300">AI Workflow Demo</h2>
        <p className="text-gray-400 mt-1">Chain AI tasks together. This demo will summarize text, then translate it.</p>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-gray-300">Input</h3>
            <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Start by pasting your text here..."
                className="flex-1 w-full p-4 bg-gray-800 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none text-gray-300"
                disabled={isProcessing}
            />
            <button
                onClick={runWorkflow}
                disabled={isProcessing || !inputText.trim()}
                className="w-full flex justify-center items-center gap-2 px-6 py-3 bg-cyan-500 text-white font-semibold rounded-lg shadow-md hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200"
            >
                <PlayIcon />
                {isProcessing ? 'Processing...' : 'Run Workflow'}
            </button>
        </div>

        <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-gray-300">Workflow Steps & Output</h3>
            <div className="space-y-4 p-4 bg-gray-800 rounded-lg border border-gray-700 h-full">
                {steps.map((step) => (
                    <div key={step.id}>
                        <div className="flex items-center gap-4">
                            <div className="flex-shrink-0 w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">{step.icon}</div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-300">{step.title}</h4>
                                <p className="text-sm text-gray-400">{step.description}</p>
                            </div>
                            <div className="flex-shrink-0">{getStatusIndicator(step.status)}</div>
                        </div>
                        {step.output && (
                           <div className="mt-2 ml-14 p-3 bg-gray-700/50 rounded-md text-sm text-gray-400 border-l-2 border-cyan-500">
                             <p className="whitespace-pre-wrap">{step.output}</p>
                           </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowBuilder;
