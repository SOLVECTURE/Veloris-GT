"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { Logo, Action } from "./Controls";
import { useMotion } from "./Motion";

const links = [
  ["Home", "/"], ["The GT", "/gt/"], ["Engineering", "/engineering/"],
  ["Gallery", "/gallery/"], ["Atelier", "/atelier/"], ["Configure your GT", "/configure/"],
  ["Private viewing", "/viewing/"], ["Contact", "/contact/"]
];

export function Header() {
  const { enabled } = useMotion();
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  function openMenu() {
    const dialog = menu.current!;
    dialog.showModal();
    if (enabled) {
      gsap.fromTo(dialog.querySelectorAll("nav a"), {y: 14, opacity: 0},
        {y: 0, opacity: 1, duration: .38, stagger: .033, ease: "power3.out", overwrite: true});
    }
  }

  return <header className="header">
    <Logo />
    <noscript><nav className="no-js">{links.slice(1).map(([name,url])=><a key={url} href={url}>{name}</a>)}</nav></noscript>
    <nav className="wide-nav" aria-label="Main">{links.slice(1,5).map(([name,url]) =>
      <a key={url} href={url} aria-current={path === url ? "page" : undefined}>{name}</a>)}</nav>
    <Action href="/viewing/" className="wide-view">Private viewing</Action>
    <button className="menu-toggle" onClick={openMenu} aria-haspopup="dialog">Menu <i /></button>
    <dialog ref={menu} className="site-menu" aria-label="Main menu">
      <div className="menu-head"><Logo/><Action kind="plain" onClick={() => menu.current?.close()}>Close</Action></div>
      <nav aria-label="Explore" onClick={() => menu.current?.close()}>{links.map(([name,url]) =>
        <a key={url} href={url}>{name}<i aria-hidden className="arrow up"/></a>)}</nav>
    </dialog>
  </header>;
}

export function NavigationEffects() {
  const { enabled } = useMotion();
  const router = useRouter();
  const path = usePathname();
  const panels = useRef<HTMLDivElement>(null);
  const target = useRef("");
  const tween = useRef<gsap.core.Tween | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    if (!target.current) return;
    clearTimeout(timer.current);
    const heading = document.querySelector<HTMLElement>("main h1");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({preventScroll:true});
    target.current = "";
    tween.current = gsap.to(panels.current!.children, {
      xPercent: i => i ? 101 : -101, duration: !enabled ? 0 : .2, ease: "power2.out", overwrite: true
    });
  }, [path, enabled]);

  useEffect(() => {
    const edges = panels.current!.children;
    const cancel = () => {
      clearTimeout(timer.current);
      target.current = "";
      tween.current?.kill();
      gsap.set(edges, {xPercent: i => i ? 101 : -101});
    };
    const getLink = (e: Event) => (e.target as Element)?.closest<HTMLAnchorElement>("a[href^='/']");
    const prefetch = (e: Event) => {
      const link = getLink(e);
      if (link && !link.hasAttribute("download") && !saveData()) router.prefetch(link.pathname);
    };
    function navigate(e: MouseEvent) {
      const link = getLink(e);
      if (!link || link.hasAttribute("download") || link.target || link.origin !== location.origin || e.defaultPrevented ||
        e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.pathname === location.pathname) return;
      e.preventDefault();
      cancel();
      const url = link.pathname + link.search + link.hash;
      target.current = url;
      if (link.pathname === "/viewing/") {
        try { sessionStorage.setItem("viewingOrigin", location.pathname + location.search); } catch {}
      }
      router.prefetch(link.pathname);
      if (enabled) tween.current = gsap.to(edges, {xPercent:0,duration:.19,ease:"power2.out"});
      router.push(url);
      timer.current = window.setTimeout(() => { if(target.current === url) location.assign(url); }, 4500);
    }
    function magnet(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !enabled) return;
      const button = (e.target as Element).closest<HTMLElement>(".action");
      const arrow = button?.querySelector("i");
      if (!button || !arrow || button.contains(e.relatedTarget as Node)) return;
      const x = gsap.quickTo(arrow, "x", {duration: .16, ease: "power3.out"});
      const y = gsap.quickTo(arrow, "y", {duration: .16, ease: "power3.out"});
      const move = (event: PointerEvent) => {
        const rect = button.getBoundingClientRect();
        x(gsap.utils.clamp(-3, 3, 6 * ((event.clientX - rect.x) / rect.width - .5)));
        y(gsap.utils.clamp(-3, 3, 6 * ((event.clientY - rect.y) / rect.height - .5)));
      };
      move(e);
      button.addEventListener("pointermove", move);
      button.addEventListener("pointerleave", () => {
        x(0); y(0); button.removeEventListener("pointermove", move);
      }, {once: true});
    }
    document.addEventListener("pointerover", magnet);
    document.addEventListener("pointerover", prefetch);
    document.addEventListener("focusin", prefetch);
    document.addEventListener("click", navigate);
    window.addEventListener("popstate", cancel);
    return () => {
      cancel();
      document.removeEventListener("pointerover", magnet);
      document.removeEventListener("pointerover", prefetch);
      document.removeEventListener("focusin", prefetch);
      document.removeEventListener("click", navigate);
      window.removeEventListener("popstate", cancel);
    };
  }, [router, enabled]);
  return <div aria-hidden className="curtain" ref={panels}><div/><div/></div>;
}

export function saveData() {
  return !!(navigator as Navigator & {connection?: {saveData?:boolean}}).connection?.saveData;
}
