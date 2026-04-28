import { motion } from "framer-motion";

export const ProcessingLoader = () => {
  return (
    <motion.div
      className="flex flex-col items-center justify-center p-4 bg-accent/10 rounded-xl backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
      ></motion.div>

      <p className="mt-3 text-accent font-semibold text-sm">
        Processing your file...
      </p>
    </motion.div>
  );
};
