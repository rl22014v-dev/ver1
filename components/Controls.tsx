
import React from 'react';
import { Status } from '../types';

interface ControlsProps {
  status: Status;
  onSelectVideo: () => void;
  onProcessVideo: () => void;
  onDownload: () => void;
  onAnalyze: () => void;
}

const Controls: React.FC<ControlsProps> = ({ status, onSelectVideo, onProcessVideo, onDownload, onAnalyze }) => {
  const isProcessing = status === Status.Processing;
  const canAnalyzeOrDownload = status === Status.ProcessingDone || status === Status.Analyzed;

  const baseButtonClass = "w-full py-3 px-4 rounded-lg font-semibold text-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const mainButton = () => {
    const commonClass = `${baseButtonClass} text-white shadow-lg`;
    const disabled = status === Status.Initializing || status === Status.Processing || status === Status.Analyzing;
    
    switch (status) {
      case Status.VideoSelected:
        return (
          <button onClick={onProcessVideo} disabled={disabled} className={`${commonClass} bg-green-500 hover:bg-green-600 focus:ring-green-500/50 shadow-green-500/30`}>
            分析開始
          </button>
        );
      case Status.Processing:
        return (
          <button disabled={true} className={`${commonClass} bg-gray-500`}>
            分析中...
          </button>
        );
      case Status.Ready:
      case Status.ProcessingDone:
      case Status.Analyzed:
      case Status.Error:
      default:
        return (
          <button onClick={onSelectVideo} disabled={disabled} className={`${commonClass} bg-cyan-500 hover:bg-cyan-600 focus:ring-cyan-500/50 shadow-cyan-500/30`}>
            {status === Status.Ready ? 'ビデオを選択' : '別のビデオを選択'}
          </button>
        );
    }
  };

  const actionButtonClass = "bg-gray-700 hover:bg-gray-600 text-cyan-300 focus:ring-gray-500/50";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="sm:col-span-1">
        {mainButton()}
      </div>
      <button
        onClick={onDownload}
        disabled={!canAnalyzeOrDownload}
        className={`${baseButtonClass} ${actionButtonClass}`}
      >
        CSVダウンロード
      </button>
      <button
        onClick={onAnalyze}
        disabled={!canAnalyzeOrDownload}
        className={`${baseButtonClass} ${actionButtonClass}`}
      >
        AIで分析
      </button>
    </div>
  );
};

export default Controls;
