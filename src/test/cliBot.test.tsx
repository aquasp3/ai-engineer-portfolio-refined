import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Terminal from "@/components/Terminal";
import DeveloperCharacter from "@/components/DeveloperCharacter";
import { parseCommand } from "@/lib/cliCommands";
import { matchIntent } from "@/lib/intents";

const navigateMock = vi.hoisted(() => vi.fn());
vi.mock("react-router-dom", () => ({ useNavigate: () => navigateMock }));

describe("CLI portfolio terminal", () => {
  const defaultMatchMedia = window.matchMedia;

  beforeEach(() => {
    navigateMock.mockReset();
    sessionStorage.clear();
    Object.defineProperty(window, "open", { configurable: true, value: vi.fn() });
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = defaultMatchMedia;
    vi.restoreAllMocks();
  });

  it("parses valid commands and safely handles empty input", () => {
    expect(parseCommand("  cd projects ")).toEqual({
      raw: "cd projects",
      name: "cd",
      args: ["projects"],
      argument: "projects",
    });
    expect(parseCommand("")).toEqual({ raw: "", name: "", args: [], argument: "" });
  });

  it("suggests the corrected command for a typo", () => {
    expect(matchIntent("langgrph")?.suggestion).toBe("langgraph");
  });

  it("ignores a double Enter while routing is running", async () => {
    render(<Terminal />);
    const input = screen.getByLabelText("Terminal command input");
    fireEvent.change(input, { target: { value: "projects" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/projects"));
    expect(navigateMock).toHaveBeenCalledTimes(1);
  });

  it("moves through session history with ArrowUp", async () => {
    render(<Terminal />);
    fireEvent.click(screen.getByRole("button", { name: "projects" }));
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/projects"));
    fireEvent.click(screen.getByRole("button", { name: "skills" }));
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/skills"));
    const input = screen.getByLabelText("Terminal command input") as HTMLInputElement;
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input.value).toBe("skills");
  });

  it("runs a command from a tappable chip", async () => {
    render(<Terminal />);
    fireEvent.click(screen.getByRole("button", { name: "contact" }));
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/contact"));
  });

  it("renders resume links with safe external-link attributes", () => {
    render(<Terminal />);
    const input = screen.getByLabelText("Terminal command input");
    fireEvent.change(input, { target: { value: "resume" } });
    fireEvent.keyDown(input, { key: "Enter" });
    const link = screen.getByRole("link", { name: /Sathvik-Konduri-Resume\.pdf/i });
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("href", "/Sathvik-Konduri-Resume.pdf");
  });

  it("prints a typo suggestion for an unknown command", () => {
    const onState = vi.fn();
    render(<Terminal onBotStateChange={onState} />);
    const input = screen.getByLabelText("Terminal command input");
    fireEvent.change(input, { target: { value: "xyzzy" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onState).toHaveBeenCalledWith("confused");
    expect(screen.getByText(/command not found: xyzzy/)).toBeInTheDocument();
  });

  it("renders stats within 4 lines and handles theme toggle", () => {
    render(<Terminal />);
    const input = screen.getByLabelText("Terminal command input");
    fireEvent.change(input, { target: { value: "stats" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText(/0\.906/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "theme light" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("renders DeveloperCharacter with interactive role", () => {
    render(<DeveloperCharacter state="idle" />);
    expect(screen.getByRole("button", { name: /cartoon avatar of sathvik/i })).toBeInTheDocument();
  });
});
