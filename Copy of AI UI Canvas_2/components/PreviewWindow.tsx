import React from 'react';
import { UIObject, Page } from '../types';

interface PreviewWindowProps {
  pages: Page[];
  activePageId: string | null;
  globalThemeCss: string;
  previewWidth: string;
  globalJs: string;
}

const PreviewWindow: React.FC<PreviewWindowProps> = ({ pages, activePageId, globalThemeCss, previewWidth, globalJs }) => {
  const generateSrcDoc = () => {
    if (!activePageId) return '';

    const pageContent = pages.map(page => {
        const body = page.objects.map(obj => {
            const linkAttribute = obj.linkToPageId ? `data-link-to-page-id="${obj.linkToPageId}"` : '';
            const htmlWithId = obj.code.html.replace(/^(<[a-z0-9]+)/i, `$1 id="${obj.id}" ${linkAttribute}`);
            return `<div class="absolute" style="left: ${obj.x}px; top: ${obj.y}px; width: ${obj.width}px; height: ${obj.height}px;">${htmlWithId}</div>`;
        }).join('\n');
        
        return `<div id="page-${page.id}" class="page-container" style="display: ${page.id === activePageId ? 'block' : 'none'}; position: relative; width: 100%; height: 100%;">${body}</div>`;
    }).join('\n');


    const allObjects = pages.flatMap(p => p.objects);

    const styles = allObjects.map(obj => {
       const scopedCSS = obj.code.css.replace(/#ID/g, `#${obj.id}`);
       const bgStyle = obj.backgroundImage 
        ? `background-image: url('${obj.backgroundImage}'); background-size: cover; background-position: center; border-radius: inherit;`
        : '';
       return `#${obj.id} {\n ${scopedCSS} \n ${bgStyle} \n}`;
    }).join('\n');

    const allKeyframes = allObjects.map(obj => obj.animationCss || '').join('\n');
    
    const individualScripts = allObjects.map(obj => {
      return `(function() { try { const ID = "${obj.id}"; const element = document.getElementById(ID); ${obj.code.js} } catch(e) { console.error('Error in script for ${obj.id}:', e); } })();`;
    }).join('\n');
    
    const routerScript = `
        const pages = document.querySelectorAll('.page-container');
        window.navigateTo = function(targetPageId) {
            if (!targetPageId) return;
            let foundPage = false;
            pages.forEach(page => {
                if (page.id === 'page-' + targetPageId) {
                    page.style.display = 'block';
                    foundPage = true;
                } else {
                    page.style.display = 'none';
                }
            });
            if (!foundPage) {
                console.warn('Navigation failed: Page with id "' + targetPageId + '" not found.');
            }
        };

        document.body.addEventListener('click', (e) => {
            const target = e.target.closest('[data-link-to-page-id]');
            if (target) {
                const targetPageId = target.getAttribute('data-link-to-page-id');
                navigateTo(targetPageId);
            }
        });
    `;


    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            ${globalThemeCss}
            body { margin: 0; padding: 0; background-color: transparent; font-family: sans-serif; height: 100vh; overflow: hidden; }
            .absolute { position: absolute; }
            ${styles}
            ${allKeyframes}
          </style>
        </head>
        <body>
          ${pageContent}
          <script type="module">
            document.addEventListener('DOMContentLoaded', () => {
              // Navigation Router
              (function() { ${routerScript} })();

              // Individual component scripts
              ${individualScripts}

              // Global state management and wiring script
              try {
                ${globalJs}
              } catch(e) {
                console.error('Error in global wiring script:', e);
              }
            });
          </script>
        </body>
      </html>
    `;
  };

  return (
    <div className="w-full h-full bg-gray-700 flex items-center justify-center p-4 transition-all duration-300">
      <div 
        className="bg-white rounded-lg overflow-hidden shadow-2xl transition-all duration-300 ease-in-out" 
        style={{ width: previewWidth, height: '100%' }}
      >
        <iframe
          key={activePageId}
          title="UI Preview"
          srcDoc={generateSrcDoc()}
          className="w-full h-full border-0"
          sandbox="allow-scripts"
        />
      </div>
    </div>
  );
};

export default PreviewWindow;
