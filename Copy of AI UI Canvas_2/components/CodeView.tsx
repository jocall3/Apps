import React, { useState } from 'react';
import { Page } from '../types';
import { ClipboardIcon, CheckIcon } from './icons/EditorIcons';

const CodeBlock: React.FC<{ lang: 'html' | 'css' | 'javascript' | 'json', code: string, title: string }> = ({ lang, code, title }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex flex-col h-full">
            <h3 className="text-lg font-semibold mb-2 text-white">{title}</h3>
            <div className="relative bg-gray-900 rounded-md flex-grow">
                <button
                    onClick={handleCopy}
                    className="absolute top-2 right-2 p-1.5 bg-gray-700 hover:bg-gray-600 rounded-md z-10"
                    title="Copy to clipboard"
                >
                    {copied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <ClipboardIcon className="w-4 h-4" />}
                </button>
                <pre className="p-4 text-sm text-green-300 font-mono overflow-auto h-full w-full rounded-md">
                    <code className={`language-${lang}`}>{code}</code>
                </pre>
            </div>
        </div>
    );
};


const CodeView: React.FC<{ activePage: Page | undefined, globalThemeCss: string, globalJs: string }> = ({ activePage, globalThemeCss, globalJs }) => {
    const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js' | 'data'>('html');

    if (!activePage) {
        return <div className="p-8 text-center text-gray-400">Select a page to view its code.</div>;
    }

    const generateCode = () => {
        const objects = activePage.objects;
        const html = objects.map(obj => 
            `<div id="${obj.id}" class="absolute" style="left: ${obj.x}px; top: ${obj.y}px; width: ${obj.width}px; height: ${obj.height}px;">\n  ${obj.code.html.replace(/\n/g, '\n  ')}\n</div>`
        ).join('\n\n');

        const pageCss = objects.map(obj => {
            const scopedCSS = obj.code.css.replace(/#ID/g, `#${obj.id}`);
            const bgStyle = obj.backgroundImage
                ? `background-image: url('${obj.backgroundImage}'); background-size: cover; background-position: center;`
                : '';
            return `/* --- Styles for ${obj.id} --- */\n#${obj.id} {\n  ${scopedCSS}\n  ${bgStyle}\n}`;
        }).join('\n\n');
        
        const animationCss = objects.map(o => o.animationCss).filter(Boolean).join('\n\n');
        const css = `${globalThemeCss}\n\n${pageCss}\n\n${animationCss}`;

        const individualJs = objects.map(obj => 
            `// --- Script for ${obj.id} ---\n(function() {\n  try {\n    const ID = "${obj.id}";\n    const element = document.getElementById(ID);\n    ${obj.code.js.replace(/\n/g, '\n    ')}\n  } catch(e) { console.error('Error in script for ${obj.id}:', e); }\n})();`
        ).join('\n\n');

        const js = `document.addEventListener('DOMContentLoaded', () => {\n  ${individualJs.replace(/\n/g, '\n  ')}\n\n  // --- Global State and Logic ---\n  ${globalJs.replace(/\n/g, '\n  ')}\n});`;

        const data = objects.reduce((acc, obj) => {
            try {
                acc[obj.id] = JSON.parse(obj.code.data);
            } catch (e) {
                acc[obj.id] = { error: "Invalid JSON", data: obj.code.data };
            }
            return acc;
        }, {} as Record<string, any>);
        
        const dataJson = JSON.stringify(data, null, 2);

        return { html, css, js, dataJson };
    };

    const { html, css, js, dataJson } = generateCode();

    const tabs = [
        { id: 'html', title: 'HTML' },
        { id: 'css', title: 'CSS' },
        { id: 'js', title: 'JavaScript' },
        { id: 'data', title: 'Data (JSON)' },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'html': return <CodeBlock lang="html" code={html} title="Page HTML" />;
            case 'css': return <CodeBlock lang="css" code={css} title="Page CSS" />;
            case 'js': return <CodeBlock lang="javascript" code={js} title="Page JavaScript" />;
            case 'data': return <CodeBlock lang="json" code={dataJson} title="Combined Page Data" />;
            default: return null;
        }
    };

    return (
        <div className="w-full h-full bg-gray-800 flex flex-col p-4">
            <div className="flex-shrink-0 border-b border-gray-700 mb-4">
                <nav className="flex space-x-2" aria-label="Tabs">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-4 py-2 text-sm font-medium rounded-t-md ${activeTab === tab.id ? 'bg-gray-900 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}
                        >
                            {tab.title}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="flex-grow min-h-0">
                {renderContent()}
            </div>
        </div>
    );
};

export default CodeView;
