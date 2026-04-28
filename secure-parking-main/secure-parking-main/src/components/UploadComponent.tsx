import React, { useRef, useState } from "react";
import { analyzeImage, analyzeVideo, DetectionResponse } from "@/api/parkingApi";
import { UploadControls } from "./UploadControls";
import ResultCard from "./ResultCard";
import { ProcessingLoader } from "./ProcessingLoader";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

interface Result {
  emptySlots: number;
  filledSlots: number;
  totalSlots: number;
}

const UploadComponent: React.FC = () => {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  // Open file selector
  const selectImage = () => imageInputRef.current?.click();
  const selectVideo = () => videoInputRef.current?.click();

  // Handle Image Upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsProcessing(true);
    setError("");
    setResult(null);

    try {
      const response: DetectionResponse = await analyzeImage(file);

      setResult({
        emptySlots: response.empty_slots,
        filledSlots: response.filled_slots,
        totalSlots: response.empty_slots + response.filled_slots,
      });
    } catch (err) {
      console.error(err);
      setError("❌ Failed to analyze image.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Video Upload
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError("");
    setResult(null);

    try {
      const response: DetectionResponse = await analyzeVideo(file);

      setResult({
        emptySlots: response.empty_slots,
        filledSlots: response.filled_slots,
        totalSlots: response.empty_slots + response.filled_slots,
      });
    } catch (err) {
      console.error(err);
      setError("❌ Failed to analyze video.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div
      className="w-full max-w-2xl mx-auto space-y-6 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Upload Buttons */}
      <UploadControls
        onImageUpload={selectImage}
        onVideoUpload={selectVideo}
        isProcessing={isProcessing}
      />

      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleImageUpload}
      />

      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        hidden
        onChange={handleVideoUpload}
      />

      {/* Loader */}
      {isProcessing && <ProcessingLoader />}

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center font-medium">
          {error}
        </Card>
      )}

      {/* Result Card */}
      {result && <ResultCard {...result} />}
    </motion.div>
  );
};

export default UploadComponent;
