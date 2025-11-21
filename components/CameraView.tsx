import React, { useEffect, useRef, useState } from 'react';
import { GeoLocation } from '../types';
import { processImage } from '../utils/cameraUtils';

interface CameraViewProps {
  onCapture: (dataUrl: string, size: number) => void;
  location: GeoLocation | null;
}

export const CameraView: React.FC<CameraViewProps> = ({ onCapture, location }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [flash, setFlash] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      setIsStreaming(false);
      try {
        if (stream) {
            // @ts-ignore
            stream.getTracks().forEach(t => t.stop());
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: facingMode,
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Wait for video to be ready
          videoRef.current.onloadedmetadata = () => {
            setIsStreaming(true);
            videoRef.current?.play();
          };
        }
      } catch (err) {
        console.error("Camera Error:", err);
        setError("Unable to access camera. Please allow permissions.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const handleCapture = async () => {
    if (videoRef.current && isStreaming) {
      setFlash(true);
      try {
        // Slight delay to allow flash animation to register visually before freeze (if we were freezing)
        // But here we just grab the frame.
        const { dataUrl, size } = await processImage(videoRef.current, location);
        // Haptic feedback if available
        if (navigator.vibrate) navigator.vibrate(50);
        onCapture(dataUrl, size);
      } catch (e) {
        console.error("Capture failed", e);
      } finally {
        setTimeout(() => setFlash(false), 300);
      }
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  return (
    <div className="relative w-full h-full bg-black flex flex-col overflow-hidden rounded-b-3xl">
      {flash && <div className="absolute inset-0 bg-white z-50 animate-flash pointer-events-none" />}
      
      {error ? (
        <div className="flex flex-col items-center justify-center h-full text-red-400 p-8 text-center space-y-4">
          <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
             </svg>
          </div>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-red-600 rounded-lg text-white text-sm">Retry</button>
        </div>
      ) : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            className={`w-full h-full object-cover transition-opacity duration-500 ${isStreaming ? 'opacity-100' : 'opacity-0'}`}
          />
          
          {/* Status Bar (Top) */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start bg-gradient-to-b from-black/60 to-transparent pt-6 pb-12">
             <div className={`glass-panel px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${location ? 'text-emerald-400 border-emerald-500/30' : 'text-amber-400 border-amber-500/30'}`}>
                <div className={`w-2 h-2 rounded-full ${location ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500 animate-pulse'}`}></div>
                {location ? 'GPS LOCKED' : 'SEARCHING...'}
             </div>
          </div>

          {/* Camera Controls (Bottom) */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex justify-center items-center gap-12 pb-4">
            
            {/* Placeholder for left action (Gallery shortcut could go here, but we have nav bar) */}
            <div className="w-12"></div>

            {/* Shutter Button */}
            <button 
              onClick={handleCapture}
              className="group relative w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center hover:border-white/60 active:scale-95 transition-all duration-200"
              aria-label="Take Photo"
            >
              <div className="w-16 h-16 bg-white rounded-full shadow-lg group-active:scale-90 transition-transform duration-150"></div>
            </button>

            {/* Flip Camera */}
            <button 
              onClick={toggleCamera}
              className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 active:rotate-180 transition-all duration-300"
              aria-label="Flip Camera"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
};