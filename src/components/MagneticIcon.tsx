import { motion, useMotionValue, useSpring } from "framer-motion";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { magnetic } from "@/lib/motionEngine";

const SHELL_MAX_PX = 6;
const INNER_MAX_PX = 10;

const MagneticIcon = ({ children, className = "" }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  const shellX = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });
  const shellY = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });
  const innerX = useSpring(useMotionValue(0), { stiffness: 340, damping: 18 });
  const innerY = useSpring(useMotionValue(0), { stiffness: 340, damping: 18 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduced);
  }, []);

  const reset = () => {
    shellX.set(0);
    shellY.set(0);
    innerX.set(0);
    innerY.set(0);
  };

  return (
    <motion.span
      ref={ref}
      style={enabled ? { x: shellX, y: shellY } : undefined}
      className={`group relative inline-flex ${className}`}
      onMouseMove={(event) => {
        if (!enabled || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const shell = magnetic(event.clientX, event.clientY, rect, SHELL_MAX_PX);
        const inner = magnetic(event.clientX, event.clientY, rect, INNER_MAX_PX);
        shellX.set(shell.x);
        shellY.set(shell.y);
        innerX.set(inner.x);
        innerY.set(inner.y);
      }}
      onMouseLeave={reset}
    >
      <motion.span
        style={enabled ? { x: innerX, y: innerY } : undefined}
        className="inline-flex items-center justify-center"
      >
        {children}
      </motion.span>
      <span className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-[var(--gold)] opacity-0 transition-opacity group-hover:opacity-100" />
    </motion.span>
  );
};

export default MagneticIcon;
