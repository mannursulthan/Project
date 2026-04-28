// import { useState, useEffect, useRef } from "react";
// import { useWebcam } from "@/hooks/useWebcam";
// import { VideoFeed } from "@/components/VideoFeed";
// import { DetectionControls } from "@/components/DetectionControls";
// import { UploadControls } from "@/components/UploadControls";
// import { detectParking, analyzeImage, analyzeVideo } from "@/api/parkingApi";
// import { useToast } from "@/hooks/use-toast";
// import ResultCard from "@/components/ResultCard";
// import { Sparkles } from "lucide-react";

// const Index = () => {
//   const { toast } = useToast();
//   const { videoRef, canvasRef, isActive, error, startWebcam, stopWebcam, captureFrame } = useWebcam();

//   const [isDetecting, setIsDetecting] = useState(false);
//   const [emptySlots, setEmptySlots] = useState(0);
//   const [filledSlots, setFilledSlots] = useState(0);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isProcessingUpload, setIsProcessingUpload] = useState(false);
//   const [confidence, setConfidence] = useState<number | undefined>(undefined);

//   const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

//   // Real-time detection loop
//   useEffect(() => {
//     if (isDetecting && isActive) {
//       detectionIntervalRef.current = setInterval(async () => {
//         const frameBase64 = captureFrame();
//         if (!frameBase64) return;

//         setIsLoading(true);
//         try {
//           const response = await detectParking(frameBase64);
//           setEmptySlots(response.empty_slots);
//           setFilledSlots(response.filled_slots);
//           setConfidence(undefined); // confidence from live detection if any
//         } catch (err) {
//           console.error("Detection error:", err);
//           toast({
//             variant: "destructive",
//             title: "Detection Failed",
//             description: "Could not connect to backend. Make sure Spring Boot is running on localhost:8080",
//           });
//         } finally {
//           setIsLoading(false);
//         }
//       }, 1000);
//     } else if (detectionIntervalRef.current) {
//       clearInterval(detectionIntervalRef.current);
//       detectionIntervalRef.current = null;
//     }

//     return () => {
//       if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
//     };
//   }, [isDetecting, isActive, captureFrame, toast]);

//   // Webcam error
//   useEffect(() => {
//     if (error) {
//       toast({
//         variant: "destructive",
//         title: "Webcam Error",
//         description: error,
//       });
//     }
//   }, [error, toast]);

//   // Start/Stop detection
//   const handleStartDetection = async () => {
//     if (!isActive) await startWebcam();
//     setIsDetecting(true);
//     toast({ title: "Detection Started", description: "Analyzing parking slots every second..." });
//   };
//   const handleStopDetection = () => {
//     setIsDetecting(false);
//     stopWebcam();
//     toast({ title: "Detection Stopped", description: "Video feed disabled." });
//   };

//   // Upload Handlers
//   const handleImageUpload = async (file: File) => {
//     setIsProcessingUpload(true);
//     try {
//       toast({ title: "Analyzing Image", description: `Processing ${file.name}...` });
//       const response = await analyzeImage(file);
//       setEmptySlots(response.empty_slots);
//       setFilledSlots(response.filled_slots);
//       setConfidence(undefined); // Or set if API provides confidence
//       toast({
//         title: "Analysis Complete",
//         description: `Found ${response.empty_slots} empty and ${response.filled_slots} filled slots.`,
//       });
//     } catch (err) {
//       console.error(err);
//       toast({ variant: "destructive", title: "Upload Failed", description: "Could not analyze image." });
//     } finally {
//       setIsProcessingUpload(false);
//     }
//   };

//   const handleVideoUpload = async (file: File) => {
//     setIsProcessingUpload(true);
//     try {
//       toast({ title: "Analyzing Video", description: `Processing ${file.name}...` });
//       const response = await analyzeVideo(file);
//       setEmptySlots(response.empty_slots);
//       setFilledSlots(response.filled_slots);
//       setConfidence(undefined);
//       toast({
//         title: "Video Analysis Complete",
//         description: `Found ${response.empty_slots} empty and ${response.filled_slots} filled slots.`,
//       });
//     } catch (err) {
//       console.error(err);
//       toast({ variant: "destructive", title: "Upload Failed", description: "Could not analyze video." });
//     } finally {
//       setIsProcessingUpload(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-background">
//       {/* Hero Section */}
//       <header className="relative overflow-hidden border-b border-border">
//         <div className="absolute inset-0 bg-gradient-primary opacity-5" />
//         <div className="container mx-auto px-4 py-8 relative z-10">
//           <div className="max-w-6xl mx-auto">
//             <div className="flex items-center gap-3 mb-3">
//               <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
//                 <Sparkles className="w-4 h-4 text-accent" />
//                 <span className="text-xs font-medium text-accent">Real-Time AI Detection</span>
//               </div>
//             </div>
//             <h1 className="text-4xl md:text-5xl font-bold mb-2">
//               Smart Parking
//               <span className="ml-3 bg-gradient-primary bg-clip-text text-transparent">
//                 Detection System
//               </span>
//             </h1>
//             <p className="text-lg text-muted-foreground max-w-2xl">
//               Live webcam-based parking slot detection with instant analysis every second
//             </p>
//           </div>
//         </div>
//       </header>

//       {/* Main Dashboard */}
//       <main className="container mx-auto px-4 py-8">
//         <div className="max-w-6xl mx-auto space-y-6">
//           <div className="grid lg:grid-cols-3 gap-6">
//             {/* Video Feed */}
//             <div className="lg:col-span-2">
//               <VideoFeed videoRef={videoRef} isActive={isActive} isDetecting={isDetecting} />
//             </div>

//             {/* Detection Controls */}
//             <div className="lg:col-span-1">
//               <DetectionControls
//                 isDetecting={isDetecting}
//                 emptySlots={emptySlots}
//                 filledSlots={filledSlots}
//                 onStartDetection={handleStartDetection}
//                 onStopDetection={handleStopDetection}
//                 isLoading={isLoading}
//               />
//             </div>
//           </div>

//           {/* Upload Controls */}
//           <UploadControls
//             onImageUpload={handleImageUpload}
//             onVideoUpload={handleVideoUpload}
//             isProcessing={isProcessingUpload}
//           />

//           {/* Result Card */}
//           {(emptySlots + filledSlots > 0) && (
//             <ResultCard
//               emptySlots={emptySlots}
//               filledSlots={filledSlots}
//               totalSlots={emptySlots + filledSlots}
//               confidence={confidence}
//             />
//           )}
//         </div>
//       </main>

//       {/* Hidden canvas for frame capture */}
//       <canvas ref={canvasRef} style={{ display: "none" }} />
//     </div>
//   );
// };

// export default Index;


import { useState, useEffect, useRef } from "react";
import { useWebcam } from "@/hooks/useWebcam";
import { VideoFeed } from "@/components/VideoFeed";
import { DetectionControls } from "@/components/DetectionControls";
import { UploadControls } from "@/components/UploadControls";
import { detectParking, analyzeImage, analyzeVideo } from "@/api/parkingApi";
import { useToast } from "@/hooks/use-toast";
import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const { toast } = useToast();
  const { videoRef, canvasRef, isActive, error, startWebcam, stopWebcam, captureFrame } = useWebcam();

  const [isDetecting, setIsDetecting] = useState(false);
  const [emptySlots, setEmptySlots] = useState(0);
  const [filledSlots, setFilledSlots] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [confidence, setConfidence] = useState<number | undefined>(undefined);

  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  // Real-time detection loop
  useEffect(() => {
    if (isDetecting && isActive) {
      detectionIntervalRef.current = setInterval(async () => {
        const frameBase64 = captureFrame();
        if (!frameBase64) return;

        setIsLoading(true);
        try {
          const response = await detectParking(frameBase64);
          setEmptySlots(response.empty_slots);
          setFilledSlots(response.filled_slots);
          setConfidence(undefined); // confidence from live detection if any
        } catch (err) {
          console.error("Detection error:", err);
          toast({
            variant: "destructive",
            title: "Detection Failed",
            description: "Could not connect to backend. Make sure Spring Boot is running on localhost:8080",
          });
        } finally {
          setIsLoading(false);
        }
      }, 1000);
    } else if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }

    return () => {
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    };
  }, [isDetecting, isActive, captureFrame, toast]);

  // Webcam error
  useEffect(() => {
    if (error) {
      toast({
        variant: "destructive",
        title: "Webcam Error",
        description: error,
      });
    }
  }, [error, toast]);

  // Start/Stop detection
  const handleStartDetection = async () => {
    if (!isActive) await startWebcam();
    setIsDetecting(true);
    toast({ title: "Detection Started", description: "Analyzing parking slots every second..." });
  };

  const handleStopDetection = () => {
    setIsDetecting(false);
    stopWebcam();
    toast({ title: "Detection Stopped", description: "Video feed disabled." });
  };

  // Upload Handlers -- NOTE: Navigation added below
  const handleImageUpload = async (file: File) => {
    setIsProcessingUpload(true);
    try {
      toast({ title: "Analyzing Image", description: `Processing ${file.name}...` });
      const response = await analyzeImage(file);

      // Navigate to /result page, passing result in state
      navigate("/result", {
        state: {
          emptySlots: response.empty_slots,
          filledSlots: response.filled_slots,
          confidence: response.confidence ?? undefined,
        },
      });

      toast({
        title: "Analysis Complete",
        description: `Found ${response.empty_slots} empty and ${response.filled_slots} filled slots.`,
      });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not analyze image." });
    } finally {
      setIsProcessingUpload(false);
    }
  };

  const handleVideoUpload = async (file: File) => {
    setIsProcessingUpload(true);
    try {
      toast({ title: "Analyzing Video", description: `Processing ${file.name}...` });
      const response = await analyzeVideo(file);

      // Navigate to /result page, passing result in state
      navigate("/result", {
        state: {
          emptySlots: response.empty_slots,
          filledSlots: response.filled_slots,
          confidence: response.confidence ?? undefined,
        },
      });

      toast({
        title: "Video Analysis Complete",
        description: `Found ${response.empty_slots} empty and ${response.filled_slots} filled slots.`,
      });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not analyze video." });
    } finally {
      setIsProcessingUpload(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-primary opacity-5" />
        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
                <Sparkles className="w-4 h-4 text-accent" />
                <span className="text-xs font-medium text-accent">Real-Time AI Detection</span>
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              Smart Parking
              <span className="ml-3 bg-gradient-primary bg-clip-text text-transparent">
                Detection System
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Live webcam-based parking slot detection with instant analysis every second
            </p>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Video Feed */}
            <div className="lg:col-span-2">
              <VideoFeed videoRef={videoRef} isActive={isActive} isDetecting={isDetecting} />
            </div>
            {/* Detection Controls */}
            <div className="lg:col-span-1">
              <DetectionControls
                isDetecting={isDetecting}
                emptySlots={emptySlots}
                filledSlots={filledSlots}
                onStartDetection={handleStartDetection}
                onStopDetection={handleStopDetection}
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* Upload Controls */}
          <UploadControls
            onImageUpload={handleImageUpload}
            onVideoUpload={handleVideoUpload}
            isProcessing={isProcessingUpload}
          />

          {/* ResultCard REMOVED: Results show only on /result */}
        </div>
      </main>

      {/* Hidden canvas for frame capture */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default Index;
