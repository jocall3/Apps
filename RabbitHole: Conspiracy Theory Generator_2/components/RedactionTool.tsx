
import React, { useState, useCallback } from 'react';
import { redactImage } from '../services/geminiService';
import { Spinner } from './Spinner';
import { UploadIcon, WandIcon } from './Icons';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

export const RedactionTool: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [redactedData, setRedactedData] = useState<{ imageUrl: string, note: string } | null>(null);
  const [isRedacting, setIsRedacting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setRedactedData(null);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRedact = useCallback(async () => {
    if (!selectedFile) return;

    setIsRedacting(true);
    setError(null);
    setRedactedData(null);

    try {
      const base64Image = await fileToBase64(selectedFile);
      const result = await redactImage(base64Image, selectedFile.type);
      setRedactedData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred during redaction.');
    } finally {
      setIsRedacting(false);
    }
  }, [selectedFile]);

  return (
    <div className="mt-16 pt-8 border-t border-cyan-500/20">
      <h2 className="text-2xl font-bold text-center text-cyan-400 mb-4 tracking-wider">The Redaction Chamber</h2>
      <p className="text-center text-neutral-400 max-w-2xl mx-auto mb-8">
        Upload your own photos. Our AI will analyze it for sensitive information, redact a section, and add a cryptic note. Become part of the discovery.
      </p>
      <div className="max-w-md mx-auto bg-neutral-900/50 border border-neutral-700/50 p-6 rounded-lg">
        <div className="flex flex-col items-center space-y-4">
          <label htmlFor="file-upload" className="w-full cursor-pointer bg-neutral-800 border-2 border-dashed border-neutral-600 rounded-lg p-6 text-center hover:border-cyan-500 transition-colors">
            <UploadIcon className="mx-auto" />
            <span className="mt-2 block text-sm font-semibold text-neutral-300">
              {selectedFile ? selectedFile.name : 'Choose an image'}
            </span>
          </label>
          <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
          
          <button
            onClick={handleRedact}
            disabled={!selectedFile || isRedacting}
            className="w-full bg-cyan-500/10 border border-cyan-500 text-cyan-400 font-bold py-2 px-4 rounded-lg hover:bg-cyan-500/20 disabled:bg-neutral-800 disabled:text-neutral-500 disabled:border-neutral-700 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center space-x-2"
          >
            {isRedacting ? <Spinner /> : <WandIcon />}
            <span>{isRedacting ? 'Analyzing...' : 'Analyze & Redact'}</span>
          </button>
        </div>
        
        {error && <p className="mt-4 text-center text-red-500">{error}</p>}

        {(originalImage || redactedData) && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {originalImage && (
              <div className="text-center">
                <h4 className="font-bold text-neutral-400 mb-2">Original</h4>
                <img src={originalImage} alt="Original upload" className="rounded-lg w-full h-auto object-cover" />
              </div>
            )}
            {redactedData && (
              <div className="text-center animate-fade-in">
                <h4 className="font-bold text-cyan-400 mb-2">Redacted</h4>
                <img src={redactedData.imageUrl} alt="Redacted" className="rounded-lg w-full h-auto object-cover border-2 border-cyan-500/50" />
                <p className="mt-2 text-sm italic text-cyan-300 bg-cyan-900/20 p-2 rounded">{redactedData.note}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
