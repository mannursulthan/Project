import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Video, Upload } from "lucide-react";

interface UploadControlsProps {
  onImageUpload: (file: File) => void;
  onVideoUpload: (file: File) => void;
  isProcessing: boolean;
}

export const UploadControls = ({ onImageUpload, onVideoUpload, isProcessing }: UploadControlsProps) => {

  const handleImageClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        onImageUpload(file);
        input.value = ""; // reset input to allow same file upload again
      }
    };
    input.click();
  };

  const handleVideoClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "video/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        onVideoUpload(file);
        input.value = ""; // reset input
      }
    };
    input.click();
  };

  return (
    <Card className="bg-gradient-card shadow-lg border-border/50 overflow-hidden">
      <div className="p-6 space-y-4">
        {/* Header */}
        <div>
          <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
            <Upload className="w-5 h-5 text-accent" />
            Upload for Analysis
          </h3>
          <p className="text-sm text-muted-foreground">
            Upload parking images or videos for instant detection
          </p>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            variant="secondary"
            size="lg"
            className="h-16"
            onClick={handleImageClick}
            disabled={isProcessing}
          >
            <Camera className="w-5 h-5" />
            Upload Image
          </Button>

          <Button
            variant="secondary"
            size="lg"
            className="h-16"
            onClick={handleVideoClick}
            disabled={isProcessing}
          >
            <Video className="w-5 h-5" />
            Upload Video
          </Button>
        </div>

        {/* Loader */}
        {isProcessing && (
          <div className="flex items-center justify-center gap-2 p-3 bg-accent/10 rounded-lg">
            <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-accent font-medium">Processing upload...</span>
          </div>
        )}
      </div>
    </Card>
  );
};
