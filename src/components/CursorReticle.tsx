import { useEffect, useRef } from "react";
import { ENGINE_CONFIG, expSmooth, pointerState, subscribeFrame } from "@/lib/motionEngine";

const CursorReticle = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let ringX = -100;
    let ringY = -100;
    let ringW = 30;
    let ringH = 30;
    let visible = false;

    const unsubscribe = subscribeFrame((dt) => {
      if (pointerState.isTouch || !pointerState.active) {
        if (visible) {
          visible = false;
          dot.style.opacity = "0";
          ring.style.opacity = "0";
        }
        return;
      }

      if (!visible) {
        visible = true;
        ringX = pointerState.x;
        ringY = pointerState.y;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }

      // Target dimensions based on hovered element & press state
      let targetW = 30;
      let targetH = 30;
      let borderColor = "var(--ink)";

      if (pointerState.mode === "text") {
        targetW = 3;
        targetH = 22;
        borderColor = "#e32b2b";
      } else if (pointerState.pressed) {
        targetW = 20;
        targetH = 20;
        borderColor = "#e32b2b";
      } else if (pointerState.mode === "interactive") {
        targetW = 46;
        targetH = 46;
        borderColor = "#e32b2b";
      }

      ringX = expSmooth(ringX, pointerState.x, ENGINE_CONFIG.CURSOR_RING_STIFFNESS, dt);
      ringY = expSmooth(ringY, pointerState.y, ENGINE_CONFIG.CURSOR_RING_STIFFNESS, dt);
      ringW = expSmooth(ringW, targetW, ENGINE_CONFIG.CURSOR_SCALE_STIFFNESS, dt);
      ringH = expSmooth(ringH, targetH, ENGINE_CONFIG.CURSOR_SCALE_STIFFNESS, dt);

      // 1:1 dot uses predicted coordinates for ultra-low perceived latency
      dot.style.transform = `translate3d(${pointerState.predX - 3}px, ${pointerState.predY - 3}px, 0)`;
      dot.style.opacity = pointerState.mode === "text" ? "0" : "1";

      ring.style.width = `${ringW.toFixed(1)}px`;
      ring.style.height = `${ringH.toFixed(1)}px`;
      ring.style.borderColor = borderColor;
      ring.style.transform = `translate3d(${(ringX - ringW * 0.5).toFixed(2)}px, ${(ringY - ringH * 0.5).toFixed(2)}px, 0)`;
    });

    return unsubscribe;
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] hidden md:block">
      <div
        ref={ringRef}
        style={{ opacity: 0, width: "30px", height: "30px" }}
        className="fixed left-0 top-0 border-2 border-[var(--ink)] transition-colors duration-100 will-change-transform"
      />
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed left-0 top-0 h-1.5 w-1.5 bg-[#e32b2b] will-change-transform"
      />
    </div>
  );
};

export default CursorReticle;
