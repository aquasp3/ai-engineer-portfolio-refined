import { useEffect, useRef } from "react";

const CursorReticle = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || reduced) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let frame = 0;

    const updateVisibility = (show: boolean) => {
      if (visible === show) return;
      visible = show;
      ring.style.opacity = show ? "1" : "0";
      dot.style.opacity = show ? "1" : "0";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      updateVisibility(true);

      const el = e.target as HTMLElement | null;
      const interactive = el?.closest("a, button, input, [role='button'], .ink-card-interactive");
      targetScale = interactive ? 1.65 : 1;
      ring.style.borderColor = interactive ? "#E12D26" : "var(--ink)";
    };

    const onPointerDown = () => {
      targetScale = 0.78;
    };

    const onPointerUp = () => {
      targetScale = 1;
    };

    const onPointerLeave = () => {
      updateVisibility(false);
    };

    const animate = () => {
      if (!document.hidden) {
        current.x += (target.x - current.x) * 0.22;
        current.y += (target.y - current.y) * 0.22;
        scale += (targetScale - scale) * 0.24;

        dot.style.transform = `translate3d(${target.x - 3}px, ${target.y - 3}px, 0)`;
        ring.style.transform = `translate3d(${current.x - 16}px, ${current.y - 16}px, 0) scale(${scale})`;
      }
      frame = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] hidden md:block">
      <div
        ref={ringRef}
        style={{ opacity: 0 }}
        className="fixed left-0 top-0 h-8 w-8 border-2 border-[var(--ink)] transition-colors duration-150 will-change-transform"
      />
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed left-0 top-0 h-1.5 w-1.5 bg-[#E12D26] will-change-transform"
      />
    </div>
  );
};

export default CursorReticle;
