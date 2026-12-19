import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ENGINE_CONFIG, pointerState, qualityScale, subscribeFrame, targetDpr } from "@/lib/motionEngine";

type BotState = "idle" | "active" | "listening" | "thinking" | "routing" | "happy" | "confused" | "sleepy";

const LABELS = [
  { name: "PyTorch", meta: "TTS · FastSpeech 2" },
  { name: "FAISS", meta: "0.906 Top-3 RAG" },
  { name: "NLP", meta: "Hinglish + NER" },
  { name: "FastAPI", meta: "82ms P95 API" },
  { name: "YOLOv8", meta: "60m ER Forecast" },
  { name: "LangGraph", meta: "HITL Workflows" },
];

const MAX_NODES = 80;
const MAX_RIPPLES = 4;

const readCssVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

const EmbeddingSpaceCanvas = () => {
  const { pathname } = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const routeHome = pathname === "/";

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx =
      canvas.getContext("2d", { alpha: false, desynchronized: true }) ??
      canvas.getContext("2d");
    if (!ctx) return;

    let bgHex = readCssVar("--page-bg", "#110506");
    let inkHex = readCssVar("--ink", "#FFF0DC");
    let surfaceHex = readCssVar("--surface", "#1A080A");
    let accentHex = readCssVar("--accent-text", "#E8545E");
    let botState: BotState = "sleepy";
    let highlightedLabels = new Set<string>();
    let highlightUntil = 0;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = true;

    const posX = new Float32Array(MAX_NODES);
    const posY = new Float32Array(MAX_NODES);
    const homeX = new Float32Array(MAX_NODES);
    const homeY = new Float32Array(MAX_NODES);
    const velX = new Float32Array(MAX_NODES);
    const velY = new Float32Array(MAX_NODES);
    const driftX = new Float32Array(MAX_NODES);
    const driftY = new Float32Array(MAX_NODES);
    const radius = new Float32Array(MAX_NODES);
    const isAccent = new Uint8Array(MAX_NODES);

    const rippleX = new Float32Array(MAX_RIPPLES);
    const rippleY = new Float32Array(MAX_RIPPLES);
    const rippleR = new Float32Array(MAX_RIPPLES);
    const rippleAlpha = new Float32Array(MAX_RIPPLES);
    let rippleCursor = 0;

    let gridCols = 1;
    let gridRows = 1;
    let cellHead = new Int16Array(256);
    const cellNext = new Int16Array(MAX_NODES);

    const dimEdges = new Float32Array(MAX_NODES * 16);
    const midEdges = new Float32Array(MAX_NODES * 16);
    const hotEdges = new Float32Array(MAX_NODES * 16);

    const baseCount = Math.min(
      MAX_NODES,
      Math.round((width < 640 ? ENGINE_CONFIG.NODE_COUNT_MOBILE : ENGINE_CONFIG.NODE_COUNT_DESKTOP) * (routeHome ? 1 : 0.6))
    );

    const initNodes = () => {
      for (let i = 0; i < MAX_NODES; i += 1) {
        const labelled = routeHome && i < LABELS.length;
        const hx = labelled ? width * (0.48 + ((i * 0.17) % 0.46)) : Math.random() * width;
        const hy = labelled ? height * (0.18 + ((i * 0.23) % 0.68)) : Math.random() * height;

        homeX[i] = hx;
        homeY[i] = hy;
        posX[i] = hx;
        posY[i] = hy;
        velX[i] = 0;
        velY[i] = 0;
        driftX[i] = (Math.random() - 0.5) * 18;
        driftY[i] = (Math.random() - 0.5) * 18;
        radius[i] = labelled ? 3.5 : 1.7 + (i % 3) * 0.55;
        isAccent[i] = labelled || i % 5 === 0 ? 1 : 0;
      }
    };

    const syncColors = () => {
      bgHex = readCssVar("--page-bg", "#110506");
      inkHex = readCssVar("--ink", "#FFF0DC");
      surfaceHex = readCssVar("--surface", "#1A080A");
      accentHex = readCssVar("--accent-text", "#E8545E");
    };

    const resizeCanvas = () => {
      const nextW = wrapper.clientWidth || window.innerWidth;
      const nextH = wrapper.clientHeight || window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, targetDpr);

      if (nextW > 0 && nextH > 0) {
        const scaleX = width > 0 ? nextW / width : 1;
        const scaleY = height > 0 ? nextH / height : 1;
        for (let i = 0; i < MAX_NODES; i += 1) {
          homeX[i] *= scaleX;
          homeY[i] *= scaleY;
          posX[i] *= scaleX;
          posY[i] *= scaleY;
        }
      }

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const renderFrame = (dt: number) => {
      const desiredDpr = Math.min(window.devicePixelRatio || 1, targetDpr);
      if (Math.abs(desiredDpr - dpr) > 0.01) resizeCanvas();
      const activeCount = Math.max(14, Math.round(baseCount * qualityScale));
      const linkDist = ENGINE_CONFIG.LINK_DISTANCE * (width < 640 ? 0.78 : 0.85 + 0.15 * qualityScale);
      const linkDistSq = linkDist * linkDist;
      const pullRadius = ENGINE_CONFIG.NODE_PULL_RADIUS;
      const pullRadiusSq = pullRadius * pullRadius;

      const isBusy = botState === "thinking" || botState === "routing";
      const driftMult = reduced ? 0 : isBusy ? 2.4 : botState === "active" || botState === "listening" ? 1.4 : 0.75;
      const dampFactor = Math.exp(-ENGINE_CONFIG.NODE_DAMPING * dt);
      const now = performance.now();

      for (let r = 0; r < MAX_RIPPLES; r += 1) {
        if (rippleAlpha[r] > 0) {
          rippleR[r] += 360 * dt;
          rippleAlpha[r] = Math.max(0, rippleAlpha[r] - 0.85 * dt);
        }
      }

      for (let i = 0; i < activeCount; i += 1) {
        homeX[i] += driftX[i] * dt * driftMult;
        homeY[i] += driftY[i] * dt * driftMult;

        if (homeX[i] < 16) { homeX[i] = 16; driftX[i] = Math.abs(driftX[i]); }
        if (homeX[i] > width - 16) { homeX[i] = width - 16; driftX[i] = -Math.abs(driftX[i]); }
        if (homeY[i] < 16) { homeY[i] = 16; driftY[i] = Math.abs(driftY[i]); }
        if (homeY[i] > height - 16) { homeY[i] = height - 16; driftY[i] = -Math.abs(driftY[i]); }

        let ax = (homeX[i] - posX[i]) * ENGINE_CONFIG.NODE_HOME_SPRING;
        let ay = (homeY[i] - posY[i]) * ENGINE_CONFIG.NODE_HOME_SPRING;

        if (pointerState.active && !reduced) {
          const dx = pointerState.x - posX[i];
          const dy = pointerState.y - posY[i];
          const dSq = dx * dx + dy * dy;
          if (dSq > 4 && dSq < pullRadiusSq) {
            const d = Math.sqrt(dSq);
            const falloff = 1 - d / pullRadius;
            const pull = ENGINE_CONFIG.NODE_PULL_FORCE * falloff * falloff;
            ax += (dx / d) * pull;
            ay += (dy / d) * pull;
          }
        }

        for (let r = 0; r < MAX_RIPPLES; r += 1) {
          if (rippleAlpha[r] <= 0.02) continue;
          const rdx = posX[i] - rippleX[r];
          const rdy = posY[i] - rippleY[r];
          const rd = Math.hypot(rdx, rdy);
          const band = Math.abs(rd - rippleR[r]);
          if (rd > 1 && band < 48) {
            const kick = (1 - band / 48) * 520 * rippleAlpha[r];
            ax += (rdx / rd) * kick;
            ay += (rdy / rd) * kick;
          }
        }

        velX[i] = (velX[i] + ax * dt) * dampFactor;
        velY[i] = (velY[i] + ay * dt) * dampFactor;
        posX[i] += velX[i] * dt;
        posY[i] += velY[i] * dt;
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, width, height);

      const cellSize = Math.max(40, linkDist);
      gridCols = Math.max(1, Math.ceil(width / cellSize));
      gridRows = Math.max(1, Math.ceil(height / cellSize));
      const totalCells = gridCols * gridRows;
      if (cellHead.length < totalCells) {
        cellHead = new Int16Array(totalCells);
      }
      cellHead.fill(-1, 0, totalCells);

      for (let i = 0; i < activeCount; i += 1) {
        const cx = Math.min(gridCols - 1, Math.max(0, (posX[i] / cellSize) | 0));
        const cy = Math.min(gridRows - 1, Math.max(0, (posY[i] / cellSize) | 0));
        const cell = cy * gridCols + cx;
        cellNext[i] = cellHead[cell];
        cellHead[cell] = i;
      }

      let dimPtr = 0;
      let midPtr = 0;
      let hotPtr = 0;
      const heroTextZoneX = routeHome ? width * 0.44 : 0;

      for (let i = 0; i < activeCount; i += 1) {
        const ax = posX[i];
        const ay = posY[i];
        const cx = Math.min(gridCols - 1, Math.max(0, (ax / cellSize) | 0));
        const cy = Math.min(gridRows - 1, Math.max(0, (ay / cellSize) | 0));

        for (let oy = -1; oy <= 1; oy += 1) {
          const ny = cy + oy;
          if (ny < 0 || ny >= gridRows) continue;
          for (let ox = -1; ox <= 1; ox += 1) {
            const nx = cx + ox;
            if (nx < 0 || nx >= gridCols) continue;
            let j = cellHead[ny * gridCols + nx];
            while (j !== -1) {
              if (j > i) {
                const bx = posX[j];
                const by = posY[j];
                const dx = ax - bx;
                const dy = ay - by;
                const dSq = dx * dx + dy * dy;

                if (dSq < linkDistSq) {
                  const mx = (ax + bx) * 0.5;
                  const my = (ay + by) * 0.5;
                  let nearCursor = false;

                  if (pointerState.active) {
                    const cdx = mx - pointerState.x;
                    const cdy = my - pointerState.y;
                    if (cdx * cdx + cdy * cdy < pullRadiusSq) nearCursor = true;
                  }

                  let nearRipple = false;
                  for (let r = 0; r < MAX_RIPPLES; r += 1) {
                    if (rippleAlpha[r] <= 0.05) continue;
                    const rDist = Math.hypot(mx - rippleX[r], my - rippleY[r]);
                    if (Math.abs(rDist - rippleR[r]) < 55) {
                      nearRipple = true;
                      break;
                    }
                  }

                  if ((nearCursor || nearRipple || isBusy) && hotPtr + 4 <= hotEdges.length) {
                    hotEdges[hotPtr++] = ax;
                    hotEdges[hotPtr++] = ay;
                    hotEdges[hotPtr++] = bx;
                    hotEdges[hotPtr++] = by;
                  } else if (mx >= heroTextZoneX && (isAccent[i] || isAccent[j]) && midPtr + 4 <= midEdges.length) {
                    midEdges[midPtr++] = ax;
                    midEdges[midPtr++] = ay;
                    midEdges[midPtr++] = bx;
                    midEdges[midPtr++] = by;
                  } else if (dimPtr + 4 <= dimEdges.length) {
                    dimEdges[dimPtr++] = ax;
                    dimEdges[dimPtr++] = ay;
                    dimEdges[dimPtr++] = bx;
                    dimEdges[dimPtr++] = by;
                  }
                }
              }
              j = cellNext[j];
            }
          }
        }
      }

      ctx.lineWidth = 1;

      if (dimPtr > 0) {
        ctx.strokeStyle = inkHex;
        ctx.globalAlpha = 0.08;
        ctx.beginPath();
        for (let p = 0; p < dimPtr; p += 4) {
          ctx.moveTo(dimEdges[p], dimEdges[p + 1]);
          ctx.lineTo(dimEdges[p + 2], dimEdges[p + 3]);
        }
        ctx.stroke();
      }

      if (midPtr > 0) {
        ctx.strokeStyle = inkHex;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        for (let p = 0; p < midPtr; p += 4) {
          ctx.moveTo(midEdges[p], midEdges[p + 1]);
          ctx.lineTo(midEdges[p + 2], midEdges[p + 3]);
        }
        ctx.stroke();
      }

      if (hotPtr > 0) {
        ctx.strokeStyle = accentHex;
        ctx.globalAlpha = isBusy ? 0.55 : 0.48;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let p = 0; p < hotPtr; p += 4) {
          ctx.moveTo(hotEdges[p], hotEdges[p + 1]);
          ctx.lineTo(hotEdges[p + 2], hotEdges[p + 3]);
        }
        ctx.stroke();
      }

      ctx.font = "500 11px 'DM Mono', monospace";
      let hoveredLabelIdx = -1;

      const cliRect = routeHome
        ? document.querySelector(".cli-shell")?.getBoundingClientRect() ?? null
        : null;

      for (let i = 0; i < activeCount; i += 1) {
        const x = posX[i];
        const y = posY[i];
        const inTextZone = routeHome && x < heroTextZoneX;
        const inCliZone =
          cliRect !== null &&
          x >= cliRect.left - 18 &&
          x <= cliRect.right + 18 &&
          y >= cliRect.top - 18 &&
          y <= cliRect.bottom + 18;
        const labelled = routeHome && i < LABELS.length && !inCliZone;
        const cmdPulse = labelled && now < highlightUntil && highlightedLabels.has(LABELS[i].name);

        let hoverBoost = cmdPulse ? 0.9 : 0;
        if (pointerState.active) {
          const d = Math.hypot(x - pointerState.x, y - pointerState.y);
          if (d < 72) {
            hoverBoost = Math.max(hoverBoost, 1 - d / 72);
            if (labelled) hoveredLabelIdx = i;
          }
        }

        if (hoverBoost > 0.1 && labelled) {
          ctx.globalAlpha = 0.25 * hoverBoost;
          ctx.fillStyle = accentHex;
          ctx.beginPath();
          ctx.arc(x, y, 14, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = inTextZone ? 0.16 : isAccent[i] ? 0.85 : 0.45;
        ctx.fillStyle = isAccent[i] || hoverBoost > 0.2 ? accentHex : inkHex;
        ctx.beginPath();
        ctx.arc(x, y, radius[i] + hoverBoost * 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (labelled) {
          const lx = Math.round(x + 8);
          const ly = Math.round(y + 4);
          ctx.globalAlpha = hoverBoost > 0.1 ? 1 : inTextZone ? 0.25 : 0.55;
          ctx.fillStyle = hoverBoost > 0.1 ? accentHex : inkHex;
          ctx.fillText(LABELS[i].name, lx, ly);
        }
      }

      if (hoveredLabelIdx !== -1) {
        const item = LABELS[hoveredLabelIdx];
        const tx = Math.min(width - 155, Math.round(posX[hoveredLabelIdx] + 10));
        const ty = Math.max(28, Math.round(posY[hoveredLabelIdx] - 26));
        const text = `${item.name} · ${item.meta}`;
        const boxW = Math.ceil(ctx.measureText(text).width) + 14;

        ctx.globalAlpha = 0.96;
        ctx.fillStyle = surfaceHex;
        ctx.fillRect(tx, ty, boxW, 20);
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tx + 0.5, ty + 0.5, boxW - 1, 19);

        ctx.fillStyle = inkHex;
        ctx.fillText(text, tx + 7, ty + 14);
      }

      ctx.globalAlpha = 1;
    };

    const spawnRipple = (x: number, y: number) => {
      if (reduced) return;
      rippleX[rippleCursor] = x;
      rippleY[rippleCursor] = y;
      rippleR[rippleCursor] = 10;
      rippleAlpha[rippleCursor] = 0.85;
      rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
    };

    const onPointerDown = (e: PointerEvent) => spawnRipple(e.clientX, e.clientY);
    const onBotState = (e: Event) => {
      const detail = (e as CustomEvent<BotState>).detail;
      if (detail) botState = detail;
    };
    const onNetworkHighlight = (e: Event) => {
      const list = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(list)) {
        highlightedLabels = new Set(list);
        highlightUntil = performance.now() + 1800;
      }
    };

    const themeObserver = new MutationObserver(syncColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(wrapper);

    const intersectObserver =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
            },
            { threshold: 0 }
          )
        : null;
    intersectObserver?.observe(wrapper);

    initNodes();
    resizeCanvas();
    renderFrame(0.016);

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("ai-bot-state", onBotState);
    window.addEventListener("ai-network-highlight", onNetworkHighlight);

    const unsubscribe = reduced
      ? () => {}
      : subscribeFrame((dt) => {
          if (visible) renderFrame(dt);
        });

    return () => {
      unsubscribe();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      intersectObserver?.disconnect();
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("ai-bot-state", onBotState);
      window.removeEventListener("ai-network-highlight", onNetworkHighlight);
    };
  }, [reduced, routeHome]);

  return (
    <div ref={wrapperRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};

export default EmbeddingSpaceCanvas;
