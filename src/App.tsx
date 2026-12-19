import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EmbeddingSpaceCanvas from "@/components/EmbeddingSpaceCanvas";
import CommandPalette from "@/components/CommandPalette";
import CursorReticle from "@/components/CursorReticle";
import { ResumeModal } from "@/components/HeroSection";
import NotFound from "@/pages/NotFound";
import ErrorBoundary from "@/components/ErrorBoundary";
import RouteMeta from "@/components/RouteMeta";
import ScrollManager from "@/components/ScrollManager";
import { registerSpotlight } from "@/lib/motionEngine";

const HomePage = lazy(() => import("@/pages/HomePage"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage"));
const ExperiencePage = lazy(() => import("@/pages/ExperiencePage"));
const SkillsPage = lazy(() => import("@/pages/SkillsPage"));
const BlogsPage = lazy(() => import("@/pages/BlogsPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));

const queryClient = new QueryClient();

const Page = ({ children }: { children: ReactNode }) => (
  <motion.main
    id="main-content"
    tabIndex={-1}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.main>
);

const RoutedApp = () => {
  const location = useLocation();
  const [resumeOpen, setResumeOpen] = useState(false);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOpenResume = () => setResumeOpen(true);
    window.addEventListener("open-resume-modal", handleOpenResume);
    return () => window.removeEventListener("open-resume-modal", handleOpenResume);
  }, []);

  useEffect(() => registerSpotlight(spotlightRef.current), []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--page-bg)] text-[var(--ink)]">
      <EmbeddingSpaceCanvas />
      <div
        ref={spotlightRef}
        style={{ viewTransitionName: "cursor-spotlight" }}
        className="cursor-spotlight"
        data-active="false"
        aria-hidden="true"
      />
      <CursorReticle />
      <div className="relative z-10">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <RouteMeta />
        <ScrollManager />
        <AnimatePresence mode="wait">
          <Suspense
            fallback={
              <div className="layout-shell flex min-h-[65svh] items-center justify-center">
                <p className="font-mono text-xs text-[var(--accent-text)]">LOADING MODULE...</p>
              </div>
            }
          >
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Page><HomePage /></Page>} />
              <Route path="/projects" element={<Page><ProjectsPage /></Page>} />
              <Route path="/experience" element={<Page><ExperiencePage /></Page>} />
              <Route path="/skills" element={<Page><SkillsPage /></Page>} />
              <Route path="/blogs" element={<Page><BlogsPage /></Page>} />
              <Route path="/contact" element={<Page><ContactPage /></Page>} />
              <Route path="*" element={<Page><NotFound /></Page>} />
            </Routes>
          </Suspense>
        </AnimatePresence>
        <Footer />
      </div>
      <CommandPalette />
      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ErrorBoundary>
          <RoutedApp />
        </ErrorBoundary>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
