// API helper for Smart Parking System

const API_BASE_URL = 'http://localhost:8080/api/parking';

export interface DetectionResponse {
  empty_slots: number;
  filled_slots: number;
}

export interface AnalysisResponse {
  emptySlots: number;
  totalSlots: number;
  confidence?: number;
  message?: string;
}

/**
 * Centralized fetch handler
 */
const handleFetch = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
};

/**
 * Send video frame to backend for parking detection
 */
export const detectParking = async (imageBase64: string): Promise<DetectionResponse> => {
  return handleFetch<DetectionResponse>(`${API_BASE_URL}/detect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageBase64 }),
  });
};

/**
 * Upload image file for analysis
 */
export const analyzeImage = async (file: File): Promise<DetectionResponse> => {
  const formData = new FormData();
  formData.append('image', file);

  const result = await handleFetch<any>(`${API_BASE_URL}/analyze-image`, {
    method: 'POST',
    body: formData,
  });

  // Map response safely
  const empty = result.emptySlots ?? result.empty_slots ?? 0;
  const filled =
    result.filledSlots ??
    result.filled_slots ??
    (result.totalSlots != null ? result.totalSlots - empty : 0);

  return { empty_slots: empty, filled_slots: filled };
};

/**
 * Upload video file for analysis
 */
export const analyzeVideo = async (file: File): Promise<DetectionResponse> => {
  const formData = new FormData();
  formData.append('video', file);

  const result = await handleFetch<any>(`${API_BASE_URL}/analyze-video`, {
    method: 'POST',
    body: formData,
  });

  const empty = result.emptySlots ?? result.empty_slots ?? 0;
  const filled =
    result.filledSlots ??
    result.filled_slots ??
    (result.totalSlots != null ? result.totalSlots - empty : 0);

  return { empty_slots: empty, filled_slots: filled };
};

/**
 * Get current parking status
 */
export const getParkingStatus = async (): Promise<DetectionResponse> => {
  return handleFetch<DetectionResponse>(`${API_BASE_URL}/status`);
};

/**
 * Convert canvas to Base64 string
 */
export const canvasToBase64 = (canvas: HTMLCanvasElement): string => {
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
};
