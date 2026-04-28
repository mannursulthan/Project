package com.smartparking.controller;

import com.smartparking.dto.AnalysisResponse;
import com.smartparking.dto.ParkingStatus;
import com.smartparking.model.ParkingSession;
import com.smartparking.service.ParkingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/parking")
//@CrossOrigin(origins = "${cors.allowed.origins}")
public class ParkingController {

    @Autowired
    private ParkingService parkingService;

    @PostMapping("/detect")
    public ResponseEntity<AnalysisResponse> detect(@RequestBody DetectRequest request) {
        try {
            byte[] imageBytes = java.util.Base64.getDecoder().decode(request.getImage());
            AnalysisResponse response = parkingService.detectParking(imageBytes);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new AnalysisResponse(0, 0, 0.0));
        }
    }

    @PostMapping("/analyze-image")
    public ResponseEntity<AnalysisResponse> analyzeImage(@RequestParam("image") MultipartFile image) {
        try {
            byte[] imageBytes = image.getBytes();
            AnalysisResponse response = parkingService.detectParking(imageBytes);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new AnalysisResponse(0, 0, 0.0));
        }
    }

    @PostMapping("/analyze-video")
    public ResponseEntity<AnalysisResponse> analyzeVideo(@RequestParam("video") MultipartFile video) {
        try {
            AnalysisResponse response = parkingService.analyzeVideo(video);
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            return ResponseEntity.status(500).body(new AnalysisResponse(0, 0, 0.0));
        }
    }

    @GetMapping("/status")
    public ResponseEntity<ParkingStatus> status() {
        ParkingStatus status = parkingService.getCurrentStatus();
        return ResponseEntity.ok(status);
    }

    @GetMapping("/history")
    public ResponseEntity<List<ParkingSession>> history(
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        List<ParkingSession> history = parkingService.getHistory(startDate, endDate);
        return ResponseEntity.ok(history);
    }
}
