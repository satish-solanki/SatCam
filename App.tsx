import React, { useState, useEffect, useCallback } from 'react';
import { CameraView } from './components/CameraView';
import { Gallery } from './components/Gallery';
import { AppState, CapturedImage, GeoLocation } from './types';

function App() {
  const [view, setView] = useState<AppState>(AppState.CAMERA);
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [images, setImages] = useState<CapturedImage[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Track Location
  useEffect(() => {
    if (!navigator.geolocation) {
      console.warn("Geolocation is not supported by this browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        });
      },
      (error) => {
        console.error("Geolocation error:", error);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const handleCapture = useCallback(async (dataUrl: string, size: number) => {
    setIsSaving(true);
    const newId = Date.now().toString();
    
    // Capture the current location snapshot for this image
    const currentLocation = location ? { ...location } : undefined;

    const newImage: CapturedImage = {
      id: newId,
      originalDataUrl: dataUrl,
      timestamp: Date.now(),
      location: currentLocation,
      sizeBytes: size,
      aiDescription: undefined,
      locationName: undefined
    };

    // Optimistic UI update
    setImages(prev => [newImage, ...prev]);
    
    // Simulate processing delay
    setTimeout(() => {
      setIsSaving(false);
    }, 800);

  }, [location]);

  const handleDelete = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  return (
    <div className="h-screen w-full flex flex-col bg-zinc-950 overflow-hidden">
      
      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden">
        {view === AppState.CAMERA && (
          <div className="absolute inset-0 animate-fade-in">
            <CameraView onCapture={handleCapture} location={location} />
          </div>
        )}
        
        {view === AppState.GALLERY && (
          <div className="absolute inset-0 animate-fade-in bg-zinc-950">
            <Gallery 
              images={images} 
              onBack={() => setView(AppState.CAMERA)}
              onDelete={handleDelete} 
            />
          </div>
        )}

        {/* Saving Indicator Overlay */}
        {isSaving && (
          <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
             <div className="bg-black/80 backdrop-blur-lg px-6 py-4 rounded-2xl flex flex-col items-center shadow-2xl border border-white/10">
               <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mb-2"></div>
               <p className="text-white text-sm font-medium">Saving...</p>
             </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="flex-none h-20 glass z-40 pb-safe px-6 flex justify-around items-center border-t border-white/5">
         <button 
           onClick={() => setView(AppState.CAMERA)}
           className={`flex flex-col items-center gap-1 transition-all duration-300 ${view === AppState.CAMERA ? 'text-indigo-400 scale-105' : 'text-gray-500 hover:text-gray-300'}`}
         >
           <div className={`p-2 rounded-full ${view === AppState.CAMERA ? 'bg-indigo-500/10' : ''}`}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
             </svg>
           </div>
           <span className="text-[10px] font-medium tracking-wide">Camera</span>
         </button>

         <div className="w-px h-8 bg-gray-800 mx-4"></div>

         <button 
           onClick={() => setView(AppState.GALLERY)}
           className={`flex flex-col items-center gap-1 transition-all duration-300 relative ${view === AppState.GALLERY ? 'text-indigo-400 scale-105' : 'text-gray-500 hover:text-gray-300'}`}
         >
           <div className={`p-2 rounded-full ${view === AppState.GALLERY ? 'bg-indigo-500/10' : ''}`}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
             </svg>
           </div>
           <span className="text-[10px] font-medium tracking-wide">Gallery</span>
           {images.length > 0 && (
             <span className="absolute top-1 right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500 border-2 border-black"></span>
             </span>
           )}
         </button>
      </nav>
    </div>
  );
}

export default App;