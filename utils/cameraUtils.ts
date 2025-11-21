import { GeoLocation } from '../types';

export const formatBytes = (bytes: number, decimals = 2) => {
  if (!+bytes) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

export const processImage = async (
  videoElement: HTMLVideoElement,
  location: GeoLocation | null
): Promise<{ dataUrl: string; size: number }> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // Set canvas dimensions to match video stream
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;

  // 1. Draw the video frame
  ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

  // 2. Add Overlay (Watermark)
  // Create a gradient at the bottom for better text readability without a harsh block
  const gradientHeight = canvas.height * 0.25;
  const gradient = ctx.createLinearGradient(0, canvas.height - gradientHeight, 0, canvas.height);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, canvas.height - gradientHeight, canvas.width, gradientHeight);

  // Text Configuration
  const fontSize = Math.max(24, canvas.width / 30);
  ctx.font = `500 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textBaseline = 'bottom';
  
  const padding = fontSize;
  const dateStr = new Date().toLocaleString([], { 
    year: 'numeric', month: 'short', day: 'numeric', 
    hour: '2-digit', minute: '2-digit' 
  });
  
  // Draw Date (Left)
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 4;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(dateStr, padding, canvas.height - padding);

  // Draw Location (Right)
  if (location) {
    const lat = location.latitude.toFixed(4);
    const long = location.longitude.toFixed(4);
    const locStr = `${lat}, ${long}`;
    
    ctx.font = `400 ${fontSize * 0.8}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = '#fbbf24'; // Amber-400
    ctx.textAlign = 'right';
    ctx.fillText(locStr, canvas.width - padding, canvas.height - padding);
    
    // Optional: Draw a small map pin icon or text label above coords
    ctx.font = `600 ${fontSize * 0.6}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = '#d1d5db'; // Gray-300
    ctx.fillText("GPS LOCATION", canvas.width - padding, canvas.height - padding - (fontSize * 1.2));
  }

  // 3. Compress and Export
  return new Promise((resolve) => {
    // Quality 0.7 balances visibility and storage
    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
    
    // Calculate rough size
    const head = 'data:image/jpeg;base64,';
    const size = Math.round((dataUrl.length - head.length) * 3 / 4);

    resolve({ dataUrl, size });
  });
};