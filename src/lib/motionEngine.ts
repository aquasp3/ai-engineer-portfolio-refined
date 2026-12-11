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
  FRAME_BUDGET_MS: 8.0,
} as const;

export type PointerMode = "default" | "interactive" | "text" | "pressed";

export const pointerState = {
  x: -9999,
  y: -9999,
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
let initialized = false;
let overlayVisible = false;
let overlayEl: HTMLDivElement | null = null;

// Rolling 60-frame timing buffer for adaptive quality & dev FPS meter
const frameTimes = new Float32Array(60);
let frameIdx = 0;
let frameSamples = 0;
export let avgFrameMs = 6.25;
export let qualityScale = 1.0;

export const expSmooth = (current: number, target: number, k: number, dt: number): number =>
  current + (target - current) * (1 - Math.exp(-k * dt));

const updateOverlay = () => {
  if (!overlayEl || !overlayVisible) return;
  const fps = avgFrameMs > 0 ? Math.min(240, Math.round(1000 / avgFrameMs)) : 144;
  overlayEl.textContent = `${fps} FPS · ${avgFrameMs.toFixed(2)} ms · Q:${Math.round(qualityScale * 100)}%`;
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

  frameTimes[frameIdx] = workMs;
  frameIdx = (frameIdx + 1) % 60;
  if (frameSamples < 60) frameSamples += 1;

  if (frameSamples === 60) {
    let sum = 0;
    for (let i = 0; i < 60; i += 1) sum += frameTimes[i];
    avgFrameMs = sum / 60;

    // Adaptive quality governor: step down if > 8ms, recover smoothly if < 4.5ms
    if (avgFrameMs > ENGINE_CONFIG.FRAME_BUDGET_MS && qualityScale > 0.5) {
      qualityScale = Math.max(0.5, +(qualityScale - 0.1).toFixed(2));
    } else if (avgFrameMs < 4.5 && qualityScale < 1.0) {
      qualityScale = Math.min(1.0, +(qualityScale + 0.05).toFixed(2));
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
      return;
    }
    pointerState.isTouch = false;
    pointerState.active = true;

    const coalesced = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : null;
    const latest = coalesced && coalesced.length > 0 ? coalesced[coalesced.length - 1] : e;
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
          "position:fixed;bottom:12px;right:12px;z-index:9999;padding:4px 8px;background:#0e0e0e;color:#e32b2b;border:1px solid #e32b2b;font:600 11px/1.2 'DM Mono',monospace;pointer-events:none;";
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
