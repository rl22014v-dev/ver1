
import React from 'react';
import { Status } from '../types';

interface AnalysisDisplayProps {
  analysis: string;
  status: Status;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, status }) => {
  const renderContent = () => {
    if (status === Status.Analyzing) {
      return (
        <div className="flex items-center justify-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-gray-400">AIが分析中です...</span>
        </div>
      );
    }

    if (status === Status.Analyzed && analysis) {
      return (
        <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap">
          {analysis}
        </div>
      );
    }
    
    return (
      <p className="text-gray-500">
        記録を停止後、「AIで分析」ボタンを押すとここに結果が表示されます。
      </p>
    );
  };

  return (
    <div className="flex-grow flex flex-col">
      <h2 className="text-2xl font-semibold text-cyan-400 border-b-2 border-cyan-500/30 pb-2 mb-4">AIによる分析結果</h2>
      <div className="flex-grow p-4 bg-gray-900/50 rounded-lg min-h-[10rem]">
        {renderContent()}
      </div>
    </div>
  );
};

export default AnalysisDisplay;
