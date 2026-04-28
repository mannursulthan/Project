# Smart Parking System - Frontend Complete Setup

## ✅ What's Been Built

Your complete React + TailwindCSS frontend is ready with:

### 🎨 Components
- **VideoFeed** - Live webcam display with status indicators
- **DetectionControls** - Real-time slot counters and control buttons
- **UploadControls** - Image and video file upload buttons
- **Dashboard Layout** - Professional 2-column responsive design

### 🔧 Utilities
- **useWebcam Hook** - Manages webcam access, frame capture, Base64 conversion
- **parkingApi.ts** - All API calls to Spring Boot backend using fetch

### 📊 Features Implemented
- ✅ Live webcam video feed
- ✅ "Start Detection" button for real-time analysis
- ✅ Automatic frame capture every 1 second
- ✅ Base64 frame conversion
- ✅ POST to `http://localhost:8080/api/parking/detect`
- ✅ **Image Upload** - Upload parking lot images for detection
- ✅ **Video Upload** - Upload parking lot videos for analysis
- ✅ Real-time Empty/Filled slot counters
- ✅ Status indicator (Detecting/Idle)
- ✅ Loading animation while processing
- ✅ Error handling with toast notifications
- ✅ Responsive layout (video left, controls right)
- ✅ Clean modern UI with gradients and animations

## 📁 Complete Project Structure

```
src/
├── api/
│   └── parkingApi.ts          # All API requests (fetch-based)
├── components/
│   ├── VideoFeed.tsx          # Webcam video component
│   ├── DetectionControls.tsx  # Counters & buttons
│   ├── UploadControls.tsx     # Image/video upload buttons
│   └── ui/                    # Shadcn UI components
├── hooks/
│   ├── useWebcam.ts           # Webcam management hook
│   └── use-toast.ts           # Toast notifications
├── pages/
│   └── Index.tsx              # Main dashboard page
└── index.css                  # Tailwind + design system
```

## 🚀 How It Works

### 1. User Flow Options

**Option A: Live Webcam Detection**
```
Click "Start Detection" 
    ↓
Webcam starts
    ↓
Every 1 second:
    - Capture current video frame
    - Convert to Base64
    - POST to /api/parking/detect
    - Update counters with response
```

**Option B: Upload Image**
```
Click "Upload Image"
    ↓
Select image file
    ↓
FormData upload to /api/parking/analyze-image
    ↓
Get detection results
    ↓
Update counters
```

**Option C: Upload Video**
```
Click "Upload Video"
    ↓
Select video file
    ↓
FormData upload to /api/parking/analyze-video
    ↓
Backend processes video (frame-by-frame)
    ↓
Get aggregated results
    ↓
Update counters
```

### 2. Frame Capture Process
```typescript
// useWebcam hook handles:
1. Request webcam access
2. Stream to <video> element
3. Capture frame to hidden <canvas>
4. Convert canvas to Base64 JPEG
5. Return Base64 string (without data URL prefix)
```

### 3. API Communication
```typescript
// src/api/parkingApi.ts

// 1. Live Detection
POST http://localhost:8080/api/parking/detect
Body: { "image": "base64_string_here" }
Response: { "empty_slots": 42, "filled_slots": 58 }

// 2. Image Upload
POST http://localhost:8080/api/parking/analyze-image
Body: FormData with 'image' field (multipart/form-data)
Response: { "empty_slots": 42, "filled_slots": 58 }

// 3. Video Upload
POST http://localhost:8080/api/parking/analyze-video
Body: FormData with 'video' field (multipart/form-data)
Response: { "empty_slots": 42, "filled_slots": 58 }
```

## 🔌 Spring Boot Integration

Your backend needs to handle three endpoints:

### 1. Live Detection Endpoint
```java
@PostMapping("/api/parking/detect")
public ResponseEntity<DetectionResponse> detect(@RequestBody DetectRequest request) {
    // request.image contains Base64 string
    
    // 1. Decode Base64 to image
    byte[] imageBytes = Base64.getDecoder().decode(request.getImage());
    
    // 2. Send to ML model
    MLResult result = mlService.detectParking(imageBytes);
    
    // 3. Return response
    return ResponseEntity.ok(new DetectionResponse(
        result.getEmptySlots(),
        result.getFilledSlots()
    ));
}
```

### 2. Image Upload Endpoint
```java
@PostMapping("/api/parking/analyze-image")
public ResponseEntity<DetectionResponse> analyzeImage(@RequestParam("image") MultipartFile image) {
    try {
        // 1. Get image bytes
        byte[] imageBytes = image.getBytes();
        
        // 2. Send to ML model
        MLResult result = mlService.detectParking(imageBytes);
        
        // 3. Return response
        return ResponseEntity.ok(new DetectionResponse(
            result.getEmptySlots(),
            result.getFilledSlots()
        ));
    } catch (IOException e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(new DetectionResponse(0, 0));
    }
}
```

### 3. Video Upload Endpoint
```java
@PostMapping("/api/parking/analyze-video")
public ResponseEntity<DetectionResponse> analyzeVideo(@RequestParam("video") MultipartFile video) {
    try {
        // 1. Save video temporarily
        File tempFile = File.createTempFile("parking_", ".mp4");
        video.transferTo(tempFile);
        
        // 2. Process video (extract frames and analyze)
        MLResult result = mlService.analyzeVideo(tempFile);
        
        // 3. Clean up
        tempFile.delete();
        
        // 4. Return aggregated results
        return ResponseEntity.ok(new DetectionResponse(
            result.getEmptySlots(),
            result.getFilledSlots()
        ));
    } catch (IOException e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(new DetectionResponse(0, 0));
    }
}
```

### Request/Response DTOs
```java
// Request DTO
public class DetectRequest {
    private String image; // Base64 string
    // getters, setters
}

// Response DTO
public class DetectionResponse {
    private int empty_slots;
    private int filled_slots;
    // getters, setters, constructor
}
```

## 🎯 Testing Without Backend

The frontend handles backend unavailability gracefully:
- Shows error toast if connection fails
- Continues trying every second
- Doesn't crash or stop detection

To test without backend running:
1. Click "Start Detection"
2. You'll see error toasts but app keeps working
3. Counters will stay at 0 until backend responds

## 🔥 Key Features

### Real-Time Detection
```typescript
// Automatic detection loop (every 1 second)
useEffect(() => {
  if (isDetecting && isActive) {
    setInterval(async () => {
      const frameBase64 = captureFrame();
      const response = await detectParking(frameBase64);
      updateCounters(response);
    }, 1000);
  }
}, [isDetecting, isActive]);
```

### Webcam Management
```typescript
// useWebcam hook provides:
- videoRef: Reference to <video> element
- canvasRef: Hidden canvas for frame capture
- isActive: Webcam status
- startWebcam(): Activate camera
- stopWebcam(): Release camera
- captureFrame(): Get Base64 frame
```

### Loading States
```typescript
// Shows spinner while waiting for backend response
{isLoading && (
  <div className="animate-spin">Processing...</div>
)}
```

## 🎨 UI Components

### Video Feed
- Full-size video display
- Active/Inactive status indicator
- "Detecting..." overlay when active
- Placeholder when inactive

### Detection Controls
- Status indicator (Idle/Detecting)
- Empty slots counter (green)
- Filled slots counter (amber)
- Total slots & occupancy rate
- Visual progress bar
- Start/Stop button with icons

## ⚙️ Configuration

### Change Backend URL
```typescript
// src/api/parkingApi.ts
const API_BASE_URL = 'http://localhost:8080/api/parking';

// Change to your backend URL:
const API_BASE_URL = 'https://your-backend.com/api/parking';
```

### Change Detection Frequency
```typescript
// src/pages/Index.tsx
setInterval(async () => {
  // ... detection code
}, 1000); // Change from 1000ms (1 second) to your preferred interval
```

### Adjust Video Quality
```typescript
// src/hooks/useWebcam.ts
const stream = await navigator.mediaDevices.getUserMedia({
  video: {
    width: { ideal: 1280 },  // Change resolution
    height: { ideal: 720 },
    facingMode: 'user',       // 'user' or 'environment'
  },
});

// Canvas to Base64 quality
canvas.toDataURL('image/jpeg', 0.8);  // 0.8 = 80% quality
```

## 🐛 Troubleshooting

### Webcam Not Working
**Issue**: "Permission denied" or blank video
**Fix**: 
- Allow camera permissions in browser
- Use HTTPS (webcam requires secure context)
- Check browser console for specific errors

### Backend Connection Failed
**Issue**: "Detection Failed" toast appears
**Fix**:
- Ensure Spring Boot is running on port 8080
- Check CORS is enabled in Spring Boot
- Verify endpoint URL is correct
- Check browser Network tab for request details

### Counters Not Updating
**Issue**: Slots stay at 0
**Fix**:
- Check backend is returning correct JSON format
- Verify response has `empty_slots` and `filled_slots` fields
- Check browser console for parsing errors

## 📝 Example Backend Response

Correct format:
```json
{
  "empty_slots": 42,
  "filled_slots": 58
}
```

❌ Wrong formats:
```json
// Wrong: camelCase
{"emptySlots": 42, "filledSlots": 58}

// Wrong: different field names
{"available": 42, "occupied": 58}
```

## 🚀 Next Steps

1. **Start Spring Boot backend** on port 8080
2. **Implement `/api/parking/detect` endpoint**
3. **Test with curl**:
   ```bash
   curl -X POST http://localhost:8080/api/parking/detect \
     -H "Content-Type: application/json" \
     -d '{"image":"base64_test_string"}'
   ```
4. **Click "Start Detection"** in the frontend
5. **Watch counters update** in real-time!

## 🎉 You're All Set!

Your frontend is production-ready and waiting for your Spring Boot backend to come online. The UI is polished, the code is clean, and error handling is robust.

Just implement the backend endpoint and you'll have a fully functional Smart Parking Detection System!
