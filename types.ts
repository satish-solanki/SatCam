export interface GeoLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface CapturedImage {
  id: string;
  originalDataUrl: string; // The full processed image with watermark
  timestamp: number;
  location?: GeoLocation;
  locationName?: string; // AI-identified place name or address
  aiDescription?: string;
  sizeBytes: number;
}

export enum AppState {
  CAMERA = 'CAMERA',
  GALLERY = 'GALLERY',
  PREVIEW = 'PREVIEW'
}