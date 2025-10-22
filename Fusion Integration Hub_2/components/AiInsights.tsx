
import React from 'react';

interface AiInsightsProps {
  isGenerating: boolean;
  insights: string | null;
  onGenerate: () => void;
  geminiAppConnected: boolean;
}

export function AiInsights({ isGenerating, insights, onGenerate, geminiAppConnected }: AiInsightsProps) {
  return (
    <div className="mt-14 pt-7 border-t-2 border-blue-700/50">
      <h3 className="text-3xl font-bold text-blue-300 mb-4 flex items-center">
        <span className="mr-3 text-3xl animate-pulse">✨</span> Fusion AI Insights
      </h3>
      
      {!geminiAppConnected ? (
        <p className="text-lg text-blue-200 bg-gray-700/60 p-5 rounded-lg italic shadow-inner border border-blue-800 mb-5 leading-relaxed">
          Connect the Google Gemini AI app to unlock cross-platform strategic insights.
        </p>
      ) : insights ? (
        <p className="text-lg text-blue-200 bg-gray-700/60 p-5 rounded-lg italic shadow-inner border border-blue-800 mb-5 leading-relaxed">
          {insights}
        </p>
      ) : (
        <p className="text-gray-400 text-base mb-5 leading-relaxed">
          Leverage Gemini’s immense intelligence to analyze data across all connected apps and generate actionable, strategic recommendations.
        </p>
      )}

      <button
        onClick={onGenerate}
        className="px-8 py-4 rounded-full text-white font-bold transition-all duration-300 transform hover:-translate-y-1 shadow-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-lg"
        disabled={isGenerating || !geminiAppConnected}
      >
        {isGenerating ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </span>
        ) : "Generate Fusion AI Insights"}
      </button>
    </div>
  );
}
