
import React, { useState, useEffect, useCallback } from 'react';
import { VirtualFile, ChatMessage, FileOperation } from './types';
import { getFileOperations } from './services/geminiService';
import { WelcomeScreen } from './components/WelcomeScreen';
import { FileExplorer } from './components/FileExplorer';
import { Editor } from './components/Editor';
import { ChatPanel } from './components/ChatPanel';

declare const JSZip: any;

const App: React.FC = () => {
  const [virtualFiles, setVirtualFiles] = useState<VirtualFile[] | null>(null);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (virtualFiles && virtualFiles.length > 0 && !selectedPath) {
      setSelectedPath(virtualFiles[0].path);
    }
     if (virtualFiles && virtualFiles.length === 0) {
      setSelectedPath(null);
    }
  }, [virtualFiles, selectedPath]);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.name.endsWith('.zip')) {
      setError('Please upload a valid .zip file.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const zip = await JSZip.loadAsync(file);
      const files: VirtualFile[] = [];
      for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
        // FIX: Cast zipEntry to 'any' to access the 'dir' property, as JSZip types are not available.
        if (!(zipEntry as any).dir) {
          const content = await (zipEntry as any).async('string');
          files.push({ path: relativePath, content });
        }
      }
      setVirtualFiles(files.sort((a, b) => a.path.localeCompare(b.path)));
      setMessages([{ role: 'model', text: `Successfully extracted ${files.length} files from ${file.name}. What would you like to do?` }]);
    } catch (e) {
      console.error(e);
      setError('Failed to process the zip file. It might be corrupted or in an unsupported format.');
      setVirtualFiles(null);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const resetState = useCallback(() => {
    setVirtualFiles(null);
    setSelectedPath(null);
    setMessages([]);
    setIsLoading(false);
    setError(null);
  }, []);

  const applyOperations = (operations: FileOperation[]) => {
    let updatedFiles = [...(virtualFiles || [])];
    operations.forEach(op => {
        try {
            switch(op.operation) {
                case 'CREATE':
                    if (!updatedFiles.some(f => f.path === op.path)) {
                        updatedFiles.push({ path: op.path, content: op.content || '' });
                    }
                    break;
                case 'UPDATE':
                    updatedFiles = updatedFiles.map(f => f.path === op.path ? { ...f, content: op.content || f.content } : f);
                    break;
                case 'DELETE':
                    updatedFiles = updatedFiles.filter(f => f.path !== op.path);
                    if (selectedPath === op.path) {
                        setSelectedPath(null);
                    }
                    break;
                case 'RENAME':
                    updatedFiles = updatedFiles.map(f => f.path === op.path ? { ...f, path: op.newPath || op.path } : f);
                    if (selectedPath === op.path) {
                        setSelectedPath(op.newPath || op.path);
                    }
                    break;
            }
        } catch (e) {
            console.error(`Failed to apply operation: ${op.operation} on ${op.path}`, e);
        }
    });
    setVirtualFiles(updatedFiles.sort((a, b) => a.path.localeCompare(b.path)));
  };

  const handleSendMessage = async (message: string) => {
    if (!virtualFiles) return;

    setIsLoading(true);
    setError(null);
    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: message }];
    setMessages(newMessages);

    try {
      const operations = await getFileOperations(virtualFiles, message);
      if (operations.length > 0) {
        applyOperations(operations);
        const summary = `I have performed ${operations.length} operation(s) as requested.`;
        setMessages([...newMessages, { role: 'model', text: summary }]);
      } else {
         setMessages([...newMessages, { role: 'model', text: "I analyzed the request but didn't find any file operations to perform. Could you be more specific?" }]);
      }
    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || "An unexpected error occurred.";
      setError(errorMessage);
      setMessages([...newMessages, { role: 'model', text: `Error: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleContentChange = (path: string, newContent: string) => {
      setVirtualFiles(prevFiles => 
          (prevFiles || []).map(f => f.path === path ? { ...f, content: newContent } : f)
      );
  };
  
  const handleDownload = () => {
      if (!virtualFiles) return;
      const zip = new JSZip();
      virtualFiles.forEach(file => {
          zip.file(file.path, file.content);
      });
      zip.generateAsync({type:"blob"})
        .then(function(content: any) {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = "modified_files.zip";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
  };

  if (!virtualFiles) {
    return <WelcomeScreen onFileUpload={handleFileUpload} error={error} />;
  }

  const selectedFile = virtualFiles.find(f => f.path === selectedPath) || null;

  return (
    <div className="flex h-screen font-sans">
      <FileExplorer files={virtualFiles} selectedPath={selectedPath} onSelect={setSelectedPath} />
      <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 flex min-h-0">
            <Editor file={selectedFile} onContentChange={handleContentChange} />
            <ChatPanel messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} onDownload={handleDownload} onUploadNew={resetState} />
          </div>
           {error && (
            <div className="p-2 bg-red-900/70 border-t border-red-700 text-red-300 text-center text-sm">
                <strong>Error:</strong> {error}
            </div>
        )}
      </main>
    </div>
  );
};

export default App;
