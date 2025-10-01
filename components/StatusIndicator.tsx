
import React from 'react';
import { Status } from '../types';

interface StatusIndicatorProps {
  status: Status;
  error: string | null;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, error }) => {
  const getStatusContent = () => {
    if (status === Status.Error) {
      return {
        text: error || '不明なエラーが発生しました。',
        color: 'bg-red-500',
        icon: 'M12 9v2m0 4h.01' // Error icon
      };
    }
    switch (status) {
      case Status.Initializing:
        return { text: 'モデルを初期化中...', color: 'bg-yellow-500', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6' }; // Spinner-like
      case Status.Ready:
        return { text: '準備完了。「ビデオを選択」してください。', color: 'bg-green-500', icon: 'M5 13l4 4L19 7' }; // Checkmark
      case Status.VideoSelected:
        return { text: 'ビデオ読込完了。「分析開始」を押してください。', color: 'bg-blue-500', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' }; // Video icon
      case Status.Processing:
        return { text: 'ビデオを分析中...', color: 'bg-red-500 animate-pulse', icon: 'M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0' }; // Recording dot
      case Status.ProcessingDone:
        return { text: '分析完了。AI分析またはダウンロードが可能です。', color: 'bg-blue-500', icon: 'M10 9v6m4-6v6' }; // Pause
      case Status.Analyzing:
        return { text: 'AIが分析中...', color: 'bg-purple-500', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6' }; // Spinner-like
      case Status.Analyzed:
        return { text: 'AIによる要約完了。', color: 'bg-green-500', icon: 'M5 13l4 4L19 7' }; // Checkmark
      default:
        return { text: '待機中', color: 'bg-gray-500', icon: '' };
    }
  };

  const { text, color, icon } = getStatusContent();

  return (
    <div className={`flex items-center justify-center p-3 rounded-lg text-white font-medium ${color}`}>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
      </svg>
      <span>{text}</span>
    </div>
  );
};

export default StatusIndicator;
