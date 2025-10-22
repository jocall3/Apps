import React, { useMemo } from 'react';
import { AnalysisResult, Segment } from '../types';

interface EditorPanelProps {
  content: string;
  setContent: (content: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  isEditing: boolean;
  setIsEditing: (isEditing: boolean) => void;
  analysis: AnalysisResult | null;
  selectedSegment: Segment | null;
  onSelectSegment: (segment: Segment) => void;
}

const AnalyzeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v2a1 1 0 01-1 1h-2a1 1 0 00-1 1v2a1 1 0 01-1 1h-2a1 1 0 00-1-1v-2a1 1 0 011-1h2a1 1 0 001-1V5a1 1 0 00-1-1H9.5a1.5 1.5 0 01-3 0V4a1 1 0 00-1-1H2a1 1 0 01-1-1V1a1 1 0 011-1h3a1 1 0 001-1V-1.5a1.5 1.5 0 013 0V0a1 1 0 001 1h2a1 1 0 011 1v2a1 1 0 01-1 1h-2a1 1 0 00-1 1v2.5z" />
    </svg>
);

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>
);

const getSegmentStyle = (type: string, isSelected: boolean) => {
    const typeLower = type.toLowerCase();
    let colorClasses = 'bg-gray-700/30 hover:bg-gray-700/60';

    if (typeLower.includes('component')) colorClasses = 'bg-blue-900/40 hover:bg-blue-900/70';
    else if (typeLower.includes('hook') || typeLower.includes('effect')) colorClasses = 'bg-green-900/40 hover:bg-green-900/70';
    else if (typeLower.includes('function') || typeLower.includes('method')) colorClasses = 'bg-purple-900/40 hover:bg-purple-900/70';
    else if (typeLower.includes('state') || typeLower.includes('import')) colorClasses = 'bg-teal-900/40 hover:bg-teal-900/70';

    if (isSelected) {
        return 'bg-indigo-500/50 ring-2 ring-indigo-400 shadow-lg shadow-indigo-500/50';
    }
    
    return colorClasses;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({ content, setContent, onAnalyze, isLoading, isEditing, setIsEditing, analysis, selectedSegment, onSelectSegment }) => {

  const interactiveContent = useMemo(() => {
    if (!analysis?.segments) {
        return <pre className="w-full h-full p-4 font-mono text-gray-300 resize-none focus:outline-none text-sm leading-relaxed overflow-auto"><code>{content}</code></pre>;
    }

    const sortedSegments = [...analysis.segments].sort((a, b) => a.start - b.start);
    const parts = [];
    let lastIndex = 0;

    sortedSegments.forEach(segment => {
        if (segment.start > lastIndex) {
            parts.push({ text: content.substring(lastIndex, segment.start), segment: null });
        }
        parts.push({ text: content.substring(segment.start, segment.end), segment: segment });
        lastIndex = segment.end;
    });

    if (lastIndex < content.length) {
        parts.push({ text: content.substring(lastIndex), segment: null });
    }

    return (
        <pre className="w-full h-full p-4 font-mono text-gray-300 focus:outline-none text-sm leading-relaxed overflow-auto">
            <code className="whitespace-pre-wrap">
                {parts.map((part, index) => {
                    if (part.segment) {
                        const isSelected = selectedSegment?.start === part.segment.start;
                        const style = getSegmentStyle(part.segment.segmentType, isSelected);
                        return (
                            <span
                                key={index}
                                id={`segment-${part.segment.start}`}
                                onClick={() => onSelectSegment(part.segment)}
                                className={`cursor-pointer rounded px-1 py-0.5 transition-all duration-300 ${style}`}
                            >
                                {part.text}
                            </span>
                        );
                    }
                    return <span key={index}>{part.text}</span>;
                })}
            </code>
        </pre>
    );
  }, [content, analysis, selectedSegment, onSelectSegment]);
    
  return (
    <div className="flex flex-col h-full bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700 relative z-10">
      <div className="flex-shrink-0 p-3 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-200">Document</h2>
        <div className="flex items-center space-x-2">
           {!isEditing && analysis && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center justify-center px-4 py-2 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500"
            >
                <EditIcon />
                Edit
            </button>
           )}
           <button
             onClick={onAnalyze}
             disabled={isLoading || !content}
             className="flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
           >
             {isLoading ? (
               <>
                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 Analyzing...
               </>
             ) : (
               <>
                 <AnalyzeIcon />
                 Analyze
               </>
             )}
           </button>
        </div>
      </div>
      <div className="flex-grow relative bg-gray-900/50">
        {isEditing ? (
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste your file content here..."
                className="w-full h-full p-4 bg-transparent text-gray-300 font-mono resize-none focus:outline-none text-sm leading-relaxed"
                spellCheck="false"
            />
        ) : (
            interactiveContent
        )}
      </div>
    </div>
  );
};
