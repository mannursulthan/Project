import { Card } from "@/components/ui/card";
import { Video, VideoOff } from "lucide-react";

interface VideoFeedProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  isActive: boolean;
  isDetecting: boolean;
}

export const VideoFeed = ({ videoRef, isActive, isDetecting }: VideoFeedProps) => {
  return (
    <Card className="bg-gradient-card shadow-lg border-border/50 overflow-hidden h-full">
      <div className="p-6 space-y-4 h-full flex flex-col">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Live Video Feed
          </h2>
          <div className="flex items-center gap-2">
            {isActive ? (
              <Video className="w-6 h-6 text-success" />
            ) : (
              <VideoOff className="w-6 h-6 text-muted-foreground" />
            )}
            <span className={`text-sm font-medium ${isActive ? 'text-success' : 'text-muted-foreground'}`}>
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Video Container */}
        <div className="relative flex-1 bg-muted rounded-lg overflow-hidden min-h-[400px] flex items-center justify-center">
          {!isActive && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <div className="text-center space-y-3">
                <VideoOff className="w-16 h-16 mx-auto text-muted-foreground/50" />
                <p className="text-muted-foreground">Click "Start Detection" to begin</p>
              </div>
            </div>
          )}
          
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover rounded-lg transition-opacity duration-300 ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Detection Indicator */}
          {isDetecting && (
            <div className="absolute top-4 right-4">
              <div className="flex items-center gap-2 bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-2 rounded-full shadow-glow">
                <span className="w-2 h-2 bg-primary-glow rounded-full animate-pulse" />
                <span className="text-sm font-medium">Detecting...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
