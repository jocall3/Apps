
import React from 'react';

interface EnterpriseBlueprintGeneratorProps {
  idea: string;
  onIdeaChange: (value: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  blueprint: string;
  onDownload: () => void;
}

export const EnterpriseBlueprintGenerator: React.FC<EnterpriseBlueprintGeneratorProps> = ({
  idea,
  onIdeaChange,
  onGenerate,
  isGenerating,
  blueprint,
  onDownload,
}) => {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <label htmlFor="enterpriseIdea" className="block text-xl font-semibold text-sky-300 mb-2">
          Describe Your "Million Dollar" Enterprise Idea <i className="fas fa-lightbulb text-yellow-400"></i>
        </label>
        <textarea
          id="enterpriseIdea"
          rows={6}
          value={idea}
          onChange={(e) => onIdeaChange(e.target.value)}
          className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 text-slate-100 placeholder-slate-400 text-base"
          placeholder="e.g., A global logistics platform using AI to optimize shipping routes in real-time and predict demand..."
          disabled={isGenerating}
          aria-label="Input for enterprise software idea"
        />
        <p className="mt-1 text-xs text-slate-400">
          Provide a clear description of the business problem, target users, and core concept.
        </p>
      </div>

      <button
        onClick={onGenerate}
        disabled={isGenerating || !idea.trim()}
        className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
        aria-label="Generate enterprise software blueprint"
      >
        {isGenerating ? (
          <>
            <i className="fas fa-spinner fa-spin mr-2" aria-hidden="true"></i> Generating Blueprint...
          </>
        ) : (
          <>
            <i className="fas fa-drafting-compass mr-2" aria-hidden="true"></i> Generate Blueprint
          </>
        )}
      </button>

      {blueprint && (
        <div className="flex-grow flex flex-col min-h-0">
          <h3 className="text-xl font-semibold text-sky-300 mb-2">Generated Blueprint:</h3>
          <div className="flex-grow bg-slate-900 p-4 rounded-md overflow-y-auto custom-scrollbar border border-slate-700">
            <pre className="text-sm text-slate-200 whitespace-pre-wrap break-words font-sans">
              {blueprint}
            </pre>
          </div>
          <button
            onClick={onDownload}
            disabled={isGenerating}
            className="mt-4 w-full md:w-auto flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-slate-900 bg-sky-400 hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
            aria-label="Download blueprint as text file"
          >
            <i className="fas fa-file-alt mr-2" aria-hidden="true"></i> Download Blueprint as .txt
          </button>
        </div>
      )}
    </div>
  );
};
