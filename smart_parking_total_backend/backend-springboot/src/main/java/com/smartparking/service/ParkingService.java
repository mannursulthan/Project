package com.smartparking.service;

import com.smartparking.client.MLModelClient;
import com.smartparking.dto.AnalysisResponse;
import com.smartparking.dto.ParkingStatus;
import com.smartparking.model.ParkingSession;
import com.smartparking.model.ParkingSlot;
import com.smartparking.repository.ParkingSessionRepository;
import com.smartparking.repository.ParkingSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;

@Service
public class ParkingService {

    @Autowired
    private ParkingSlotRepository parkingSlotRepository;

    @Autowired
    private ParkingSessionRepository parkingSessionRepository;

    @Autowired
    private MLModelClient mlModelClient;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private final ExecutorService executorService = Executors.newSingleThreadExecutor();

    public AnalysisResponse detectParking(byte[] imageBytes) {
        Map result = mlModelClient.predictFromBytes(imageBytes);
        int empty = ((Number) result.getOrDefault("empty_slots", 0)).intValue();
        int filled = ((Number) result.getOrDefault("filled_slots", 0)).intValue();

        // Update or create slots logic (simple)
        long totalSlots = parkingSlotRepository.count();
        ParkingStatus status = new ParkingStatus(empty, (int) totalSlots, 5.0);

        broadcastUpdate(status);

        return new AnalysisResponse(empty, (int) totalSlots, 0.0);
    }

    public AnalysisResponse analyzeVideo(MultipartFile video) throws IOException {
        File convFile = new File(System.getProperty("java.io.tmpdir") + "/" + video.getOriginalFilename());
        try (FileOutputStream fos = new FileOutputStream(convFile)) {
            fos.write(video.getBytes());
        }
        Map result = mlModelClient.predictVideo(convFile);
        int empty = ((Number) result.getOrDefault("empty_slots", 0)).intValue();
        int filled = ((Number) result.getOrDefault("filled_slots", 0)).intValue();
        long totalSlots = parkingSlotRepository.count();
        ParkingStatus status = new ParkingStatus(empty, (int) totalSlots, 5.0);
        broadcastUpdate(status);
        return new AnalysisResponse(empty, (int) totalSlots, 0.0);
    }

    public ParkingStatus getCurrentStatus() {
        long emptySlots = parkingSlotRepository.countByIsEmptyTrue();
        long totalSlots = parkingSlotRepository.count();
        return new ParkingStatus((int) emptySlots, (int) totalSlots, 5.0);
    }

    public void broadcastUpdate(ParkingStatus status) {
        messagingTemplate.convertAndSend("/topic/parking-updates", status);
    }

    public List<ParkingSession> getHistory(LocalDateTime from, LocalDateTime to) {
        return parkingSessionRepository.findAll().stream()
                .filter(s -> (from == null || !s.getStartTime().isBefore(from)) &&
                             (to == null || !s.getEndTime().isAfter(to)))
                .collect(Collectors.toList());
    }

    public void streamVideoAnalysis() {
        // Placeholder: implement SSE or WebSocket push in controller/service as needed.
    }
}
