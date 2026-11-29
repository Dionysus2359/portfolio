"use client";

import { useEffect, useRef } from "react";
import { useMotionPreferences } from "@/components/motion/MotionPreferences";
import styles from "./Showcase.module.css";

// Load the short silent clip only when it can play. The still remains beneath it.
export function SurgeFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const { ready, reduced } = useMotionPreferences();
  useEffect(() => {
    const el = video.current;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (!el || !ready || reduced || connection?.saveData || /2g/.test(connection?.effectiveType ?? "")) return;
    let visible = false;
    function update() {
      if (!el) return;
      if (visible && !document.hidden && !el.ended) {
        if (!el.hasAttribute("src")) el.src = "/media/projects/surge/festival.mp4";
        void el.play().catch(() => {});
      } else el.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: .2 });
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      el.pause();
      el.removeAttribute("src");
      el.load();
    };
  }, [ready, reduced]);
  return (
    <div className={styles.film} aria-hidden="true">
      <img src="/media/projects/surge/festival.webp" width="960" height="428" loading="lazy" alt="" />
      <video ref={video} muted playsInline preload="none" />
    </div>
  );
}
