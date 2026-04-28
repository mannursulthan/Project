import { useLocation, useNavigate } from "react-router-dom";
import ResultCard from "../components/ResultCard";

const Result = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { emptySlots, filledSlots, confidence } = location.state || {};

  if (emptySlots === undefined || filledSlots === undefined) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="mb-3 text-lg">No results to display.</p>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={() => navigate("/")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex justify-center items-center">
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Detection Result</h1>
        <ResultCard
          emptySlots={emptySlots}
          filledSlots={filledSlots}
          totalSlots={emptySlots + filledSlots}
          confidence={confidence}
        />
        <button className="mt-6 px-4 py-2 bg-blue-600 text-white rounded" onClick={() => navigate("/")}>
          Back to Dashboard
        </button>
      </main>
    </div>
  );
};

export default Result;
