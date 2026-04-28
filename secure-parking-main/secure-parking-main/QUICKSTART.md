# Quick Start Guide - Smart Parking System

Get your Smart Parking Detection System up and running in minutes!

## Overview

Your application has two main components:
1. **Frontend (React)** - Already built and ready! Beautiful UI with upload/video buttons
2. **Backend (Spring Boot)** - Follow this guide to build it

## Frontend is Ready! ✅

The React frontend includes:
- ✅ Beautiful tech-inspired UI with blue/cyan theme
- ✅ Image upload button with file selection
- ✅ Video feed access button
- ✅ Real-time parking status display (slots, cost)
- ✅ Responsive design
- ✅ Toast notifications

## Backend Setup (Step-by-Step)

### Step 1: Create Spring Boot Project

Use [Spring Initializr](https://start.spring.io/) with these settings:
- **Project**: Maven
- **Language**: Java
- **Spring Boot**: 3.2.x (latest stable)
- **Dependencies**: 
  - Spring Web
  - Spring Data JPA
  - PostgreSQL Driver (or MySQL)
  - Lombok (optional, for cleaner code)

### Step 2: Basic Project Structure

```
parking-backend/
├── src/main/java/com/parking/
│   ├── ParkingApplication.java
│   ├── controller/
│   │   └── ParkingController.java
│   ├── service/
│   │   ├── ParkingService.java
│   │   └── MLModelClient.java
│   ├── model/
│   │   ├── ParkingSlot.java
│   │   └── ParkingSession.java
│   ├── repository/
│   │   └── ParkingSlotRepository.java
│   └── dto/
│       ├── AnalysisResponse.java
│       └── ParkingStatus.java
└── src/main/resources/
    └── application.properties
```

### Step 3: Essential Code

#### application.properties
```properties
server.port=8080
spring.servlet.multipart.max-file-size=10MB
ml.model.service.url=http://localhost:5000
```

#### Minimal Controller (Start Here!)
```java
@RestController
@RequestMapping("/api/parking")
@CrossOrigin(origins = "*")
public class ParkingController {
    
    @PostMapping("/analyze-image")
    public ResponseEntity<?> analyzeImage(@RequestParam("image") MultipartFile image) {
        // For now, return mock data
        Map<String, Object> response = new HashMap<>();
        response.put("emptySlots", 42);
        response.put("totalSlots", 100);
        response.put("confidence", 0.95);
        response.put("message", "Image received: " + image.getOriginalFilename());
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/status")
    public ResponseEntity<?> getStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("emptySlots", 42);
        status.put("totalSlots", 100);
        status.put("costPerHour", 5.0);
        
        return ResponseEntity.ok(status);
    }
}
```

### Step 4: Run Backend

```bash
cd parking-backend
./mvnw spring-boot:run
```

Backend will run on `http://localhost:8080`

### Step 5: Update Frontend to Connect

The frontend is already configured to work! Just make sure your backend is running.

The frontend code already includes:
```typescript
// Image upload
const formData = new FormData();
formData.append('image', file);
await fetch('http://localhost:8080/api/parking/analyze-image', {
  method: 'POST',
  body: formData,
});

// Get status
await fetch('http://localhost:8080/api/parking/status');
```

## Integration with Your ML Model

### Option 1: Separate Python Service (Easiest)

1. **Create Python Flask API** (5 minutes):

```python
# ml_service.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import your_model  # Your existing ML model

app = Flask(__name__)
CORS(app)

@app.route('/predict', methods=['POST'])
def predict():
    file = request.files['image']
    # Your ML model prediction logic here
    empty_count, total_count = your_model.detect_parking(file)
    
    return jsonify({
        'empty_slots': empty_count,
        'total_slots': total_count,
        'confidence': 0.95
    })

if __name__ == '__main__':
    app.run(port=5000)
```

2. **Run Python Service**:
```bash
python ml_service.py
```

3. **Update Spring Boot to Call Python**:
```java
@Service
public class MLModelClient {
    private final RestTemplate restTemplate = new RestTemplate();
    
    public MLPrediction predict(MultipartFile image) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);
        
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("image", image.getResource());
        
        HttpEntity<MultiValueMap<String, Object>> requestEntity = 
            new HttpEntity<>(body, headers);
        
        return restTemplate.postForObject(
            "http://localhost:5000/predict",
            requestEntity,
            MLPrediction.class
        );
    }
}
```

### Option 2: Video Feed Integration

For video, you have two approaches:

**A. Client-Side Processing** (Simpler)
```typescript
// Frontend directly accesses video
const video = document.createElement('video');
video.src = 'your-video-source';

// Capture frames and send to backend
setInterval(() => {
  const canvas = document.createElement('canvas');
  canvas.getContext('2d').drawImage(video, 0, 0);
  canvas.toBlob(blob => {
    // Send blob to backend for analysis
  });
}, 1000); // Every second
```

**B. Server-Side Streaming** (Advanced)
```java
// Spring Boot streams analysis results
@GetMapping("/video-stream")
public SseEmitter streamVideo() {
    SseEmitter emitter = new SseEmitter();
    // Process video frames and emit updates
    return emitter;
}
```

## Testing Your Setup

### 1. Test Backend Directly
```bash
# Test status endpoint
curl http://localhost:8080/api/parking/status

# Test image upload
curl -F "image=@test_parking.jpg" \
  http://localhost:8080/api/parking/analyze-image
```

### 2. Test with Frontend
1. Run your React app (already running in Lovable)
2. Click "Upload Parking Image"
3. Select an image
4. Check browser console and toast notifications
5. See parking status update

## Common Issues & Solutions

### CORS Errors
Add `@CrossOrigin(origins = "*")` to your controller or configure globally.

### File Upload Fails
Increase size limit in `application.properties`:
```properties
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB
```

### Can't Connect to Backend
- Ensure Spring Boot is running on port 8080
- Check firewall settings
- Verify frontend is using correct URL

### ML Model Not Working
- Start with mock data first
- Test Python service independently
- Check logs for detailed errors

## Production Deployment

### Frontend (Lovable)
Already handled! Just click "Publish" in Lovable.

### Backend
Deploy Spring Boot to:
- **Heroku**: Easy, free tier available
- **AWS EC2**: More control
- **Google Cloud Run**: Serverless
- **Railway**: Modern, simple

### ML Model Service
Deploy Python service to:
- **AWS Lambda** (serverless)
- **Google Cloud Functions**
- **Docker container** on any cloud

## Next Steps

1. ✅ Frontend is done and beautiful!
2. ⬜ Create basic Spring Boot backend (30 min)
3. ⬜ Connect to your ML model (1 hour)
4. ⬜ Test image upload flow
5. ⬜ Add video feed processing
6. ⬜ Deploy to production

## Need Help?

Refer to `BACKEND_GUIDE.md` for detailed implementation examples, or ask for specific help with:
- Database setup
- ML model integration
- Video processing
- Authentication
- Deployment

**Your frontend is production-ready! Focus on building the backend to match the beautiful UI.** 🚀
