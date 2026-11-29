// The first chapter stays in place under the architecture while the visitor crosses it.
// Both ends of the passage are native document positions, including on reverse scroll.
export function mountPassage(hero: HTMLElement) {
  const track = hero.closest<HTMLElement>("[data-passage-track]")!;
  const landing = track.querySelector<HTMLElement>("[data-passage-landing]")!;
  const anchor = track.querySelector<HTMLElement>("#work")!;
  const planes = Array.from(hero.querySelectorAll<HTMLElement>("[data-plane]"));
  const wide = window.matchMedia("(min-width: 1000px) and (min-height: 560px) and (hover: hover) and (pointer: fine)");
  let frame = 0;
  let alive = true;
  let loading = false;
  let decoded = false;
  let p = -1;

  const ramp = (value: number, start: number, end: number) => {
    const fraction = Math.min(1, Math.max(0, (value - start) / (end - start)));
    return fraction * fraction * (3 - 2 * fraction);
  };

  function loadPlanes() {
    if (loading) return;
    loading = true;
    void Promise.all(planes.map(async plane => {
      const source = `/media/studio/passage/${plane.dataset.plane}.webp`;
      const image = new Image();
      image.src = source;
      await image.decode();
      if (alive) plane.style.backgroundImage = `url("${source}")`;
    })).then(() => {
      if (!alive) return;
      decoded = true;
      p = -1;
      schedule();
    }).catch(() => { /* The full poster can still glide away if media fails. */ });
  }

  function paint() {
    frame = 0;
    if (!track.hasAttribute("data-cinematic")) return;
    const distance = anchor.offsetTop;
    const progress = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / Math.max(1, distance)));
    if (progress === p) return;
    p = progress;
    if (p > 0 && p < 1) loadPlanes();

    const push = ramp(p, 0, 1);
    const open = ramp(p, .11, .96);
    const near = ramp(p, .045, .84);
    const scenery = decoded ? ramp(p, .015, .17) : 0;
    const copy = 1 - ramp(p, .12, .48);
    hero.style.setProperty("--base-opacity", String(1 - (decoded ? scenery : push)));
    hero.style.setProperty("--plate-opacity", String(scenery));
    hero.style.setProperty("--glass-opacity", String(scenery * ramp(p, .02, .29)));
    hero.style.setProperty("--push", String(1.06 + push * .65));
    hero.style.setProperty("--far-left", `${-open * 108}vw`);
    hero.style.setProperty("--far-right", `${open * 66}vw`);
    hero.style.setProperty("--near-left", `${-near * 103}vw`);
    hero.style.setProperty("--near-right", `${near * 77}vw`);
    hero.style.setProperty("--copy-opacity", String(copy));
    hero.style.setProperty("--copy-rise", `${-ramp(p, 0, .55) * 11}vh`);
    hero.style.setProperty("--base-scale", String(1.06 + push * .65));
    landing.style.setProperty("--chapter-opacity", String(ramp(p, .22, .84)));
    // Give the visible project the pointer as soon as the hero gives it up.
    const chapterReady = p >= .54;
    track.toggleAttribute("data-chapter-ready", chapterReady);
    track.dataset.arrived = String(p >= .93);
    hero.inert = chapterReady;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function configure() {
    const canPin = wide.matches && hero.offsetHeight <= window.innerHeight + 1;
    track.toggleAttribute("data-cinematic", canPin);
    p = -1;
    if (!canPin) {
      hero.inert = false;
      delete track.dataset.arrived;
      track.removeAttribute("data-chapter-ready");
      landing.style.removeProperty("--chapter-opacity");
    }
    schedule();
  }
  function focusChapter() {
    if (track.hasAttribute("data-cinematic") && p < .93) {
      // A keyboard visitor can tab straight into the work without scrolling the scene.
      window.scrollBy({ top: anchor.getBoundingClientRect().top, behavior: "instant" });
      paint();
    }
  }
  configure();
  // Restore a straight-to-work URL after hydration enables the sticky desktop layout.
  if (track.hasAttribute("data-cinematic") && ["#work", "#project-acm"].includes(location.hash)) anchor.scrollIntoView({ behavior: "instant" });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", configure);
  wide.addEventListener("change", configure);
  landing.addEventListener("focusin", focusChapter);
  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    wide.removeEventListener("change", configure);
    window.removeEventListener("resize", configure);
    window.removeEventListener("scroll", schedule);
    landing.removeEventListener("focusin", focusChapter);
    track.removeAttribute("data-cinematic");
    track.removeAttribute("data-chapter-ready");
    delete track.dataset.arrived;
    landing.style.removeProperty("--chapter-opacity");
    hero.inert = false;
    for (const property of ["--base-opacity", "--plate-opacity", "--glass-opacity", "--push", "--far-left", "--far-right", "--near-left", "--near-right", "--copy-opacity", "--copy-rise", "--base-scale"]) hero.style.removeProperty(property);
  };
}
