import React, { useState, useCallback, useMemo } from 'react';
import { FileData, GraphNode, GraphLink, AnalysisData } from './types';
import Header from './components/Header';
import GraphCanvas from './components/GraphCanvas';
import EditorPanel from './components/EditorPanel';
import { analyzeCodeWithGemini } from './services/geminiService';
import { UploadIcon } from './components/icons';

const App: React.FC = () => {
    const [files, setFiles] = useState<FileData[]>([]);
    const [nodes, setNodes] = useState<GraphNode[]>([]);
    const [links, setLinks] = useState<GraphLink[]>([]);
    const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const [isPanelOpen, setIsPanelOpen] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const uploadedFiles = event.target.files;
        if (!uploadedFiles) return;

        const filePromises: Promise<FileData>[] = Array.from(uploadedFiles).map(file => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const content = e.target?.result as string;
                    const id = `file-${file.name}-${new Date().getTime()}`;
                    resolve({ id, name: file.name, content });
                };
                reader.onerror = reject;
                reader.readAsText(file);
            });
        });

        Promise.all(filePromises).then(newFilesData => {
            setFiles(newFilesData);
            const newNodes = newFilesData.map(f => ({ id: f.id, name: f.name }));
            setNodes(newNodes);
            setLinks([]); // Reset links on new upload
            setSelectedFileId(null);
            setIsPanelOpen(false);
            setError(null);
        }).catch(err => {
            console.error("Error reading files:", err);
            setError("Could not read the uploaded files. Please ensure they are text files.");
        });
    };

    const handleNodeClick = useCallback((nodeId: string) => {
        setSelectedFileId(nodeId);
        setAnalysis(null);
        setIsPanelOpen(true);
    }, []);

    const handleAnalyze = async () => {
        if (!selectedFileId) return;

        const file = files.find(f => f.id === selectedFileId);
        if (!file) return;

        setIsAnalyzing(true);
        setError(null);
        setAnalysis(null);

        try {
            const result = await analyzeCodeWithGemini(file.name, file.content);
            setAnalysis(result);

            // Create links based on dependencies
            if (result.dependencies && result.dependencies.length > 0) {
                const newLinks: GraphLink[] = [];
                result.dependencies.forEach(depName => {
                    const targetNode = nodes.find(n => n.name === depName);
                    if (targetNode) {
                        newLinks.push({
                            source: selectedFileId,
                            target: targetNode.id
                        });
                    }
                });

                // Avoid adding duplicate links
                setLinks(prevLinks => {
                    const get_id = (d: string | GraphNode) => (typeof d === 'string' || d instanceof String) ? d : (d as GraphNode).id;
                    const existingLinks = new Set(prevLinks.map(l => `${get_id(l.source)}-${get_id(l.target)}`));
                    const filteredNewLinks = newLinks.filter(l => !existingLinks.has(`${l.source}-${l.target}`));
                    return [...prevLinks, ...filteredNewLinks];
                });
            }
        } catch (err) {
            console.error("Error analyzing code:", err);
            setError("Failed to analyze code. The AI model may be unavailable or the request failed.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const selectedFile = useMemo(() => {
        return files.find(f => f.id === selectedFileId) || null;
    }, [selectedFileId, files]);

    return (
        <div className="flex flex-col h-screen bg-slate-900 text-slate-200 overflow-hidden">
            <Header onFileUpload={handleFileUpload} />
            <main className="flex-grow flex relative">
                {error && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500/90 text-white p-3 rounded-lg shadow-lg z-50">
                        <p>{error}</p>
                        <button onClick={() => setError(null)} className="absolute top-1 right-2 font-bold">x</button>
                    </div>
                )}

                {nodes.length > 0 ? (
                    <GraphCanvas
                        nodes={nodes}
                        links={links}
                        onNodeClick={handleNodeClick}
                        selectedNodeId={selectedFileId}
                    />
                ) : (
                    <div className="w-full h-full flex flex-col justify-center items-center text-slate-500">
                         <UploadIcon className="w-24 h-24 mb-4" />
                        <h2 className="text-2xl font-bold">Visualize Your Code</h2>
                        <p className="mt-2 text-lg">Upload your project files to begin.</p>
                    </div>
                )}
                
                <EditorPanel 
                    isOpen={isPanelOpen}
                    onClose={() => setIsPanelOpen(false)}
                    file={selectedFile}
                    analysis={analysis}
                    isLoading={isAnalyzing}
                    onAnalyze={handleAnalyze}
                />
            </main>
        </div>
    );
};

export default App;
