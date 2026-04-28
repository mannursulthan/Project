import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Square, Activity } from "lucide-react";

interface DetectionControlsProps {
  isDetecting: boolean;
  emptySlots: number;
  filledSlots: number;
  onStartDetection: () => void;
  onStopDetection: () => void;
  isLoading: boolean;
}

export const DetectionControls = ({
  isDetecting,
  emptySlots,
  filledSlots,
  onStartDetection,
  onStopDetection,
  isLoading,
}: DetectionControlsProps) => {
  const totalSlots = emptySlots + filledSlots;
  const occupancyRate = totalSlots > 0 ? ((filledSlots / totalSlots) * 100).toFixed(0) : '0';

  return (
    <Card className="bg-gradient-card shadow-lg border-border/50 overflow-hidden h-full">
      <div className="p-6 space-y-6 h-full flex flex-col">
        {/* Header */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Detection Controls
          </h2>
          <p className="text-muted-foreground text-sm">
            Monitor parking availability in real-time
          </p>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border border-border">
          <div className="flex items-center gap-3">
            <Activity className={`w-5 h-5 ${isDetecting ? 'text-success' : 'text-muted-foreground'}`} />
            <span className="font-semibold text-foreground">Status</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isDetecting ? 'bg-success animate-pulse-glow' : 'bg-muted-foreground'}`} />
            <span className={`text-sm font-medium ${isDetecting ? 'text-success' : 'text-muted-foreground'}`}>
              {isDetecting ? 'Detecting' : 'Idle'}
            </span>
          </div>
        </div>

        {/* Counters */}
        <div className="space-y-4 flex-1">
          <h3 className="font-semibold text-foreground">Slot Status</h3>
          
          {/* Empty Slots */}
          <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Empty Slots</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-success">{emptySlots}</span>
              <span className="text-muted-foreground">available</span>
            </div>
          </div>

          {/* Filled Slots */}
          <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Filled Slots</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-warning">{filledSlots}</span>
              <span className="text-muted-foreground">occupied</span>
            </div>
          </div>

          {/* Total & Occupancy */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-card border border-border rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Total</p>
              <p className="text-2xl font-bold text-foreground">{totalSlots}</p>
            </div>
            <div className="p-3 bg-card border border-border rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Occupancy</p>
              <p className="text-2xl font-bold text-accent">{occupancyRate}%</p>
            </div>
          </div>

          {/* Visual Progress */}
          <div className="space-y-2">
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

        {/* Control Buttons */}
        <div className="space-y-3 pt-4 border-t border-border">
          {!isDetecting ? (
            <Button
              variant="action"
              size="lg"
              className="w-full h-14 text-lg"
              onClick={onStartDetection}
              disabled={isLoading}
            >
              <Play className="w-6 h-6" />
              Start Detection
            </Button>
          ) : (
            <Button
              variant="destructive"
              size="lg"
              className="w-full h-14 text-lg"
              onClick={onStopDetection}
            >
              <Square className="w-6 h-6" />
              Stop Detection
            </Button>
          )}

          {isLoading && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              <span>Processing frame...</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
