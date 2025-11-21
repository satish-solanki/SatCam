import React, { useState } from 'react';
import { CapturedImage } from '../types';
import { formatBytes } from '../utils/cameraUtils';

interface GalleryProps {
  images: CapturedImage[];
  onBack: () => void;
  onDelete: (id: string) => void;
}

export const Gallery: React.FC<GalleryProps> = ({ images, onBack, onDelete }) => {
  const [selectedImage, setSelectedImage] = useState<CapturedImage | null>(null);

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center animate-fade-in">
        <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        </div>
        <h2 className="text-xl font-semibold text-white mb-2">No photos yet</h2>
        <p className="text-gray-400 text-sm mb-8 max-w-xs">Photos you take will appear here.</p>
        <button 
          onClick={onBack}
          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-full transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
        >
          Open Camera
        </button>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 pb-32 animate-fade-in">
      <div className="flex items-center justify-between mb-6 sticky top-0 z-10 py-2 glass-panel -mx-4 px-6 border-x-0 border-t-0">
        <h2 className="text-xl font-bold text-white tracking-tight">Library</h2>
        <span className="text-xs font-medium px-2 py-1 bg-gray-800 rounded-md text-gray-400 border border-gray-700">{images.length}</span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {images.map((img) => (
          <div 
            key={img.id} 
            onClick={() => setSelectedImage(img)}
            className="aspect-square relative group cursor-pointer rounded-xl overflow-hidden bg-gray-800 border border-gray-800 hover:border-gray-600 transition-all"
          >
            <img src={img.originalDataUrl} alt="Captured" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
          </div>
        ))}
      </div>

      {/* Image Detail Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black animate-fade-in">
           {/* Modal Header */}
           <div className="flex-none p-4 flex justify-between items-center bg-black/50 backdrop-blur-md absolute top-0 left-0 right-0 z-10">
              <button 
                onClick={() => setSelectedImage(null)}
                className="p-2 rounded-full bg-black/20 text-white hover:bg-white/10 backdrop-blur-md"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="flex gap-2">
                 <a 
                   href={selectedImage.originalDataUrl} 
                   download={`geosnap_${selectedImage.id}.jpg`}
                   className="p-2 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                   </svg>
                 </a>
                 <button 
                    onClick={() => {
                        onDelete(selectedImage.id);
                        setSelectedImage(null);
                    }}
                    className="p-2 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                 </button>
              </div>
           </div>

           {/* Image Content */}
           <div className="flex-1 flex items-center justify-center bg-zinc-900 relative overflow-hidden">
              <img src={selectedImage.originalDataUrl} className="max-w-full max-h-full object-contain shadow-2xl" alt="Detail" />
           </div>

           {/* Info Sheet */}
           <div className="flex-none bg-zinc-900 p-6 rounded-t-3xl -mt-6 relative z-20 border-t border-gray-800 animate-slide-up">
              <div className="w-12 h-1.5 bg-gray-700 rounded-full mx-auto mb-6 opacity-50"></div>
              
              <div className="flex items-start justify-between mb-6">
                <div>
                    <h3 className="text-white font-semibold text-lg">{new Date(selectedImage.timestamp).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
                    <p className="text-gray-400 text-sm">{new Date(selectedImage.timestamp).toLocaleTimeString()}</p>
                </div>
                <div className="text-right">
                    <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-800 border border-gray-700 text-xs text-gray-300 font-mono">
                        {formatBytes(selectedImage.sizeBytes)}
                    </div>
                </div>
              </div>

              {/* Location Info */}
              {selectedImage.location && (
                <div className="mb-8 flex items-start gap-3 p-4 bg-gray-800/50 rounded-xl border border-gray-700/50">
                   <div className="p-2 bg-amber-500/10 rounded-lg mt-1">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                       </svg>
                   </div>
                   <div className="flex-1">
                       <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">GPS Location</p>
                       
                       <div className="grid grid-cols-2 gap-4 mt-2">
                         <div>
                            <p className="text-[10px] text-gray-500 uppercase">Latitude</p>
                            <p className="text-base text-white font-mono font-medium">{selectedImage.location.latitude.toFixed(6)}</p>
                         </div>
                         <div>
                            <p className="text-[10px] text-gray-500 uppercase">Longitude</p>
                            <p className="text-base text-white font-mono font-medium">{selectedImage.location.longitude.toFixed(6)}</p>
                         </div>
                       </div>
                   </div>
                </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};