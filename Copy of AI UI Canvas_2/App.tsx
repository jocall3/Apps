
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UIObject, Tool, Page, AppComponent } from './types';
import Toolbar from './components/Toolbar';
import Canvas from './components/Canvas';
import InspectorPanel from './components/InspectorPanel';
import PreviewWindow from './components/PreviewWindow';
import PageManager from './components/PageManager';
import WorkflowView from './components/WorkflowView';
import CodeView from './components/CodeView';
import ChatView from './components/ChatView';
import { generateCodeForObject, generateMultiPageApp, generateTheme, generateInteractiveWidget, generateStatefulLogic, generateComponentsForPage } from './services/geminiService';
import { ArrowDownTrayIcon, WandIcon, ClipboardIcon, CheckIcon, SwatchIcon, ComputerDesktopIcon, DeviceTabletIcon, DevicePhoneMobileIcon, PuzzlePieceIcon, LinkIcon, WorkflowIcon, PaintBrushIcon, Bars3Icon, CodeBracketSquareIcon, ChatBubbleOvalLeftEllipsisIcon } from './components/icons/EditorIcons';

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

type PreviewMode = 'desktop' | 'tablet' | 'mobile';
type Difficulty = 'Easy' | 'Medium' | 'Hard';
type ViewMode = 'DESIGN' | 'WORKFLOW';
type MainView = 'DESIGN' | 'CODE' | 'PREVIEW' | 'CHAT';

const initialPage: Page = {
  id: generateId(),
  name: 'Page 1',
  objects: [],
  x: 50,
  y: 50,
};

// Link Components Panel
const LinkComponentsPanel: React.FC<{
  linkedObjects: UIObject[];
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
  onClear: () => void;
}> = ({ linkedObjects, onGenerate, isGenerating, onClear }) => {
  const [prompt, setPrompt] = useState('');
  const handleSubmit = () => { if (prompt && !isGenerating) onGenerate(prompt); };

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-gray-800 rounded-lg shadow-2xl p-4 w-full max-w-2xl z-20 border border-gray-700 flex flex-col space-y-3">
        <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg flex items-center gap-2"><LinkIcon className="w-5 h-5 text-emerald-400" />Link Components ({linkedObjects.length})</h3>
            <button onClick={onClear} className="text-gray-400 hover:text-white text-sm">Clear Selection</button>
        </div>
        <p className="text-xs text-gray-400">Selected IDs: {linkedObjects.map(o => `#${o.id}`).join(', ')}</p>
        <div className="flex items-center space-x-2">
            <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe interaction, e.g., 'On button click, show input text in the paragraph'"
                className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                disabled={isGenerating}
            />
            <button onClick={handleSubmit} disabled={!prompt || isGenerating} className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-900 disabled:cursor-not-allowed rounded-md transition-colors">{isGenerating ? 'Linking...' : 'Link'}</button>
        </div>
    </div>
  );
};

// Generate Widget Modal
const GenerateWidgetModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string, difficulty: Difficulty) => void;
  isGenerating: boolean;
}> = ({ isOpen, onClose, onGenerate, isGenerating }) => {
  const [prompt, setPrompt] = useState('a button that when you click it, math equations start flying everywhere. When I click the correct equation out of hundreds, I get a point.');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  if (!isOpen) return null;
  const handleSubmit = () => { if (prompt && !isGenerating) onGenerate(prompt, difficulty); };
  return (
    <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700"><h2 className="text-xl font-bold flex items-center gap-2"><PuzzlePieceIcon className="w-6 h-6 text-green-400" />Generate Interactive AI Widget</h2><p className="text-sm text-gray-400 mt-1">Describe a game or functional widget. The AI will generate the code to make it work.</p></div>
        <div className="p-6 space-y-4">
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g., A quiz game about space facts" className="w-full h-32 bg-gray-900 border border-gray-600 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" disabled={isGenerating}/>
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Difficulty Level</label>
                <div className="flex space-x-2">
                    {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => (
                        <button key={d} onClick={() => setDifficulty(d)} className={`flex-1 px-4 py-2 text-sm font-semibold rounded-md transition-colors ${difficulty === d ? 'bg-green-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>{d}</button>
                    ))}
                </div>
            </div>
        </div>
        <div className="px-6 py-4 bg-gray-800/50 border-t border-gray-700 flex justify-end space-x-3 rounded-b-lg"><button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors">Cancel</button><button onClick={handleSubmit} disabled={!prompt || isGenerating} className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-900 disabled:cursor-not-allowed rounded-md transition-colors">{isGenerating ? 'Generating...' : 'Create Widget'}</button></div>
      </div>
    </div>
  );
};

// Generate App UI Modal
const GenerateAppModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
}> = ({ isOpen, onClose, onGenerate, isGenerating }) => {
  const [prompt, setPrompt] = useState('');
  if (!isOpen) return null;
  const handleSubmit = () => { if (prompt && !isGenerating) onGenerate(prompt); };
  return (
    <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700"><h2 className="text-xl font-bold">Generate App with AI</h2><p className="text-sm text-gray-400 mt-1">Describe the app you want to create, e.g., "a login page for a space travel app that goes to a dashboard".</p></div>
        <div className="p-6"><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Enter your app description..." className="w-full h-32 bg-gray-900 border border-gray-600 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" disabled={isGenerating}/></div>
        <div className="px-6 py-4 bg-gray-800/50 border-t border-gray-700 flex justify-end space-x-3 rounded-b-lg"><button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors">Cancel</button><button onClick={handleSubmit} disabled={!prompt || isGenerating} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:cursor-not-allowed rounded-md transition-colors">{isGenerating ? 'Generating...' : 'Generate'}</button></div>
      </div>
    </div>
  );
};

// Generate Theme Modal
const ThemeModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
}> = ({ isOpen, onClose, onGenerate, isGenerating }) => {
  const [prompt, setPrompt] = useState('');
  if (!isOpen) return null;
  const handleSubmit = () => { if (prompt && !isGenerating) onGenerate(prompt); };
  return (
    <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700"><h2 className="text-xl font-bold">Generate App Theme with AI</h2><p className="text-sm text-gray-400 mt-1">Describe the theme, e.g., "a dark cyberpunk theme with neon pink accents".</p></div>
        <div className="p-6"><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Enter your theme description..." className="w-full h-32 bg-gray-900 border border-gray-600 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" disabled={isGenerating}/></div>
        <div className="px-6 py-4 bg-gray-800/50 border-t border-gray-700 flex justify-end space-x-3 rounded-b-lg"><button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors">Cancel</button><button onClick={handleSubmit} disabled={!prompt || isGenerating} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:cursor-not-allowed rounded-md transition-colors">{isGenerating ? 'Generating...' : 'Generate Theme'}</button></div>
      </div>
    </div>
  );
};

// Export Code Modal
const ExportCodeModal: React.FC<{ isOpen: boolean; onClose: () => void; pages: Page[], globalJs: string }> = ({ isOpen, onClose, pages, globalJs }) => {
  const [copied, setCopied] = useState<'html' | 'css' | 'js' | null>(null);
  if (!isOpen) return null;
  const handleCopy = (text: string, type: 'html'|'css'|'js') => { navigator.clipboard.writeText(text); setCopied(type); setTimeout(() => setCopied(null), 2000); };
  
  const allObjects = pages.flatMap(p => p.objects);
  const html = pages.map(page => `<!-- Page: ${page.name} -->\n<div id="page-${page.id}" class="page-container">\n${page.objects.map(obj => `  <div id="${obj.id}" class="absolute" style="left: ${obj.x}px; top: ${obj.y}px; width: ${obj.width}px; height: ${obj.height}px;">\n    ${obj.code.html.replace(/\n/g, '\n    ')}\n  </div>`).join('\n')}\n</div>`).join('\n\n');
  const css = allObjects.map(obj => `#${obj.id} {\n  ${obj.code.css.replace(/\n/g, '\n  ')}\n}`).join('\n\n') + '\n\n' + allObjects.map(o => o.animationCss).filter(Boolean).join('\n\n');
  const individualJs = allObjects.map(obj => `  // --- Script for ${obj.id} ---\n  (function() {\n    try {\n      const ID = "${obj.id}";\n      const element = document.getElementById(ID);\n      ${obj.code.js.replace(/\n/g, '\n      ')}\n    } catch(e) { console.error('Error in script for ${obj.id}:', e); }\n  })();`).join('\n\n');
  const js = `document.addEventListener('DOMContentLoaded', () => {\n${individualJs}\n\n// --- Global State and Logic ---\n${globalJs}\n});`;
  const CodeBlock: React.FC<{lang: 'html'|'css'|'js', code: string}> = ({ lang, code }) => (
    <div className="relative bg-gray-900 rounded-md"><button onClick={() => handleCopy(code, lang)} className="absolute top-2 right-2 p-1.5 bg-gray-700 hover:bg-gray-600 rounded-md">{copied === lang ? <CheckIcon className="w-4 h-4 text-green-400"/> : <ClipboardIcon className="w-4 h-4" />}</button><pre className="p-4 text-sm text-green-300 font-mono overflow-auto max-h-60 rounded-md"><code className={`language-${lang}`}>{code}</code></pre></div>
  );
  return (
    <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}><div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl border border-gray-700" onClick={e => e.stopPropagation()}><div className="p-6 border-b border-gray-700 flex justify-between items-center"><h2 className="text-xl font-bold">Export Full Code</h2><button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button></div><div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto"><div><h3 className="text-lg font-semibold mb-2">HTML</h3><CodeBlock lang="html" code={html} /></div><div><h3 className="text-lg font-semibold mb-2">CSS</h3><CodeBlock lang="css" code={css} /></div><div><h3 className="text-lg font-semibold mb-2">JavaScript</h3><CodeBlock lang="js" code={js} /></div></div></div></div>
  );
};

const App: React.FC = () => {
  const [pages, setPages] = useState<Page[]>([initialPage]);
  const [activePageId, setActivePageId] = useState<string | null>(initialPage.id);
  const [activeTool, setActiveTool] = useState<Tool>(Tool.RECTANGLE);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isWidgetModalOpen, setIsWidgetModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [globalThemeCss, setGlobalThemeCss] = useState('');
  const [globalJs, setGlobalJs] = useState('');
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [widgetRequest, setWidgetRequest] = useState<Omit<UIObject, 'id' | 'code' | 'backgroundImage' | 'linkToPageId' | 'animationCss'> | null>(null);
  const [linkingObjectIds, setLinkingObjectIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('DESIGN');
  const [mainView, setMainView] = useState<MainView>('DESIGN');
  const [isInitialized, setIsInitialized] = useState(false);

  const activePage = pages.find(p => p.id === activePageId);
  
  const updateObject = useCallback((objectId: string, updates: Partial<UIObject>) => {
    setPages(prev => prev.map(page => ({
        ...page,
        objects: page.objects.map(obj => obj.id === objectId ? { ...obj, ...updates } : obj)
    })));
  }, []);

  useEffect(() => {
    // Only run once on mount if the canvas is ready and the first page is empty.
    if (isInitialized || !canvasContainerRef.current || (pages.length > 0 && pages[0].objects.length > 0)) {
        return;
    }

    const initializeApp = async () => {
        setIsInitialized(true); // Prevent from running again
        
        const canvasWidth = canvasContainerRef.current!.offsetWidth;
        const canvasHeight = canvasContainerRef.current!.offsetHeight;
        
        // Define the shape and position for the welcome component
        const welcomeObjectShape: Omit<UIObject, 'id' | 'code' | 'backgroundImage' | 'linkToPageId' | 'animationCss'> = {
            tool: Tool.RECTANGLE,
            x: canvasWidth * 0.25,
            y: canvasHeight * 0.25,
            width: canvasWidth * 0.5,
            height: canvasHeight * 0.4,
        };

        const newId = generateId();
        const placeholderObject: UIObject = { ...welcomeObjectShape, id: newId, code: { html: '', css: '', js: '', data: '' }, generating: true };
        
        // Add the placeholder object to the first page
        setPages(prevPages => {
            const updatedPages = [...prevPages];
            if (updatedPages.length > 0) {
                updatedPages[0] = { ...updatedPages[0], objects: [placeholderObject] };
            }
            return updatedPages;
        });
        setSelectedObjectId(newId);

        // Generate the actual code for the component with a descriptive prompt
        const generatedCode = await generateCodeForObject(welcomeObjectShape, "A friendly welcome message for a new user in a UI design app. Include a title like 'Welcome to AI UI Canvas!' and a brief, encouraging explanation of what the app does (draw shapes, describe UI, and AI builds it). Style it with a nice gradient background, clean typography, and a subtle shadow.");
        
        // Update the object with the generated code
        updateObject(newId, { code: { ...placeholderObject.code, ...generatedCode }, generating: false });
    };

    // The canvas ref needs a moment after mount to have its dimensions calculated.
    const timeoutId = setTimeout(initializeApp, 100);

    return () => clearTimeout(timeoutId);
  }, [isInitialized, pages, updateObject]);

  useEffect(() => {
    if (activeTool !== Tool.LINK) {
      setLinkingObjectIds([]);
    }
  }, [activeTool]);

  const updatePage = useCallback((pageId: string, updates: Partial<Page>) => {
    setPages(prev => prev.map(p => p.id === pageId ? { ...p, ...updates } : p));
  }, []);

  const addObjectToPage = useCallback((pageId: string, object: UIObject) => {
    updatePage(pageId, { objects: [...(pages.find(p=>p.id === pageId)?.objects || []), object] });
  }, [pages, updatePage]);

  const handleObjectDrawn = useCallback(async (drawnObject: Omit<UIObject, 'id' | 'code' | 'backgroundImage' | 'linkToPageId' | 'animationCss'>) => {
    if (!activePageId) return;
    if (drawnObject.tool === Tool.WIDGET) {
        setWidgetRequest(drawnObject);
        setIsWidgetModalOpen(true);
        return;
    }

    const newId = generateId();
    const placeholderObject: UIObject = { ...drawnObject, id: newId, code: { html: '', css: '', js: '', data: '' }, generating: true };
    addObjectToPage(activePageId, placeholderObject);
    setSelectedObjectId(newId);

    const generatedCode = await generateCodeForObject(drawnObject);
    updateObject(newId, { code: { ...placeholderObject.code, ...generatedCode }, generating: false });
  }, [activePageId, addObjectToPage, updateObject]);
  
  const toggleLinkingObjectId = (id: string) => {
    setLinkingObjectIds(prev => prev.includes(id) ? prev.filter(oid => oid !== id) : [...prev, id]);
  };

  const handleGenerateApp = async (prompt: string) => {
    setIsGenerating(true);
    setPages([]);
    setSelectedObjectId(null);
    setGlobalJs('');
    const canvasContainer = canvasContainerRef.current;
    if (!canvasContainer) { setIsGenerating(false); return; }
    
    const { offsetWidth: canvasWidth, offsetHeight: canvasHeight } = canvasContainer;
    const result = await generateMultiPageApp(prompt);
    
    if (result.pages.length === 0) {
        setIsGenerating(false);
        setIsGenerateModalOpen(false);
        setPages([initialPage]);
        setActivePageId(initialPage.id);
        return;
    }

    const componentToPageMap = new Map<string, string>();
    const allGeneratedObjects = new Map<string, UIObject>();

    const newPages: Page[] = result.pages.map((p, i) => {
        const newPageId = p.id || generateId();
        const pageObjects: UIObject[] = (p.components || []).map(comp => {
            const newId = comp.id || generateId();
            componentToPageMap.set(newId, newPageId);
            const newObj: UIObject = {
                id: newId,
                tool: comp.tool,
                x: (comp.x / 100) * canvasWidth,
                y: (comp.y / 100) * canvasHeight,
                width: (comp.width / 100) * canvasWidth,
                height: (comp.height / 100) * canvasHeight,
                code: { html: '', css: '', js: '', data: '' },
                generating: true
            };
            allGeneratedObjects.set(newId, newObj);
            return newObj;
        });
        return { id: newPageId, name: p.name, objects: pageObjects, x: 50 + i * 220, y: 50 };
    });

    setPages(newPages);
    setActivePageId(newPages[0]?.id || null);
    setIsGenerateModalOpen(false);
    setViewMode('WORKFLOW');
    setMainView('DESIGN');

    result.connections.forEach(conn => {
        const sourceObj = allGeneratedObjects.get(conn.sourceComponentId);
        if (sourceObj) {
            updateObject(sourceObj.id, { linkToPageId: conn.targetPageId });
        }
    });

    const codeGenPromises = Array.from(allGeneratedObjects.values()).map(async (obj) => {
        const { id, code, generating, ...drawnObject } = obj;
        const pageData = result.pages.find(p => p.id === componentToPageMap.get(id));
        const compData = pageData?.components.find(c => c.id === id);
        const generatedCode = await generateCodeForObject(drawnObject, compData?.description);
        updateObject(id, { code: { ...obj.code, ...generatedCode }, generating: false });
    });
    
    await Promise.all(codeGenPromises);
    setIsGenerating(false);
  };
  
  const handleGenerateWidget = async (prompt: string, difficulty: Difficulty) => {
    if (!widgetRequest || !activePageId) return;
    setIsGenerating(true);
    setIsWidgetModalOpen(false);
    const newId = generateId();
    const placeholderObject: UIObject = { ...widgetRequest, id: newId, code: { html: '', css: '', js: '', data: '' }, generating: true };
    addObjectToPage(activePageId, placeholderObject);
    setSelectedObjectId(newId);
    const generatedCode = await generateInteractiveWidget(prompt, difficulty);
    updateObject(newId, { code: { ...placeholderObject.code, ...generatedCode }, generating: false });
    setWidgetRequest(null);
    setIsGenerating(false);
  };

  const handleGenerateTheme = async (prompt: string) => {
    setIsGenerating(true);
    const themeCss = await generateTheme(prompt);
    setGlobalThemeCss(themeCss);
    setIsThemeModalOpen(false);
    setIsGenerating(false);
  };
  
  const handleGenerateLink = async (prompt: string) => {
    if (!activePage) return;
    setIsGenerating(true);
    const linkedObjects = activePage.objects.filter(o => linkingObjectIds.includes(o.id));
    const logic = await generateStatefulLogic(linkedObjects, prompt);
    setGlobalJs(prev => prev + '\n\n' + `// Logic for linking on page ${activePage.name}: ${linkedObjects.map(o=>o.id).join(', ')}\n` + logic);
    setLinkingObjectIds([]);
    setIsGenerating(false);
    setActiveTool(Tool.SELECT);
  };

  const handleGenerateFromChat = async (prompt: string) => {
      if (!activePageId) {
        alert("Please select a page first.");
        return;
      }
      const canvasContainer = canvasContainerRef.current;
      if (!canvasContainer) return;
      
      const { offsetWidth: canvasWidth, offsetHeight: canvasHeight } = canvasContainer;
      const components = await generateComponentsForPage(prompt);

      const newObjects: UIObject[] = components.map(comp => {
        const newId = comp.id || generateId();
        return {
          id: newId,
          tool: comp.tool,
          x: (comp.x / 100) * canvasWidth,
          y: (comp.y / 100) * canvasHeight,
          width: (comp.width / 100) * canvasWidth,
          height: (comp.height / 100) * canvasHeight,
          code: { html: '', css: '', js: '', data: '' },
          generating: true,
        };
      });

      setPages(prev => prev.map(p => p.id === activePageId ? {...p, objects: [...p.objects, ...newObjects]} : p));
      setMainView('DESIGN');

      const codeGenPromises = newObjects.map(async (obj) => {
        const compData = components.find(c => c.id === obj.id);
        const { id, code, generating, ...drawnObject } = obj;
        const generatedCode = await generateCodeForObject(drawnObject, compData?.description);
        updateObject(id, { code: { ...obj.code, ...generatedCode }, generating: false });
    });

    await Promise.all(codeGenPromises);
  };


  const selectedObject = activePage?.objects.find(obj => obj.id === selectedObjectId) || null;
  const previewWidths: Record<PreviewMode, string> = { desktop: '100%', tablet: '768px', mobile: '375px' };

  const mainViews: { id: MainView; name: string, icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { id: 'DESIGN', name: 'Design', icon: PaintBrushIcon },
    { id: 'CHAT', name: 'Chat', icon: ChatBubbleOvalLeftEllipsisIcon },
    { id: 'CODE', name: 'Code', icon: CodeBracketSquareIcon },
    { id: 'PREVIEW', name: 'Preview', icon: ComputerDesktopIcon },
  ];

  const renderMainView = () => {
    switch(mainView) {
      case 'DESIGN':
        return (
          <div className="flex-grow flex relative overflow-hidden">
            <div className="w-60 hidden md:block"><PageManager pages={pages} setPages={setPages} activePageId={activePageId} setActivePageId={setActivePageId} /></div>
            <div className="flex-grow flex flex-col relative overflow-y-auto">
              <Toolbar activeTool={activeTool} setActiveTool={setActiveTool} />
              {linkingObjectIds.length > 1 && ( <LinkComponentsPanel linkedObjects={activePage?.objects.filter(o => linkingObjectIds.includes(o.id)) || []} onGenerate={handleGenerateLink} isGenerating={isGenerating} onClear={() => setLinkingObjectIds([])} /> )}
              <div className="flex-grow p-4 grid grid-rows-2 gap-4">
                  <div className="min-h-[300px]" ref={canvasContainerRef}><Canvas objects={activePage?.objects || []} activeTool={activeTool} selectedObjectId={selectedObjectId} setSelectedObjectId={setSelectedObjectId} onObjectDrawn={handleObjectDrawn} canvasContainerRef={canvasContainerRef} linkingObjectIds={linkingObjectIds} toggleLinkingObjectId={toggleLinkingObjectId} /></div>
                  <div className="min-h-[300px] flex flex-col"><h2 className="text-lg font-semibold mb-2 text-gray-300">Live Preview</h2><div className="flex-grow min-h-0"><PreviewWindow pages={pages} activePageId={activePageId} globalThemeCss={globalThemeCss} previewWidth="100%" globalJs={globalJs}/></div></div>
              </div>
            </div>
            <div className="w-1/3 lg:w-1/4 hidden md:block"><InspectorPanel selectedObject={selectedObject} updateObject={updateObject} pages={pages} activePageId={activePageId} /></div>
          </div>
        );
      case 'CODE':
        return <CodeView activePage={activePage} globalThemeCss={globalThemeCss} globalJs={globalJs} />;
      case 'PREVIEW':
        return <PreviewWindow pages={pages} activePageId={activePageId} globalThemeCss={globalThemeCss} previewWidth={previewWidths['desktop']} globalJs={globalJs} />;
      case 'CHAT':
        return <ChatView onGenerate={handleGenerateFromChat} />;
      default:
        return null;
    }
  }


  return (
    <div className="h-screen w-screen bg-gray-900 flex flex-col overflow-hidden">
      <header className="flex-shrink-0 bg-gray-800 border-b border-gray-700 p-3 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3"><h1 className="text-xl font-bold">AI UI Canvas</h1></div>
        
        <div className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center bg-gray-900/50 rounded-lg p-1 border border-gray-700">
            {mainViews.map(v => (
                 <button key={v.id} onClick={() => setMainView(v.id)} title={v.name} className={`px-3 py-1.5 rounded-md transition-colors text-sm font-semibold flex items-center gap-1.5 ${mainView === v.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                    <v.icon className="w-5 h-5"/> {v.name}
                 </button>
            ))}
        </div>
        
        <div className="flex items-center space-x-2">
            <button onClick={() => setViewMode(v => v === 'DESIGN' ? 'WORKFLOW' : 'DESIGN')} title="Toggle Workflow View" className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors text-sm font-semibold bg-gray-700 hover:bg-gray-600">
                <WorkflowIcon className="w-5 h-5"/> <span>{viewMode === 'DESIGN' ? 'Workflow' : 'Design'}</span>
            </button>
            <div className="hidden md:block w-px h-6 bg-gray-700 mx-1"></div>
            <button onClick={() => setIsThemeModalOpen(true)} className="hidden md:flex items-center space-x-2 px-3 py-1.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"><SwatchIcon className="w-4 h-4"/><span>Theme</span></button>
            <button onClick={() => setIsGenerateModalOpen(true)} className="hidden md:flex items-center space-x-2 px-3 py-1.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 rounded-md transition-colors"><WandIcon className="w-4 h-4"/><span>App</span></button>
            <button onClick={() => setIsExportModalOpen(true)} className="hidden md:flex items-center space-x-2 px-3 py-1.5 text-sm font-semibold bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"><ArrowDownTrayIcon className="w-4 h-4"/><span>Export</span></button>
        </div>
      </header>

      <main className="flex-grow flex relative overflow-hidden">
        {viewMode === 'DESIGN' ? renderMainView() : <WorkflowView pages={pages} setPages={setPages} setActivePageId={setActivePageId} setViewMode={setViewMode} />}
      </main>

      {/* Mobile Bottom Nav */}
      <footer className="md:hidden flex-shrink-0 bg-gray-800 border-t border-gray-700 p-1 z-30 flex items-center justify-around">
        {mainViews.map(v => (
            <button key={v.id} onClick={() => setMainView(v.id)} title={v.name} className={`p-2 rounded-md transition-colors flex-grow flex flex-col items-center justify-center text-xs ${mainView === v.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                <v.icon className="w-5 h-5 mb-0.5"/> {v.name}
            </button>
        ))}
      </footer>

      <GenerateAppModal isOpen={isGenerateModalOpen} onClose={() => setIsGenerateModalOpen(false)} onGenerate={handleGenerateApp} isGenerating={isGenerating} />
      <GenerateWidgetModal isOpen={isWidgetModalOpen} onClose={() => setIsWidgetModalOpen(false)} onGenerate={handleGenerateWidget} isGenerating={isGenerating} />
      <ThemeModal isOpen={isThemeModalOpen} onClose={() => setIsThemeModalOpen(false)} onGenerate={handleGenerateTheme} isGenerating={isGenerating} />
      <ExportCodeModal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} pages={pages} globalJs={globalJs}/>
    </div>
  );
};

export default App;
