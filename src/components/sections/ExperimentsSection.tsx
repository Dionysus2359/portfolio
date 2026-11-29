"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import type { StudioSettings } from "./materialRenderer";
import styles from "./MaterialStudio.module.css";

const finishes = [
  { file: "metal", name: "Polished metal" },
  { file: "stone", name: "Rough stone" },
  { file: "glass", name: "Cast glass" },
] as const;

const illuminants = [
  { name: "Daylight", swatch: "#eddfbd", rgb: [1, .84, .64] },
  { name: "Scarlet", swatch: "#fa5944", rgb: [1, .19, .09] },
  { name: "Glacier", swatch: "#a2d1e7", rgb: [.34, .71, 1] },
] as const;

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function ExperimentsSection() {
  const [finish, setFinish] = useState(0);
  const [tint, setTint] = useState(0);
  const [light, setLight] = useState<readonly [number, number]>([.24, .72]);
  const [mode, setMode] = useState<"poster" | "live" | "stills">("poster");
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const update = useRef<() => void>(() => {});
  const settings = useRef<StudioSettings>({ material: finish, colour: illuminants[tint].rgb, light });

  useEffect(() => {
    settings.current = { material: finish, colour: illuminants[tint].rgb, light };
    update.current();
  }, [finish, tint, light]);

  useEffect(() => {
    const surface = canvas.current, frame = viewport.current;
    if (!surface || !frame) return;
    let disposed = false, visible = false, pending = false, animation = 0;
    let renderer: ReturnType<typeof import("./materialRenderer").createStudioRenderer> | null = null;
    const render = () => {
      if (disposed || !visible || document.hidden || animation || !renderer) return;
      animation = requestAnimationFrame(() => {
        animation = 0;
        if (visible && !document.hidden) renderer?.draw(settings.current);
      });
    };
    update.current = render;
    async function start() {
      if (disposed || pending || renderer || !visible || document.hidden) return;
      pending = true;
      try {
        const { createStudioRenderer } = await import("./materialRenderer");
        if (disposed || !visible || document.hidden) return;
        renderer = createStudioRenderer(surface!);
        renderer.draw(settings.current);
        setMode("live");
      } catch {
        if (!disposed) setMode("stills");
      } finally {
        pending = false;
      }
    }
    function lost(event: Event) {
      event.preventDefault();
      renderer?.dispose();
      renderer = null;
      setMode("stills");
    }
    function refresh() {
      if (renderer) render();
      else void start();
    }
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) refresh();
    });
    const sizeObserver = new ResizeObserver(render);
    viewObserver.observe(frame);
    sizeObserver.observe(frame);
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      disposed = true;
      update.current = () => {};
      cancelAnimationFrame(animation);
      sizeObserver.disconnect();
      viewObserver.disconnect();
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", refresh);
      document.removeEventListener("visibilitychange", refresh);
      renderer?.dispose();
    };
  }, []);

  function point(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setLight([clamp((event.clientX - rect.left) / rect.width), clamp(1 - (event.clientY - rect.top) / rect.height)]);
  }

  return (
    <section className={styles.studio} id="experiments" aria-labelledby="material-title">
      <div className={styles.heading} data-reveal-group>
        <div>
          <span className="eyebrow" data-reveal>The playground</span>
          <h2 id="material-title" className="display-mask"><span data-reveal data-reveal-line>Material <em>studio.</em></span></h2>
        </div>
        <p data-reveal>
          {mode === "stills"
            ? "Explore three still studies of the same sculpture under gallery light."
            : "Choose a finish and move the light across the sculpture. Watch its shadow and reflections shift."}
        </p>
      </div>
      <div className={styles.bench}>
        <div className={styles.viewport} ref={viewport}
          onPointerDown={e => {
            if (mode !== "live" || !e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            point(e);
          }}
          onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}
        >
          {/* The stills are frames of the same renderer, also available without WebGL. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/media/studio/materials/${finishes[finish].file}.webp`}
            loading="lazy" decoding="async" width="1180" height="680"
            alt={`A twisting ${finishes[finish].name.toLowerCase()} sculpture on a travertine plinth between gallery walls`} />
          <canvas ref={canvas} aria-hidden="true" data-live={mode === "live"} />
        </div>
        <div className={styles.controls}>
          <fieldset>
            <legend>Surface</legend>
            <div className={styles.finishes}>
              {finishes.map((entry, i) => (
                <button key={entry.file} type="button" aria-pressed={finish === i}
                  onClick={() => setFinish(i)}>
                  <span aria-hidden="true" className={styles[entry.file]} />{entry.name}
                </button>
              ))}
            </div>
          </fieldset>
          {mode !== "stills" && <>
            <fieldset disabled={mode !== "live"}>
              <legend>Illumination</legend>
              <div className={styles.tints}>
                {illuminants.map((entry, i) => (
                  <button key={entry.name} type="button" aria-label={entry.name}
                    aria-pressed={i === tint} title={entry.name} onClick={() => setTint(i)}
                    style={{ "--swatch": entry.swatch } as CSSProperties}><span /></button>
                ))}
                <span className={styles.tintLabel}>{illuminants[tint].name}</span>
              </div>
            </fieldset>
            <fieldset className={styles.lamp} disabled={mode !== "live"}>
              <legend>Light position</legend>
              <div className={styles.positionControls}>
                <div className={styles.pad} aria-hidden="true"
                  onPointerDown={e => {
                    if (mode !== "live" || !e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    point(e);
                  }}
                  onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}
                  style={{ "--lamp-x": `${light[0] * 100}%`, "--lamp-y": `${(1 - light[1]) * 100}%` } as CSSProperties}>
                  <i />
                </div>
                <div className={styles.axes}>
                {(["Horizontal", "Height"] as const).map((axis, i) => (
                  <label key={axis}>
                    {axis}
                    <input type="range" min="0" max="100" step="1" value={Math.round(light[i] * 100)}
                      aria-label={`${axis} light position`} onChange={e => {
                        const v = Number(e.target.value) / 100;
                        setLight(previous => i === 0 ? [v, previous[1]] : [previous[0], v]);
                      }} />
                  </label>
                ))}
                </div>
              </div>
            </fieldset>
          </>}
        </div>
      </div>
    </section>
  );
}
