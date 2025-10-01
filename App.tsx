

import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';
import type { FaceLandmarksDetector } from '@tensorflow-models/face-landmarks-detection';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import { Status, type MovementDataPoint } from './types';
import { summarizeDataForAI } from './services/dataProcessor';
import { exportToCSV } from './services/csvExporter';
import { generateAnalysis } from './services/geminiService';
import VideoFeed from './components/VideoFeed';
import Controls from './components/Controls';
import MovementChart from './components/MovementChart';
import AnalysisDisplay from './components/AnalysisDisplay';
import StatusIndicator from './components/StatusIndicator';

const App: React.FC = () => {
  const [status, setStatus] = useState<Status>(Status.Initializing);
  const [movementData, setMovementData] = useState<MovementDataPoint[]>([]);
  const [analysis, setAnalysis] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelRef = useRef<FaceLandmarksDetector | null>(null);
  const isProcessingRef = useRef(false);
  const dataRef = useRef<MovementDataPoint[]>([]);
  const animationFrameId = useRef<number | null>(null);
  const baselineRef = useRef<{ x: number; y: number } | null>(null);

  const cleanup = useCallback(() => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }
  }, [videoUrl]);
  
  // Effect for component cleanup
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const loadModel = useCallback(async () => {
    try {
      await tf.setBackend('webgl');
      const model = await faceLandmarksDetection.createDetector(
        faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
        // FIX: Add `refineLandmarks` to satisfy the model config type.
        { runtime: 'tfjs', maxFaces: 1, refineLandmarks: true }
      );
      modelRef.current = model;
      setStatus(Status.Ready);
    } catch (err) {
      console.error('Error loading model:', err);
      setError('顔検出モデルの読み込みに失敗しました。ページを再読み込みしてください。');
      setStatus(Status.Error);
    }
  }, []);

  useEffect(() => {
    loadModel();
  }, [loadModel]);
  
  const detectFace = useCallback(async () => {
    if (
      !isProcessingRef.current ||
      !modelRef.current ||
      !videoRef.current ||
      videoRef.current.readyState < 3 // HAVE_FUTURE_DATA
    ) {
      if(isProcessingRef.current) {
        animationFrameId.current = requestAnimationFrame(detectFace);
      }
      return;
    }

    const predictions = await modelRef.current.estimateFaces(videoRef.current);

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    
      if (predictions.length > 0) {
        const keypoints = predictions[0].keypoints;
        const nose = keypoints.find(point => point.name === 'noseTip');

        if (nose) {
          ctx.beginPath();
          ctx.arc(nose.x, nose.y, 5, 0, 2 * Math.PI);
          ctx.fillStyle = 'aqua';
          ctx.fill();

          if (isProcessingRef.current) {
            if (!baselineRef.current) {
              baselineRef.current = { x: nose.x, y: nose.y };
            }
            const dataPoint: MovementDataPoint = {
              time: videoRef.current.currentTime * 1000, // Use video time
              x: nose.x - baselineRef.current.x,
              y: nose.y - baselineRef.current.y,
            };
            dataRef.current.push(dataPoint);
            if (dataRef.current.length % 5 === 0) {
                setMovementData([...dataRef.current]);
            }
          }
        }
      }
    }
    animationFrameId.current = requestAnimationFrame(detectFace);
  }, []);

  // Effect to add video event listeners
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const handleVideoEnd = () => {
        isProcessingRef.current = false;
        if(animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        setStatus(Status.ProcessingDone);
        setMovementData([...dataRef.current]); // Final update
    };

    videoElement.addEventListener('ended', handleVideoEnd);

    return () => {
        videoElement.removeEventListener('ended', handleVideoEnd);
    }
  }, []);


  const handleSelectVideo = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      cleanup(); // Revoke old URL if it exists
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      if(videoRef.current) {
        videoRef.current.src = url;
      }
      setMovementData([]);
      setAnalysis('');
      setError(null);
      setStatus(Status.VideoSelected);
    }
  };

  const handleProcessVideo = () => {
      if (!videoRef.current) return;
      isProcessingRef.current = true;
      dataRef.current = [];
      setMovementData([]);
      setAnalysis('');
      baselineRef.current = null;
      setStatus(Status.Processing);
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      animationFrameId.current = requestAnimationFrame(detectFace);
  };

  const handleDownload = () => {
    exportToCSV(movementData);
  };

  const handleAnalyze = async () => {
    setStatus(Status.Analyzing);
    setError(null);
    setAnalysis('');
    
    const summary = summarizeDataForAI(movementData);
    if (!summary) {
        setError("分析するのに十分なデータがありません。");
        setStatus(Status.ProcessingDone);
        return;
    }

    try {
        const result = await generateAnalysis(summary);
        setAnalysis(result);
        setStatus(Status.Analyzed);
    } catch (err) {
        console.error('Error during analysis:', err);
        setError('AI分析中にエラーが発生しました。');
        setStatus(Status.ProcessingDone);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 lg:p-8 flex flex-col items-center">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange}
        accept="video/*"
        style={{ display: 'none' }}
      />
      <header className="w-full max-w-7xl mb-6 text-center">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
          首の動き分析ツール (Head Movement Analyzer)
        </h1>
        <p className="text-gray-400 mt-2">
          録画した動画をアップロードし、首の動きをトラッキングしてAIで特徴を要約します。
        </p>
      </header>
      
      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col gap-6 p-6 bg-gray-800 rounded-xl shadow-2xl">
            <VideoFeed videoRef={videoRef} canvasRef={canvasRef} />
            <StatusIndicator status={status} error={error} />
            <Controls
                status={status}
                onSelectVideo={handleSelectVideo}
                onProcessVideo={handleProcessVideo}
                onDownload={handleDownload}
                onAnalyze={handleAnalyze}
            />
        </div>
        
        <div className="flex flex-col gap-6 p-6 bg-gray-800 rounded-xl shadow-2xl">
            <h2 className="text-2xl font-semibold text-cyan-400 border-b-2 border-cyan-500/30 pb-2">動きのデータ</h2>
            <MovementChart data={movementData} />
            <AnalysisDisplay analysis={analysis} status={status} />
        </div>
      </main>

      <footer className="w-full max-w-7xl mt-8 text-center text-gray-500 text-sm">
        <p>&copy; 2024 AI-Powered Movement Analysis. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;