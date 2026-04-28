# Spring Boot Backend Integration Guide for Smart Parking System

This guide will help you build an effective Spring Boot backend for your ML-powered Smart Parking Detection System.

## Architecture Overview

```
Frontend (React) → Spring Boot REST API → ML Model → Database
                         ↓
                   Video Stream Processing
```

## 1. Project Setup

### Dependencies (pom.xml)
```xml
<dependencies>
    <!-- Spring Boot Web -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    
    <!-- Spring Boot Data JPA -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    
    <!-- PostgreSQL/MySQL Driver -->
    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
        <scope>runtime</scope>
    </dependency>
    
    <!-- Python ML Model Integration (Jython or REST call) -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-webflux</artifactId>
    </dependency>
    
    <!-- File Upload -->
    <dependency>
        <groupId>commons-fileupload</groupId>
        <artifactId>commons-fileupload</artifactId>
        <version>1.5</version>
    </dependency>
    
    <!-- WebSocket for real-time updates -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-websocket</artifactId>
    </dependency>
</dependencies>
```

## 2. Application Properties

```properties
# application.properties
server.port=8080

# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/parking_system
spring.datasource.username=your_username
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# File Upload Configuration
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB

# ML Model Service URL (if running separately)
ml.model.service.url=http://localhost:5000

# CORS Configuration
cors.allowed.origins=http://localhost:8080,http://localhost:3000
```

## 3. Entity Models

### ParkingSlot.java
```java
@Entity
@Table(name = "parking_slots")
public class ParkingSlot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String slotNumber;
    private boolean isEmpty;
    private LocalDateTime lastUpdated;
    private String imageUrl;
    
    // Getters, setters, constructors
}
```

### ParkingSession.java
```java
@Entity
@Table(name = "parking_sessions")
public class ParkingSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String slotNumber;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Double costPerHour;
    private Double totalCost;
    
    // Getters, setters, constructors
}
```

## 4. REST Controllers

### ParkingController.java
```java
@RestController
@RequestMapping("/api/parking")
@CrossOrigin(origins = "${cors.allowed.origins}")
public class ParkingController {
    
    @Autowired
    private ParkingService parkingService;
    
    /**
     * Live detection - receives Base64 image from webcam
     */
    @PostMapping("/detect")
    public ResponseEntity<DetectionResponse> detect(@RequestBody DetectRequest request) {
        try {
            byte[] imageBytes = Base64.getDecoder().decode(request.getImage());
            DetectionResponse response = parkingService.detectParking(imageBytes);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new DetectionResponse(0, 0));
        }
    }
    
    /**
     * Analyze uploaded parking image
     */
    @PostMapping("/analyze-image")
    public ResponseEntity<DetectionResponse> analyzeImage(
            @RequestParam("image") MultipartFile image) {
        try {
            byte[] imageBytes = image.getBytes();
            DetectionResponse response = parkingService.detectParking(imageBytes);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new DetectionResponse(0, 0));
        }
    }
    
    /**
     * Analyze uploaded parking video
     */
    @PostMapping("/analyze-video")
    public ResponseEntity<DetectionResponse> analyzeVideo(
            @RequestParam("video") MultipartFile video) {
        try {
            DetectionResponse response = parkingService.analyzeVideo(video);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new DetectionResponse(0, 0));
        }
    }
    
    /**
     * Get current parking status
     */
    @GetMapping("/status")
    public ResponseEntity<ParkingStatus> getParkingStatus() {
        ParkingStatus status = parkingService.getCurrentStatus();
        return ResponseEntity.ok(status);
    }
    
    /**
     * Stream video feed (WebSocket or SSE)
     */
    @GetMapping("/video-stream")
    public SseEmitter streamVideo() {
        return parkingService.streamVideoAnalysis();
    }
    
    /**
     * Get parking history
     */
    @GetMapping("/history")
    public ResponseEntity<List<ParkingSession>> getHistory(
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        List<ParkingSession> history = parkingService.getHistory(startDate, endDate);
        return ResponseEntity.ok(history);
    }
}
```

## 5. Service Layer

### ParkingService.java
```java
@Service
public class ParkingService {
    
    @Autowired
    private ParkingSlotRepository parkingSlotRepository;
    
    @Autowired
    private MLModelClient mlModelClient;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    /**
     * Analyze image using ML model
     */
    public AnalysisResponse analyzeImage(MultipartFile image) throws IOException {
        // Save image temporarily
        String imagePath = saveImageTemporarily(image);
        
        // Call ML model (Python service via REST or direct integration)
        MLPrediction prediction = mlModelClient.predict(imagePath);
        
        // Update database
        updateParkingSlots(prediction);
        
        // Broadcast update via WebSocket
        broadcastUpdate();
        
        return new AnalysisResponse(
            prediction.getEmptySlots(),
            prediction.getTotalSlots(),
            prediction.getConfidence()
        );
    }
    
    /**
     * Get current parking status
     */
    public ParkingStatus getCurrentStatus() {
        long emptySlots = parkingSlotRepository.countByIsEmpty(true);
        long totalSlots = parkingSlotRepository.count();
        
        return new ParkingStatus(
            (int) emptySlots,
            (int) totalSlots,
            5.0 // Cost per hour
        );
    }
    
    /**
     * Stream video analysis using Server-Sent Events
     */
    public SseEmitter streamVideoAnalysis() {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        
        // Start video processing in background thread
        executorService.submit(() -> {
            try {
                while (true) {
                    // Get frame from video source
                    byte[] frame = videoService.getFrame();
                    
                    // Analyze frame
                    MLPrediction prediction = mlModelClient.predictFromBytes(frame);
                    
                    // Send update to client
                    emitter.send(SseEmitter.event()
                        .name("parking-update")
                        .data(prediction));
                    
                    Thread.sleep(1000); // Update every second
                }
            } catch (Exception e) {
                emitter.completeWithError(e);
            }
        });
        
        return emitter;
    }
    
    private void broadcastUpdate() {
        ParkingStatus status = getCurrentStatus();
        messagingTemplate.convertAndSend("/topic/parking-updates", status);
    }
}
```

## 6. ML Model Integration

### Option A: Separate Python Service (Recommended)

Create a Flask/FastAPI service for your ML model:

**Python Service (app.py)**
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from your_model import ParkingModel
import cv2
import numpy as np
import base64

app = Flask(__name__)
CORS(app)
model = ParkingModel.load('model.h5')

@app.route('/predict', methods=['POST'])
def predict():
    # For Base64 image (live detection)
    if 'image' in request.json:
        image_data = base64.b64decode(request.json['image'])
        image = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    # For file upload (image/video frame)
    elif 'file' in request.files:
        file = request.files['file']
        image = cv2.imdecode(np.frombuffer(file.read(), np.uint8), cv2.IMREAD_COLOR)
    
    # Run inference
    predictions = model.predict(image)
    empty_slots, filled_slots = count_slots(predictions)
    
    return jsonify({
        'empty_slots': empty_slots,
        'filled_slots': filled_slots,
        'confidence': float(np.mean(predictions.confidence))
    })

@app.route('/predict-video', methods=['POST'])
def predict_video():
    video_file = request.files['video']
    
    # Save temporarily
    temp_path = f'/tmp/{video_file.filename}'
    video_file.save(temp_path)
    
    # Process video frame-by-frame
    cap = cv2.VideoCapture(temp_path)
    empty_counts = []
    filled_counts = []
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
            
        predictions = model.predict(frame)
        empty, filled = count_slots(predictions)
        empty_counts.append(empty)
        filled_counts.append(filled)
    
    cap.release()
    
    # Return aggregated results (average or most common)
    return jsonify({
        'empty_slots': int(np.mean(empty_counts)),
        'filled_slots': int(np.mean(filled_counts))
    })

def count_slots(predictions):
    # Your logic to count empty vs filled from model predictions
    empty = np.sum(predictions.classes == 0)  # Assuming 0 = empty
    filled = np.sum(predictions.classes == 1)  # Assuming 1 = filled
    return empty, filled

if __name__ == '__main__':
    app.run(port=5000)
```

**Spring Boot Client (MLModelClient.java)**
```java
@Component
public class MLModelClient {
    
    @Value("${ml.model.service.url}")
    private String modelServiceUrl;
    
    private final WebClient webClient;
    
    public MLModelClient(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }
    
    public MLPrediction predict(String imagePath) {
        MultipartBodyBuilder builder = new MultipartBodyBuilder();
        builder.part("image", new FileSystemResource(imagePath));
        
        return webClient.post()
                .uri(modelServiceUrl + "/predict")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(builder.build()))
                .retrieve()
                .bodyToMono(MLPrediction.class)
                .block();
    }
}
```

### Option B: Direct Java Integration (Using DL4J)

If you prefer pure Java, use DeepLearning4J to load and run your model.

## 7. WebSocket Configuration

### WebSocketConfig.java
```java
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }
    
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOrigins("*")
                .withSockJS();
    }
}
```

## 8. CORS Configuration

### CorsConfig.java
```java
@Configuration
public class CorsConfig {
    
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("http://localhost:8080", "http://localhost:3000")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }
}
```

## 9. Response DTOs

### AnalysisResponse.java
```java
public class AnalysisResponse {
    private int emptySlots;
    private int totalSlots;
    private double confidence;
    private String message;
    
    // Constructors, getters, setters
}
```

### ParkingStatus.java
```java
public class ParkingStatus {
    private int emptySlots;
    private int totalSlots;
    private double costPerHour;
    private LocalDateTime lastUpdated;
    
    // Constructors, getters, setters
}
```

## 10. Testing Endpoints

Use the following curl commands to test:

```bash
# Live detection (Base64 image)
curl -X POST http://localhost:8080/api/parking/detect \
  -H "Content-Type: application/json" \
  -d '{"image":"base64_encoded_image_string_here"}'

# Upload image for analysis
curl -X POST http://localhost:8080/api/parking/analyze-image \
  -F "image=@parking_lot.jpg"

# Upload video for analysis
curl -X POST http://localhost:8080/api/parking/analyze-video \
  -F "video=@parking_video.mp4"

# Get current status
curl http://localhost:8080/api/parking/status

# Stream video (use EventSource in frontend)
curl http://localhost:8080/api/parking/video-stream
```

## 11. Connecting Frontend to Backend

Update your React frontend to use the actual backend URL:

```typescript
// In your React app
const API_BASE_URL = 'http://localhost:8080/api/parking';

// Upload image
const formData = new FormData();
formData.append('image', file);

const response = await fetch(`${API_BASE_URL}/analyze-image`, {
  method: 'POST',
  body: formData,
});

const result = await response.json();
console.log('Analysis result:', result);
```

## Best Practices

1. **Error Handling**: Always wrap ML model calls in try-catch blocks
2. **Caching**: Cache frequently accessed data using Redis
3. **Async Processing**: Use `@Async` for long-running ML operations
4. **Logging**: Use SLF4J for comprehensive logging
5. **Security**: Add authentication/authorization using Spring Security
6. **Monitoring**: Use Spring Actuator for health checks
7. **Documentation**: Use Swagger/OpenAPI for API documentation

## Next Steps

1. Set up your database
2. Implement the ML model Python service
3. Test each endpoint individually
4. Integrate with the React frontend
5. Add authentication and authorization
6. Deploy to production

For questions or issues, refer to:
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [OpenCV Java](https://opencv.org/java/)
- [WebSocket Guide](https://spring.io/guides/gs/messaging-stomp-websocket/)
