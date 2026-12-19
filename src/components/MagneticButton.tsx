import { motion, useMotionValue, useSpring } from "framer-motion";
import { type ButtonHTMLAttributes, type ReactNode, useEffect, useRef, useState } from "react";
import { magnetic } from "@/lib/motionEngine";

const SHELL_MAX_PX = 6;
const INNER_MAX_PX = 10;

const MagneticButton = ({
  children,
  className = "",
  onMouseMove,
  onMouseLeave,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [enabled, setEnabled] = useState(false);

  const shellX = useSpring(useMotionValue(0), { stiffness: 280, damping: 22 });
  const shellY = useSpring(useMotionValue(0), { stiffness: 280, damping: 22 });
  const innerX = useSpring(useMotionValue(0), { stiffness: 320, damping: 20 });
  const innerY = useSpring(useMotionValue(0), { stiffness: 320, damping: 20 });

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
    <motion.button
      ref={ref}
      {...(props as Record<string, unknown>)}
      style={enabled ? { x: shellX, y: shellY } : undefined}
      className={className}
      onMouseMove={(event) => {
        onMouseMove?.(event);
        if (!enabled || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const shell = magnetic(event.clientX, event.clientY, rect, SHELL_MAX_PX);
        const inner = magnetic(event.clientX, event.clientY, rect, INNER_MAX_PX);
        shellX.set(shell.x);
        shellY.set(shell.y);
        innerX.set(inner.x);
        innerY.set(inner.y);
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        reset();
      }}
    >
      <motion.span
        style={enabled ? { x: innerX, y: innerY } : undefined}
        className="inline-flex items-center justify-center gap-2"
      >
        {children}
      </motion.span>
    </motion.button>
  );
};

export default MagneticButton;
