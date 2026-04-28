package com.smartparking.dto;

import java.time.LocalDateTime;

public class ParkingStatus {
    private int emptySlots;
    private int totalSlots;
    private double costPerHour;
    private LocalDateTime lastUpdated;

    public ParkingStatus() {}

    public ParkingStatus(int emptySlots, int totalSlots, double costPerHour) {
        this.emptySlots = emptySlots;
        this.totalSlots = totalSlots;
        this.costPerHour = costPerHour;
        this.lastUpdated = LocalDateTime.now();
    }

    // getters and setters
    public int getEmptySlots() { return emptySlots; }
    public void setEmptySlots(int emptySlots) { this.emptySlots = emptySlots; }

    public int getTotalSlots() { return totalSlots; }
    public void setTotalSlots(int totalSlots) { this.totalSlots = totalSlots; }

    public double getCostPerHour() { return costPerHour; }
    public void setCostPerHour(double costPerHour) { this.costPerHour = costPerHour; }

    public LocalDateTime getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(LocalDateTime lastUpdated) { this.lastUpdated = lastUpdated; }
}
