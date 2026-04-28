import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { CheckCircle, XCircle, Car } from "lucide-react";

interface ResultCardProps {
  emptySlots: number;
  filledSlots: number;
  totalSlots: number;
  confidence?: number; // optional confidence (0 to 1)
}

const ResultCard: React.FC<ResultCardProps> = ({
  emptySlots,
  filledSlots,
  totalSlots,
  confidence,
}) => {
  // Convert confidence (typically 0 to 1) to percentage for display
  const confidencePercentage = confidence != null ? Math.round(confidence * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <Card className="p-6 rounded-2xl bg-white/75 backdrop-blur-xl shadow-2xl border border-gray-200 hover:shadow-3xl transition">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          Parking Analysis Result
        </h2>

        <div className="space-y-4 text-lg">
          {/* Empty Slots */}
          <div className="flex items-center gap-3 text-green-600 font-semibold">
            <CheckCircle className="w-6 h-6" />
            Empty Slots: {emptySlots}
          </div>

          {/* Filled Slots */}
          <div className="flex items-center gap-3 text-red-600 font-semibold">
            <XCircle className="w-6 h-6" />
            Filled Slots: {filledSlots}
          </div>

          {/* Total Slots */}
          <div className="flex items-center gap-3 text-blue-600 font-semibold">
            <Car className="w-6 h-6" />
            Total Slots: {totalSlots}
          </div>

          {/* Confidence Bar */}
          {confidence != null && (
            <div className="mt-4">
              <p className="font-semibold text-gray-700 mb-1">
                Confidence: {confidencePercentage}%
              </p>
              <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-green-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${confidencePercentage}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default ResultCard;
