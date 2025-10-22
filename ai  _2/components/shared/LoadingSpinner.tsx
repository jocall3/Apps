import React, { useState, useEffect } from 'react';
import { marked } from 'marked';

export const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center w-full h-full">
    <svg className="animate-spin h-8 w-8 text-primary" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
    <span className="ml-2 text-primary">Loading...</span>
  </div>
);

export const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    const [sanitizedHtml, setSanitizedHtml] = useState<string | TrustedHTML>('');

    useEffect(() => {
        const parse = async () => {
            if (content) {
                const isCodeBlock = content.trim().startsWith('```') && content.trim().endsWith('```');
                const contentToParse = isCodeBlock ? content.replace(/```(\w*\n)?/g, '') : content;
                const html = await marked.parse(contentToParse);
                setSanitizedHtml(html);
            } else {
                setSanitizedHtml('');
            }
        };
        parse();
    }, [content]);

    return (
        <div
            className="prose prose-sm max-w-none prose-headings:text-text-primary prose-p:text-text-primary prose-strong:text-text-primary prose-code:text-primary prose-code:before:content-none prose-code:after:content-none prose-pre:bg-gray-50 dark:prose-pre:bg-slate-900 prose-pre:border prose-pre:border-border prose-pre:p-4 prose-pre:m-0"
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
    );
};
