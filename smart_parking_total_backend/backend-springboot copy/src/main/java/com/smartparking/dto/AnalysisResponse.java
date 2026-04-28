package com.smartparking.dto;

public class AnalysisResponse {
    private int emptySlots;
    private int totalSlots;
    private double confidence;
    private String message;

    public AnalysisResponse() {}

    public AnalysisResponse(int emptySlots, int totalSlots, double confidence) {
        this.emptySlots = emptySlots;
        this.totalSlots = totalSlots;
        this.confidence = confidence;
    }

    // getters and setters
    public int getEmptySlots() { return emptySlots; }
    public void setEmptySlots(int emptySlots) { this.emptySlots = emptySlots; }

    public int getTotalSlots() { return totalSlots; }
    public void setTotalSlots(int totalSlots) { this.totalSlots = totalSlots; }

    public double getConfidence() { return confidence; }
    public void setConfidence(double confidence) { this.confidence = confidence; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
