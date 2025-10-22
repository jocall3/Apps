
import React from 'react';
import { UploadIcon, CodeIcon } from './icons';

interface HeaderProps {
    onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const Header: React.FC<HeaderProps> = ({ onFileUpload }) => {
    return (
        <header className="flex items-center justify-between p-4 bg-slate-950/70 backdrop-blur-sm border-b border-slate-700 shadow-md z-10">
            <div className="flex items-center gap-3">
                <CodeIcon className="w-8 h-8 text-sky-400"/>
                <h1 className="text-2xl font-bold text-slate-100 tracking-wider">CodeViz AI</h1>
            </div>
            <label className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 transition-colors cursor-pointer shadow">
                <UploadIcon className="w-5 h-5" />
                <span>Upload Files</span>
                <input
                    type="file"
                    multiple
                    onChange={onFileUpload}
                    className="hidden"
                    aria-label="Upload project files"
                />
            </label>
        </header>
    );
};

export default Header;
