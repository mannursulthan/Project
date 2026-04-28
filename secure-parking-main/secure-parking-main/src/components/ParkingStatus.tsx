import { Card } from "@/components/ui/card";
import { ParkingCircle, DollarSign } from "lucide-react";

interface ParkingStatusProps {
  emptySlots: number;
  totalSlots: number;
  costPerHour: number;
}

export const ParkingStatus = ({ emptySlots, totalSlots, costPerHour }: ParkingStatusProps) => {
  const occupiedSlots = totalSlots - emptySlots;
  const occupancyRate = ((occupiedSlots / totalSlots) * 100).toFixed(0);

  return (
    <Card className="bg-gradient-card shadow-lg border-border/50 overflow-hidden">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Parking Status
          </h2>
          <div className="relative">
            <div className="absolute inset-0 bg-accent/20 rounded-full animate-pulse-glow" />
            <ParkingCircle className="w-8 h-8 text-accent relative z-10" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">Available Slots</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-success">{emptySlots}</span>
              <span className="text-muted-foreground">/ {totalSlots}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">Occupancy Rate</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-foreground">{occupancyRate}%</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-accent" />
              <span className="text-muted-foreground font-medium">Cost per Hour</span>
            </div>
            <span className="text-2xl font-bold text-accent">${costPerHour}</span>
          </div>
        </div>

        {/* Visual occupancy indicator */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Empty</span>
            <span>Full</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-primary transition-all duration-500"
              style={{ width: `${occupancyRate}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  );
};
