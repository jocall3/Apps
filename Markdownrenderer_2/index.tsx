// Type declarations for libraries
declare const marked: {
    parse(markdown: string): string;
    setOptions(options: {
        highlight?: (code: string, lang: string) => string;
        langPrefix?: string;
        gfm?: boolean;
        breaks?: boolean;
    }): void;
};
declare const hljs: {
    highlightElement(element: HTMLElement): void;
    getLanguage(name: string): object | undefined;
    highlight(code: string, options: { language: string }): { value: string };
};
declare const mermaid: {
    initialize(config: object): void;
    render(id: string, text: string, container?: HTMLElement): Promise<{ svg: string }>;
};
declare const renderMathInElement: (element: HTMLElement, options?: object) => void;


// --- App State & Elements ---
let currentMarkdownContent: string | null = null;
let mermaidIdCounter = 0;

const contentArea = document.getElementById('content-area') as HTMLElement;
const uploadMdBtn = document.getElementById('upload-md-btn') as HTMLButtonElement;
const downloadMdBtn = document.getElementById('download-md-btn') as HTMLButtonElement;
const downloadHtmlBtn = document.getElementById('download-html-btn') as HTMLButtonElement;

// --- Library Configuration ---
marked.setOptions({
    highlight: function(code: string, lang: string) {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return hljs.highlight(code, { language }).value;
    },
    langPrefix: 'hljs language-',
    gfm: true,
    breaks: true,
});

mermaid.initialize({
    startOnLoad: false,
    theme: 'default',
    securityLevel: 'loose',
});

// --- Core Logic ---

/**
 * Renders the initial view prompting the user to upload a file.
 */
function showInitialView() {
    contentArea.innerHTML = `
        <div class="upload-prompt">
            <h2>Upload a Markdown file to view its content</h2>
            <button id="upload-prompt-btn" class="upload-prompt-btn">Select File</button>
        </div>
    `;
    document.getElementById('upload-prompt-btn')?.addEventListener('click', handleUploadMarkdown);
    downloadMdBtn.classList.add('hidden');
    downloadHtmlBtn.classList.add('hidden');
}

/**
 * Renders the markdown content into the main content area.
 * @param markdownText The markdown string to render.
 */
async function renderMarkdownToView(markdownText: string) {
    contentArea.innerHTML = '<div id="preview-output" role="document" aria-live="polite">Rendering...</div>';
    const previewOutput = document.getElementById('preview-output') as HTMLDivElement;
    
    const dirtyHtml = marked.parse(markdownText);
    const doc = new DOMParser().parseFromString(dirtyHtml, 'text/html');
    const mermaidBlocks = doc.querySelectorAll('code.language-mermaid');

    for (const block of Array.from(mermaidBlocks)) {
        let mermaidCode = block.textContent || '';
        
        // Heuristic fix for common Mermaid.js parsing errors. This quotes node text
        // that contains special characters. A negative lookbehind `(?<!-)` is used
        // to prevent matching and quoting text on links (e.g., `A --(link text)--> B`).
        const quoteReplacer = (delimiters: [string, string]) => (match: string, content: string) => {
            const trimmedContent = content.trim();
            // Don't modify if content is empty, already quoted, or a simple ID.
            if (!trimmedContent ||
                (trimmedContent.startsWith('"') && trimmedContent.endsWith('"')) ||
                (trimmedContent.startsWith("'") && trimmedContent.endsWith("'")) ||
                /^[a-zA-Z0-9_-]+$/.test(trimmedContent)) {
                return match;
            }
        
            const escapedContent = content.replace(/"/g, '&quot;');
            return `${delimiters[0]}"${escapedContent}"${delimiters[1]}`;
        };

        // Use `[\s\S]` to match content across newlines.
        // The lookbehind `(?<=\S)(?<!-)` ensures we match a node definition
        // but ignore things that look like link text.
        // Order is important: from most specific (double delimiters) to least specific.
        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\(\(([\s\S]*?)\)\)/g, quoteReplacer(['((', '))']));
        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\[\[([\s\S]*?)\]\]/g, quoteReplacer(['[[', ']]']));
        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\(\[([\s\S]*?)\]\)/g, quoteReplacer(['([', '])']));
        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\[\(([\s\S]*?)\)\]/g, quoteReplacer(['[(', ')]']));
        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\{\{([\s\S]*?)\}\}/g, quoteReplacer(['{{', '}}']));

        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\[([\s\S]*?)\]/g, quoteReplacer(['[', ']']));
        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\(([\s\S]*?)\)/g, quoteReplacer(['(', ')']));
        mermaidCode = mermaidCode.replace(/(?<=\S)(?<!-)\{([\s\S]*?)\}/g, quoteReplacer(['{', '}']));
        
        const parentPre = block.parentElement;
        if (parentPre) {
            const container = document.createElement('div');
            const mermaidId = `mermaid-svg-${mermaidIdCounter++}`;
            container.className = 'mermaid';
            container.id = mermaidId;
            try {
                const { svg } = await mermaid.render(mermaidId, mermaidCode);
                container.innerHTML = svg;
                parentPre.replaceWith(container);
            } catch (e) {
                container.innerHTML = 'Error rendering Mermaid diagram.';
                container.style.color = 'red';
                parentPre.replaceWith(container);
                console.error('Mermaid render error:', e);
            }
        }
    }
    
    previewOutput.innerHTML = '';
    previewOutput.append(...Array.from(doc.body.children));

    try {
        renderMathInElement(previewOutput, {
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false},
                {left: '\\(', right: '\\)', display: false},
                {left: '\\[', right: '\\]', display: true}
            ],
            throwOnError: false
        });
    } catch(e) {
        console.error("KaTeX render error:", e);
    }
}

// --- File Handling ---

function downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function handleUploadMarkdown() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.md, .markdown, text/markdown';
    input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (event) => {
                currentMarkdownContent = event.target?.result as string;
                if (currentMarkdownContent !== null) {
                    await renderMarkdownToView(currentMarkdownContent);
                    downloadMdBtn.classList.remove('hidden');
                    downloadHtmlBtn.classList.remove('hidden');
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

function handleDownloadMarkdown() {
    if (currentMarkdownContent !== null) {
        downloadFile(currentMarkdownContent, 'document.md', 'text/markdown');
    } else {
        alert('No markdown file is loaded to download.');
    }
}

async function handleDownloadHtml() {
    const previewOutput = document.getElementById('preview-output');
    if (!previewOutput) {
        alert('No content has been rendered to download.');
        return;
    }
    
    downloadHtmlBtn.disabled = true;
    downloadHtmlBtn.textContent = 'Preparing...';

    try {
        // 1. Create a deep clone of the content to work with
        const contentClone = previewOutput.cloneNode(true) as HTMLElement;

        // 2. Inline all images using Base64 data URIs
        const images = Array.from(contentClone.querySelectorAll('img'));
        const imagePromises = images.map(async (img) => {
            if (img.src.startsWith('data:')) return;
            try {
                const response = await fetch(img.src);
                if (!response.ok) {
                    console.warn(`Could not fetch image for inlining: ${img.src}`);
                    return; 
                }
                const blob = await response.blob();
                const dataUrl = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
                img.src = dataUrl;
            } catch (error) {
                console.error(`Error inlining image ${img.src}:`, error);
            }
        });
        await Promise.all(imagePromises);
        
        // 3. Fetch and combine all necessary CSS stylesheets
        const cssUrls = [
            'index.css',
            'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css',
            'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css'
        ];
        
        const cssPromises = cssUrls.map(url => fetch(url).then(res => res.ok ? res.text() : ''));
        const cssTexts = await Promise.all(cssPromises);
        let combinedCss = cssTexts.join('\n\n');

        // 4. Clean the combined CSS for a static document
        const cleanedCss = combinedCss.replace(/html\s*,\s*body\s*\{[^}]+\}/g, '');

        // 5. Construct the final self-contained HTML document
        const finalHtmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Markdown Export</title>
    <style>
        /* All application and syntax highlighting styles (cleaned) */
        ${cleanedCss}

        /* Essential styles for a scrollable, static HTML document */
        html {
            height: auto;
            overflow: auto;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #1a1b26; /* Re-apply base styles from :root */
            color: #c0caf5;
            font-size: 16px;
            height: auto;
            overflow: auto;
            display: block;
            padding: 2rem;
            margin: 0;
        }
    </style>
</head>
<body>
    <div id="preview-output" role="document">
        ${contentClone.innerHTML}
    </div>
</body>
</html>`.trim();

        downloadFile(finalHtmlContent, 'document.html', 'text/html');

    } catch (error) {
        console.error("Failed to generate HTML file:", error);
        alert("Sorry, there was an error creating the HTML file.");
    } finally {
        downloadHtmlBtn.disabled = false;
        downloadHtmlBtn.textContent = 'Download HTML';
    }
}


// --- Event Listeners ---
uploadMdBtn.addEventListener('click', handleUploadMarkdown);
downloadMdBtn.addEventListener('click', handleDownloadMarkdown);
downloadHtmlBtn.addEventListener('click', handleDownloadHtml);

// --- Initial Load ---
showInitialView();