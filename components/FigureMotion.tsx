"use client";
import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./Motion";

export function FigureMotion() {
  const { enabled } = useMotion();
  useLayoutEffect(() => {
    if (!enabled) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.from(".engineering .quantity", {yPercent:105,duration:.72,stagger:.06,ease:"power2.out",clearProps:"transform",
        scrollTrigger:{trigger:".performance",start:"top 75%",once:true}});
    });
    return () => context.revert();
  }, [enabled]);
  return null;
}
