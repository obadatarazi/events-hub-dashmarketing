"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { BoothModule, BoothSize } from "@/content/dict/types";

export type BoothRequest = {
  size: BoothSize;
  accent: string;
  modules: BoothModule[];
  text: { size: string; accent: string; mods: string };
  at: number;
};

type Home = {
  /** Loader progress, 0..1. */
  setProgress: (p: number) => void;
  /** Hides the loader and fires the dash:loaded event that starts the page intro. */
  finishLoading: () => void;
  request: BoothRequest | null;
  requestBooth: (r: Omit<BoothRequest, "at">) => void;
};

const HomeContext = createContext<Home | null>(null);

export function useHome() {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error("useHome must be used inside <HomeProviders>");
  return ctx;
}

export function HomeProviders({ loaderSub, children }: { loaderSub: string; children: ReactNode }) {
  const [progress, setProgressState] = useState(0);
  const [done, setDone] = useState(false);
  const [request, setRequest] = useState<BoothRequest | null>(null);
  const doneRef = useRef(false);

  const setProgress = useCallback((p: number) => setProgressState((prev) => Math.max(prev, Math.min(1, p))), []);
  const finishLoading = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setProgressState(1);
    setTimeout(() => {
      setDone(true);
      document.documentElement.classList.add("is-loaded");
      window.dispatchEvent(new Event("dash:loaded"));
    }, 250);
  }, []);
  const requestBooth = useCallback((r: Omit<BoothRequest, "at">) => setRequest({ ...r, at: Date.now() }), []);

  useEffect(() => {
    document.documentElement.classList.remove("is-loaded");
    const safety = setTimeout(finishLoading, 12000);
    return () => clearTimeout(safety);
  }, [finishLoading]);

  const value = useMemo(() => ({ setProgress, finishLoading, request, requestBooth }), [setProgress, finishLoading, request, requestBooth]);
  const pct = Math.round(progress * 100);

  return (
    <HomeContext.Provider value={value}>
      <div className={`loader${done ? " is-done" : ""}`} id="loader" role="status" aria-live="polite">
        <div className="loader-inner">
          <p className="loader-brand" dir="ltr">EVENTS <b>HUB</b></p>
          <p className="loader-sub">{loaderSub}<span className="dots"></span></p>
          <div className="loader-bar"><i id="loader-fill" style={{ transform: `scaleX(${pct / 100})` }}></i></div>
          <p className="loader-pct" dir="ltr"><span id="loader-pct">{pct}</span>%</p>
        </div>
      </div>
      {children}
    </HomeContext.Provider>
  );
}
