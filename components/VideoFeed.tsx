
import React from 'react';

interface VideoFeedProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

const VideoFeed: React.FC<VideoFeedProps> = ({ videoRef, canvasRef }) => {
  return (
    <div className="relative w-full aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-lg border-2 border-gray-700">
      <video
        ref={videoRef}
        width="640"
        height="480"
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      ></video>
      <canvas
        ref={canvasRef}
        width="640"
        height="480"
        className="absolute top-0 left-0 w-full h-full"
      ></canvas>
    </div>
  );
};

export default VideoFeed;
