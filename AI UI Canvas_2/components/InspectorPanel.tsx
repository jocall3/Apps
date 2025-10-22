import React, { useState, useEffect } from 'react';
import { UIObject, Page } from '../types';
import { refineCodeWithAI, generateImage, generateAnimation } from '../services/geminiService';
import { SparklesIcon, CodeBracketIcon, PaintBrushIcon, BoltIcon, CircleStackIcon, PhotoIcon, FilmIcon, LinkIcon as ActionIcon } from './icons/EditorIcons';

interface InspectorPanelProps {
  selectedObject: UIObject | null;
  updateObject: (id: string, updates: Partial<UIObject>) => void;
  pages: Page[];
  activePageId: string | null;
}

type Tab = 'html' | 'css' | 'js' | 'data' | 'image' | 'animate' | 'actions';

const CodeEditor: React.FC<{
  language: Tab;
  code: string;
  onChange: (newCode: string) => void;
  onRefine: (prompt: string) => Promise<void>;
}> = ({ language, code, onChange, onRefine }) => {
  const [prompt, setPrompt] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  const handleRefine = async () => {
    if (!prompt) return;
    setIsRefining(true);
    await onRefine(prompt);
    setIsRefining(false);
    setPrompt('');
  };

  return (
    <div className="h-full flex flex-col bg-gray-800 rounded-b-lg">
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        className="flex-grow bg-gray-900 font-mono text-sm p-3 resize-none w-full text-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        spellCheck="false"
      />
      <div className="p-2 border-t border-gray-700 flex items-center space-x-2">
        <SparklesIcon className="w-5 h-5 text-purple-400" />
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={`Refine ${language.toUpperCase()} with AI...`}
          className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          onKeyDown={(e) => e.key === 'Enter' && handleRefine()}
          disabled={isRefining}
        />
        <button
          onClick={handleRefine}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-md text-sm font-semibold transition-colors"
          disabled={isRefining || !prompt}
        >
          {isRefining ? '...' : 'Go'}
        </button>
      </div>
    </div>
  );
};

const ImageGenerator: React.FC<{ selectedObject: UIObject; updateObject: (id: string, updates: Partial<UIObject>) => void; }> = ({ selectedObject, updateObject }) => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    
    const handleGenerate = async () => {
        if (!prompt) return;
        setIsGenerating(true);
        try {
            const aspectRatio = selectedObject.width > selectedObject.height ? '16:9' : (selectedObject.height > selectedObject.width ? '9:16' : '1:1');
            const imageUrl = await generateImage(prompt, aspectRatio);
            updateObject(selectedObject.id, { backgroundImage: imageUrl });
        } catch (error) {
            console.error("Failed to generate image", error);
        }
        setIsGenerating(false);
        setPrompt('');
    };

    return (
        <div className="h-full flex flex-col bg-gray-800 rounded-b-lg">
            <div className="flex-grow bg-gray-900 p-3 flex items-center justify-center rounded-md">
                {selectedObject.backgroundImage ? (
                    <img src={selectedObject.backgroundImage} alt="Generated content" className="max-w-full max-h-full object-contain rounded-md" />
                ) : (
                    <div className="text-gray-500 text-center">
                        <PhotoIcon className="w-16 h-16 mx-auto mb-2" />
                        <p>No image generated for this object yet.</p>
                    </div>
                )}
            </div>
            <div className="p-2 border-t border-gray-700 flex items-center space-x-2">
                <SparklesIcon className="w-5 h-5 text-purple-400" />
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe an image to generate..."
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                    disabled={isGenerating}
                />
                <button
                    onClick={handleGenerate}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-md text-sm font-semibold transition-colors"
                    disabled={isGenerating || !prompt}
                >
                    {isGenerating ? '...' : 'Create'}
                </button>
            </div>
        </div>
    )
}

const AnimationGenerator: React.FC<{ selectedObject: UIObject; updateObject: (id: string, updates: Partial<UIObject>) => void; }> = ({ selectedObject, updateObject }) => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    
    const handleGenerate = async () => {
        if (!prompt) return;
        setIsGenerating(true);
        try {
            const { keyframes, animationProperties } = await generateAnimation(prompt);
            const newCss = `${selectedObject.code.css}\nanimation: ${animationProperties};`;
            updateObject(selectedObject.id, { 
                code: { ...selectedObject.code, css: newCss },
                animationCss: keyframes 
            });
        } catch (error) {
            console.error("Failed to generate animation", error);
        }
        setIsGenerating(false);
        setPrompt('');
    };

    return (
        <div className="h-full flex flex-col bg-gray-800 rounded-b-lg">
            <div className="flex-grow bg-gray-900 p-3 flex flex-col rounded-md space-y-2">
                <label className="text-sm font-medium text-gray-300">Generated @keyframes:</label>
                <textarea
                    readOnly
                    value={selectedObject.animationCss || '/* No animation generated yet. */'}
                    className="flex-grow bg-gray-950 font-mono text-xs p-2 resize-none w-full text-cyan-300 rounded-md focus:outline-none"
                    spellCheck="false"
                />
            </div>
            <div className="p-2 border-t border-gray-700 flex items-center space-x-2">
                <SparklesIcon className="w-5 h-5 text-purple-400" />
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., 'pulse on hover', 'slide in from left'"
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                    disabled={isGenerating}
                />
                <button
                    onClick={handleGenerate}
                    className="bg-teal-600 hover:bg-teal-700 disabled:bg-teal-900 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-md text-sm font-semibold transition-colors"
                    disabled={isGenerating || !prompt}
                >
                    {isGenerating ? '...' : 'Animate'}
                </button>
            </div>
        </div>
    )
}

const ActionPanel: React.FC<{ 
    selectedObject: UIObject; 
    updateObject: (id: string, updates: Partial<UIObject>) => void; 
    pages: Page[];
    activePageId: string | null;
}> = ({ selectedObject, updateObject, pages, activePageId }) => {

    const handleLinkChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const pageId = e.target.value;
        updateObject(selectedObject.id, { linkToPageId: pageId || undefined });
    };

    return (
        <div className="h-full flex flex-col bg-gray-800 rounded-b-lg p-4 space-y-4">
            <div>
                <label htmlFor="link-select" className="block text-sm font-medium text-gray-300 mb-2">
                    Navigate to Page on Click
                </label>
                <select 
                    id="link-select" 
                    value={selectedObject.linkToPageId || ''}
                    onChange={handleLinkChange}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">None</option>
                    {pages.filter(p => p.id !== activePageId).map(page => (
                        <option key={page.id} value={page.id}>{page.name}</option>
                    ))}
                </select>
            </div>
             <p className="text-xs text-gray-500">
                This will make the component navigate to the selected page when clicked in the preview.
             </p>
        </div>
    );
};


const InspectorPanel: React.FC<InspectorPanelProps> = ({ selectedObject, updateObject, pages, activePageId }) => {
  const [activeTab, setActiveTab] = useState<Tab>('html');

  useEffect(() => {
    if(activeTab === 'animate' || activeTab === 'image' || activeTab === 'actions') return;
    setActiveTab('html');
  }, [selectedObject?.id]);

  if (!selectedObject) {
    return (
      <div className="w-full h-full bg-gray-800 border-l border-gray-700 p-4 flex flex-col items-center justify-center text-gray-500">
        <SelectIcon className="w-12 h-12 mb-4" />
        <p className="text-center">Select an object on the canvas to inspect and edit its properties.</p>
      </div>
    );
  }

  const handleCodeChange = (language: Tab, newCode: string) => {
    updateObject(selectedObject.id, { code: { ...selectedObject.code, [language]: newCode }});
  };
  
  const handleAIRefine = async (language: Tab, prompt: string) => {
    const currentCode = selectedObject.code[language as keyof UIObject['code']];
    const newCode = await refineCodeWithAI(currentCode, language as 'html'|'css'|'js'|'data', prompt);
    updateObject(selectedObject.id, { code: { ...selectedObject.code, [language]: newCode } });
  };

  const tabs: { id: Tab; name: string, icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { id: 'html', name: 'HTML', icon: CodeBracketIcon },
    { id: 'css', name: 'CSS', icon: PaintBrushIcon },
    { id: 'js', name: 'JS', icon: BoltIcon },
    { id: 'data', name: 'Data', icon: CircleStackIcon },
    { id: 'actions', name: 'Actions', icon: ActionIcon },
    { id: 'image', name: 'Image', icon: PhotoIcon },
    { id: 'animate', name: 'Animate', icon: FilmIcon },
  ];

  const renderContent = () => {
    if (activeTab === 'image') {
        return <ImageGenerator selectedObject={selectedObject} updateObject={updateObject} />;
    }
    if (activeTab === 'animate') {
        return <AnimationGenerator selectedObject={selectedObject} updateObject={updateObject} />;
    }
    if (activeTab === 'actions') {
        return <ActionPanel selectedObject={selectedObject} updateObject={updateObject} pages={pages} activePageId={activePageId} />;
    }
    const codeLang = activeTab as 'html'|'css'|'js'|'data';
    return (
      <CodeEditor
        language={codeLang}
        code={selectedObject.code[codeLang] || ''}
        onChange={(newCode) => handleCodeChange(codeLang, newCode)}
        onRefine={(prompt) => handleAIRefine(codeLang, prompt)}
      />
    );
  }

  return (
    <div className="w-full h-full bg-gray-800 border-l border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-bold text-lg">Inspector</h3>
        <p className="text-sm text-gray-400">Object ID: <span className="font-mono text-xs bg-gray-700 px-1 py-0.5 rounded">{selectedObject.id}</span></p>
      </div>
      <div className="flex-shrink-0 border-b border-gray-700">
        <nav className="flex space-x-1 px-1" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`group inline-flex items-center py-2 px-2.5 border-b-2 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
              }`}
            >
              <tab.icon className="-ml-0.5 mr-1.5 h-5 w-5" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="flex-grow p-2">
         {renderContent()}
      </div>
    </div>
  );
};

const SelectIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672ZM12 2.25V4.5m5.834.166-1.591 1.591M21.75 12h-2.25m-7.5 0h7.5m-7.5 0-1.293 1.293M3.375 7.207 4.5 6.082m12.036 1.125L13.082 4.5m-8.158.166 1.591 1.591" />
  </svg>
);


export default InspectorPanel;