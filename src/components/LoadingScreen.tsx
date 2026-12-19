import { useEffect } from "react";
import { motion } from "framer-motion";

interface LoadingScreenProps {
  onComplete: () => void;
}

const LoadingScreen = ({ onComplete }: LoadingScreenProps) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: "var(--page-bg)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <div
          className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2"
          style={{
            borderColor: "var(--border-subtle)",
            borderTopColor: "var(--gold)",
          }}
        />
        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--muted-ink)" }}>
          Loading
        </p>
      </motion.div>
    </motion.div>
  );
};

export default LoadingScreen;
