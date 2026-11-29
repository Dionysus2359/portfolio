"use client";

import { useEffect, useRef } from "react";
import { useMotionPreferences } from "@/components/motion/MotionPreferences";
import styles from "./Layout.module.css";

const marks = "·/0123456789+";
const steps = 12;
const stepInterval = 47;

export function ScrambleLabel({ children }: { children: string }) {
  const label = useRef<HTMLSpanElement>(null);
  const { ready, reduced } = useMotionPreferences();
  useEffect(() => {
    const holder = label.current;
    const link = holder?.closest("a");
    const overlay = holder?.querySelector<HTMLElement>("[aria-hidden]");
    if (!holder || !link || !overlay || !ready || reduced) return;
    let timer = 0;
    const restore = () => {
      window.clearTimeout(timer);
      holder.removeAttribute("data-playing");
      overlay.textContent = "";
    };
    const start = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      restore();
      holder.setAttribute("data-playing", "");
      let tick = 0;
      function paint() {
        if (tick === steps) {
          restore();
          return;
        }
        const settled = Math.floor(tick / steps * children.length);
        overlay!.textContent = Array.from(children, (letter, index) =>
          index < settled || /\s/.test(letter) ? letter : marks[(index * 3 + tick * 7) % marks.length]
        ).join("");
        tick++;
        timer = window.setTimeout(paint, stepInterval);
      }
      paint();
    };
    link.addEventListener("pointerenter", start);
    link.addEventListener("pointerleave", restore);
    link.addEventListener("focus", restore);
    return () => {
      restore();
      link.removeEventListener("pointerenter", start);
      link.removeEventListener("pointerleave", restore);
      link.removeEventListener("focus", restore);
    };
  }, [children, ready, reduced]);
  return <span className={styles.scramble} ref={label}><span>{children}</span><span aria-hidden="true" /></span>;
}
