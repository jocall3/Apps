
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './icons';

interface FileUploadProps {
    onFileUpload: (file: File) => void;
    disabled: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, disabled }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (disabled) return;

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            onFileUpload(files[0]);
        }
    }, [disabled, onFileUpload]);
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (disabled) return;
        const files = e.target.files;
        if (files && files.length > 0) {
            onFileUpload(files[0]);
        }
    };

    const borderColor = isDragging ? 'border-sky-500' : 'border-slate-600';
    const bgColor = isDragging ? 'bg-sky-900/20' : 'bg-slate-800/50';

    return (
        <div className="flex flex-col items-center justify-center max-w-2xl mx-auto">
            <div
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`w-full p-10 border-2 ${borderColor} border-dashed rounded-xl transition-colors ${bgColor} flex flex-col items-center justify-center text-center cursor-pointer`}
            >
                <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={disabled}
                />
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                    <UploadIcon className="h-16 w-16 text-slate-500 mb-4" />
                    <h2 className="text-xl font-semibold text-slate-200">Drag & drop your code file here</h2>
                    <p className="text-slate-400 mt-1">or click to browse</p>
                    <p className="text-xs text-slate-500 mt-4">Supports .js, .ts, .py, .html, .css, .java, and more</p>
                </label>
            </div>
        </div>
    );
};
