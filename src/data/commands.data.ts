export type OutputTone = "normal" | "muted" | "error" | "ok" | "prompt";

export type OutputEntry =
  | { kind: "line"; text: string; tone?: OutputTone }
  | { kind: "row"; label: string; value: string; url?: string; copyValue?: string; tone?: OutputTone };

export type CommandContext = {
  args: string[];
  rawArgs: string;
  history: string[];
  clear: () => void;
  navigate: (path: string) => void;
  openResume: () => void;
  setTheme: (mode: "dark" | "light") => void;
  scrollToAbout: () => void;
};

export type CommandResult = {
  entries: OutputEntry[];
  ok?: boolean;
  routeTo?: string;
};

export type CommandDef = {
  name: string;
  aliases: string[];
  desc: string;
  usage?: string;
  focusNodes?: string[];
  run: (ctx: CommandContext) => CommandResult;
};

export const CONTACT_INFO = {
  email: "sathvikkonduri14@gmail.com",
  mailto: "mailto:sathvikkonduri14@gmail.com",
  github: "https://github.com/aquasp3",
  linkedin: "https://www.linkedin.com/in/sathvik-konduri",
  medium: "https://medium.com/@sathvikkonduri14",
  resume: "/Sathvik-Konduri-Resume.pdf",
};

export const BOOT_LINES: { prefix: string; status: string; muted?: boolean }[] = [
  { prefix: "> node ready · FAISS index online ", status: "ok" },
  { prefix: "> type `help` or tap a chip to jump.", status: "", muted: true },
];

export const CHIP_COMMANDS = [
  "projects",
  "skills",
  "experience",
  "blogs",
  "about",
  "contact",
] as const;

export const COMMAND_REGISTRY: CommandDef[] = [
  {
    name: "projects",
    aliases: ["work"],
    desc: "Open /projects",
    focusNodes: ["FAISS", "YOLOv8", "PyTorch", "FastAPI", "LangGraph"],
    run: () => ({
      ok: true,
      routeTo: "/projects",
      entries: [{ kind: "line", text: "→ routing to /projects", tone: "ok" }],
    }),
  },
  {
    name: "skills",
    aliases: ["stack"],
    desc: "Open /skills",
    focusNodes: ["PyTorch", "FAISS", "NLP", "FastAPI", "YOLOv8", "LangGraph"],
    run: () => ({
      ok: true,
      routeTo: "/skills",
      entries: [{ kind: "line", text: "→ routing to /skills", tone: "ok" }],
    }),
  },
  {
    name: "experience",
    aliases: ["exp", "timeline"],
    desc: "Open /experience",
    run: () => ({
      ok: true,
      routeTo: "/experience",
      entries: [{ kind: "line", text: "→ routing to /experience", tone: "ok" }],
    }),
  },
  {
    name: "blogs",
    aliases: ["writing", "articles"],
    desc: "Open /blogs",
    focusNodes: ["NLP", "FastAPI", "FAISS"],
    run: () => ({
      ok: true,
      routeTo: "/blogs",
      entries: [{ kind: "line", text: "→ routing to /blogs", tone: "ok" }],
    }),
  },
  {
    name: "contact",
    aliases: ["hire", "links"],
    desc: "Open /contact",
    run: () => ({
      ok: true,
      routeTo: "/contact",
      entries: [{ kind: "line", text: "→ routing to /contact", tone: "ok" }],
    }),
  },
  {
    name: "home",
    aliases: [],
    desc: "Return to /",
    run: () => ({
      ok: true,
      routeTo: "/",
      entries: [{ kind: "line", text: "→ routing to /", tone: "ok" }],
    }),
  },
  {
    name: "about",
    aliases: ["whoami"],
    desc: "Scroll to #about",
    run: ({ scrollToAbout }) => {
      scrollToAbout();
      return {
        ok: true,
        entries: [{ kind: "line", text: "→ scrolling to #about", tone: "ok" }],
      };
    },
  },
  {
    name: "stats",
    aliases: ["metrics", "benchmark"],
    desc: "Headline system metrics",
    focusNodes: ["FAISS", "YOLOv8", "PyTorch"],
    run: () => ({
      ok: true,
      entries: [
        { kind: "line", text: "RAG Top-3 Acc   : 0.906 (81.2% OOS rejection)", tone: "ok" },
        { kind: "line", text: "ER Crowd Horizon: 60 min (YOLOv8 + GRU/LSTM)", tone: "ok" },
        { kind: "line", text: "Neural TTS      : EN / TE FastSpeech 2 (8GB VRAM)", tone: "ok" },
        { kind: "line", text: "CGPA            : 9.11 · Hyderabad, IN", tone: "muted" },
      ],
    }),
  },
  {
    name: "resume",
    aliases: ["cv"],
    desc: "Open resume preview",
    run: ({ openResume }) => {
      openResume();
      return {
        ok: true,
        entries: [{ kind: "row", label: "resume:", value: CONTACT_INFO.resume, url: CONTACT_INFO.resume }],
      };
    },
  },
  {
    name: "theme",
    aliases: [],
    usage: "theme dark|light",
    desc: "Toggle dark or light theme",
    run: ({ args, setTheme }) => {
      const mode = args[0]?.toLowerCase();
      if (mode !== "dark" && mode !== "light") {
        return {
          ok: false,
          entries: [{ kind: "line", text: "usage: theme dark | theme light", tone: "error" }],
        };
      }
      setTheme(mode);
      return {
        ok: true,
        entries: [{ kind: "line", text: `theme -> ${mode}`, tone: "ok" }],
      };
    },
  },
  {
    name: "clear",
    aliases: ["cls"],
    desc: "Clear terminal output",
    run: ({ clear }) => {
      clear();
      return { ok: true, entries: [] };
    },
  },
  {
    name: "help",
    aliases: ["?"],
    desc: "List commands",
    run: () => ({
      ok: true,
      entries: [
        { kind: "line", text: "nav  : projects, skills, experience, blogs, contact, home, about", tone: "normal" },
        { kind: "line", text: "util : stats, resume, theme dark|light, clear, help", tone: "muted" },
      ],
    }),
  },
];

export const findCommand = (token: string): CommandDef | undefined => {
  const lower = token.toLowerCase();
  return COMMAND_REGISTRY.find((cmd) => cmd.name === lower || cmd.aliases.includes(lower));
};

export const suggestClosestCommand = (input: string): string | null => {
  const q = input.toLowerCase();
  if (!q) return null;
  const candidates = COMMAND_REGISTRY.flatMap((c) => [c.name, ...c.aliases]);
  let best = "";
  let bestDist = Infinity;

  for (const cand of candidates) {
    const m = q.length;
    const n = cand.length;
    const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    for (let i = 0; i <= m; i += 1) dp[i][0] = i;
    for (let j = 0; j <= n; j += 1) dp[0][j] = j;
    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const cost = q[i - 1] === cand[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    if (dp[m][n] < bestDist) {
      bestDist = dp[m][n];
      best = cand;
    }
  }
  return bestDist <= Math.max(2, Math.floor(q.length * 0.5)) ? best : null;
};
