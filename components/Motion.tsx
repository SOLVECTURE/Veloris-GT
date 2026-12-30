"use client";

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";

type MotionSettings = { enabled: boolean; systemReduced: boolean; toggle: () => void };
const Motion = createContext<MotionSettings>({ enabled: false, systemReduced: false, toggle: () => {} });
const key = "veloris.motion";

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [optIn, setOptIn] = useState(false);

  useLayoutEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const requested = new URLSearchParams(location.search).get("motion");
    let explicit = requested === "on";
    try {
      if (requested === null) explicit = sessionStorage.getItem(key) === "on";
    } catch {}
    setOptIn(explicit);
    setReduced(preference.matches);
    const changed = () => {
      setOptIn(false);
      setReduced(preference.matches);
      try { sessionStorage.removeItem(key); } catch {}
    };
    preference.addEventListener("change", changed);
    return () => preference.removeEventListener("change", changed);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute("data-motion-enabled", optIn);
  }, [optIn]);

  function toggle() {
    setOptIn(!optIn);
    try {
      if (optIn) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, "on");
    } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has("motion")) {
      url.searchParams.delete("motion");
      history.replaceState(null, "", url);
    }
  }

  return <Motion.Provider value={{ enabled: reduced === false || optIn, systemReduced: reduced === true, toggle }}>
    {children}
  </Motion.Provider>;
}

export function useMotion() {
  return useContext(Motion);
}

export function MotionSwitch() {
  const { enabled, systemReduced, toggle } = useMotion();
  if (!systemReduced) return null;
  return <button type="button" className="motion-switch" onClick={toggle}>
    {enabled ? "Reduce motion" : "Play motion"}
  </button>;
}
