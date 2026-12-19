export const ENGINE_CONFIG = {
  CURSOR_RING_STIFFNESS: 28,
  CURSOR_SCALE_STIFFNESS: 32,
  NODE_COUNT_DESKTOP: 68,
  NODE_COUNT_MOBILE: 28,
  NODE_PULL_RADIUS: 190,
  NODE_PULL_FORCE: 420,
  NODE_HOME_SPRING: 14,
  NODE_DAMPING: 6.5,
  LINK_DISTANCE: 155,
  FRAME_BUDGET_MS: 7.0,
} as const;

export type PointerMode = "default" | "interactive" | "text" | "pressed";

export const pointerState = {
  x: -9999,
  y: -9999,
  vx: 0,
  vy: 0,
  predX: -9999,
  predY: -9999,
  active: false,
  pressed: false,
  mode: "default" as PointerMode,
  isTouch: false,
};

type FrameCallback = (dt: number, now: number) => void;

const subscribers = new Set<FrameCallback>();
let rafId = 0;
let lastTimestamp = 0;
let lastPointerTime = 0;
let initialized = false;
let overlayVisible = false;
let overlayEl: HTMLDivElement | null = null;

// Rolling 60-frame timing buffer for adaptive quality governor & dev FPS meter
const frameTimes = new Float32Array(60);
let frameIdx = 0;
let frameSamples = 0;
export let avgFrameMs = 4.0;
export let qualityScale = 1.0;
export let targetDpr = 2.0;
export let spotlightEnabled = true;

let spotlightEl: HTMLElement | null = null;
let revealObserver: IntersectionObserver | null = null;

/** Exponentially damped smoothing (frame-rate independent). */
export const damp = (current: number, target: number, lambda: number, dt: number): number =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

/** Backwards-compatible alias for damp(). */
export const expSmooth = damp;

/** Critically/under-damped 1D spring step. */
export const spring = (
  value: number,
  target: number,
  velocity: number,
  stiffness: number,
  damping: number,
  dt: number
): [number, number] => {
  const force = (target - value) * stiffness;
  const nextVelocity = (velocity + force * dt) * Math.exp(-damping * dt);
  const nextValue = value + nextVelocity * dt;
  return [nextValue, nextVelocity];
};

/** Compute clamped magnetic pull offset for an element relative to pointer. */
export const magnetic = (
  pointerX: number,
  pointerY: number,
  rect: DOMRect,
  maxOffset = 6
): { x: number; y: number } => {
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const dx = (pointerX - cx) / Math.max(rect.width * 0.5, 1);
  const dy = (pointerY - cy) / Math.max(rect.height * 0.5, 1);
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  return { x: clamp(dx) * maxOffset, y: clamp(dy) * maxOffset };
};

/** Shared IntersectionObserver for reveal-on-scroll elements. */
export const observeReveal = (el: Element): (() => void) => {
  if (typeof window === "undefined") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.setAttribute("data-reveal", "in");
    return () => {};
  }
  if (!("IntersectionObserver" in window)) {
    el.setAttribute("data-reveal", "in");
    return () => {};
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "in");
            revealObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
  }
  revealObserver.observe(el);
  return () => revealObserver?.unobserve(el);
};

/** Register the single app-level .cursor-spotlight element. */
export const registerSpotlight = (el: HTMLElement | null): (() => void) => {
  spotlightEl = el;
  if (!el) return () => {};
  const finePointer =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!finePointer) {
    el.setAttribute("data-active", "false");
    return () => {
      if (spotlightEl === el) spotlightEl = null;
    };
  }
  ensureListeners();
  return () => {
    if (spotlightEl === el) spotlightEl = null;
  };
};

const syncSpotlight = () => {
  if (!spotlightEl) return;
  const active = spotlightEnabled && pointerState.active && !pointerState.isTouch;
  spotlightEl.setAttribute("data-active", active ? "true" : "false");
  if (active) {
    spotlightEl.style.setProperty("--spot-x", `${pointerState.x}px`);
    spotlightEl.style.setProperty("--spot-y", `${pointerState.y}px`);
  }
};

const updateOverlay = () => {
  if (!overlayEl || !overlayVisible) return;
  const fps = avgFrameMs > 0 ? Math.min(240, Math.round(1000 / avgFrameMs)) : 144;
  overlayEl.textContent = `${fps} FPS · ${avgFrameMs.toFixed(2)} ms · Q:${Math.round(qualityScale * 100)}% · DPR:${targetDpr.toFixed(1)} · S:${spotlightEnabled ? "ON" : "OFF"}`;
};

const masterTick = (now: number) => {
  rafId = 0;
  if (document.hidden || subscribers.size === 0) return;

  const rawDt = lastTimestamp ? (now - lastTimestamp) / 1000 : 1 / 144;
  lastTimestamp = now;
  // Clamp dt to 50ms max to prevent spring explosions after tab switch
  const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

  const workStart = performance.now();
  subscribers.forEach((fn) => fn(dt, now));
  const workMs = performance.now() - workStart;

  // Gentle velocity decay
  pointerState.vx *= Math.exp(-12 * dt);
  pointerState.vy *= Math.exp(-12 * dt);

  frameTimes[frameIdx] = workMs;
  frameIdx = (frameIdx + 1) % 60;
  if (frameSamples < 60) frameSamples += 1;

  if (frameSamples === 60) {
    let sum = 0;
    for (let i = 0; i < 60; i += 1) sum += frameTimes[i];
    avgFrameMs = sum / 60;

    // Quality governor: nodes -> DPR 2->1.5 -> spotlight off if avg > 7ms
    if (avgFrameMs > ENGINE_CONFIG.FRAME_BUDGET_MS) {
      if (qualityScale > 0.6) {
        qualityScale = Math.max(0.6, +(qualityScale - 0.1).toFixed(2));
      } else if (targetDpr > 1.5) {
        targetDpr = 1.5;
      } else if (spotlightEnabled) {
        spotlightEnabled = false;
        syncSpotlight();
      }
    } else if (avgFrameMs < 4.5) {
      if (!spotlightEnabled) {
        spotlightEnabled = true;
      } else if (targetDpr < 2.0) {
        targetDpr = 2.0;
      } else if (qualityScale < 1.0) {
        qualityScale = Math.min(1.0, +(qualityScale + 0.05).toFixed(2));
      }
    }
  }

  if (overlayVisible && frameIdx % 10 === 0) updateOverlay();
  rafId = requestAnimationFrame(masterTick);
};

const startLoop = () => {
  if (rafId || document.hidden || subscribers.size === 0) return;
  lastTimestamp = 0;
  rafId = requestAnimationFrame(masterTick);
};

const ensureListeners = () => {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  pointerState.isTouch = window.matchMedia("(pointer: coarse)").matches;

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") {
      pointerState.isTouch = true;
      syncSpotlight();
      return;
    }
    pointerState.isTouch = false;
    pointerState.active = true;

    const coalesced = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : null;
    const latest = coalesced && coalesced.length > 0 ? coalesced[coalesced.length - 1] : e;

    const now = performance.now();
    const dtMs = lastPointerTime ? Math.max(now - lastPointerTime, 1) : 16;
    if (pointerState.x > -9000) {
      pointerState.vx = ((latest.clientX - pointerState.x) / dtMs) * 1000;
      pointerState.vy = ((latest.clientY - pointerState.y) / dtMs) * 1000;
    }
    lastPointerTime = now;

    pointerState.x = latest.clientX;
    pointerState.y = latest.clientY;

    const predicted = typeof e.getPredictedEvents === "function" ? e.getPredictedEvents() : null;
    if (predicted && predicted.length > 0) {
      const p = predicted[predicted.length - 1];
      pointerState.predX = p.clientX;
      pointerState.predY = p.clientY;
    } else {
      pointerState.predX = latest.clientX;
      pointerState.predY = latest.clientY;
    }

    syncSpotlight();

    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest("input, textarea, [data-cursor='text']")) {
      pointerState.mode = "text";
    } else if (target.closest("a, button, [role='button'], .ink-card-interactive, [data-cursor='interactive']")) {
      pointerState.mode = "interactive";
    } else {
      pointerState.mode = "default";
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") {
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
    }
    pointerState.pressed = true;
  };

  const onPointerUp = () => {
    pointerState.pressed = false;
  };

  const onPointerLeave = () => {
    pointerState.active = false;
    pointerState.pressed = false;
    pointerState.vx = 0;
    pointerState.vy = 0;
    syncSpotlight();
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else {
      startLoop();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "`" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
      overlayVisible = !overlayVisible;
      if (!overlayEl) {
        overlayEl = document.createElement("div");
        overlayEl.setAttribute("aria-hidden", "true");
        overlayEl.style.cssText =
          "position:fixed;bottom:12px;right:12px;z-index:9999;padding:4px 8px;background:var(--term-bg);color:var(--gold);border:1px solid var(--gold);font:600 11px/1.2 'DM Mono',monospace;pointer-events:none;";
        document.body.appendChild(overlayEl);
      }
      overlayEl.style.display = overlayVisible ? "block" : "none";
      if (overlayVisible) updateOverlay();
    }
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  document.addEventListener("mouseleave", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("keydown", onKeyDown);
};

export const subscribeFrame = (cb: FrameCallback): (() => void) => {
  ensureListeners();
  subscribers.add(cb);
  startLoop();
  return () => {
    subscribers.delete(cb);
    if (subscribers.size === 0 && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };
};
