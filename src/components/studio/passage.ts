// The first chapter stays in place under the architecture while the visitor crosses it.
// Both ends of the passage are native document positions, including on reverse scroll.
export function mountPassage(hero: HTMLElement) {
  const track = hero.closest<HTMLElement>("[data-passage-track]")!;
  const landing = track.querySelector<HTMLElement>("[data-passage-landing]")!;
  const anchor = track.querySelector<HTMLElement>("#work")!;
  const travel = track.querySelector<HTMLElement>("[data-passage-travel]")!;
  const image = hero.querySelector<HTMLImageElement>("[data-studio-image]")!;
  const planes = Array.from(hero.querySelectorAll<HTMLElement>("[data-plane]"));
  const wide = window.matchMedia("(min-width: 1000px) and (min-height: 560px) and (hover: hover) and (pointer: fine)");
  const phone = window.matchMedia("(max-width: 767px), (orientation: landscape) and (max-height: 520px) and (pointer: coarse)");
  let mode: "desktop" | "phone" | undefined;
  let start = 0;
  let distance = 0;
  let frame = 0;
  let alive = true;
  let loading = false;
  let decoded = false;
  let phonePoster = "";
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
      if (alive) plane.style.setProperty("--desktop-plane", `url("${source}")`);
    })).then(() => {
      if (!alive) return;
      decoded = true;
      p = -1;
      schedule();
    }).catch(() => { /* The full poster can still glide away if media fails. */ });
  }

  function updatePhonePoster() {
    if (mode !== "phone") return;
    const source = image.complete && image.naturalWidth ? image.currentSrc : "";
    if (source === phonePoster) return;
    phonePoster = source;
    hero.style.setProperty("--phone-poster", source ? `url("${source}")` : "none");
    p = -1;
    schedule();
  }

  function paint() {
    frame = 0;
    if (!mode) return;
    const progress = Math.min(1, Math.max(0, (-track.getBoundingClientRect().top - start) / Math.max(1, distance)));
    if (progress === p) return;
    p = progress;
    const onPhone = mode === "phone";
    if (!onPhone && p > 0 && p < 1) loadPlanes();

    const push = ramp(p, 0, 1);
    const open = onPhone ? ramp(p, .07, .85) : ramp(p, .11, .96);
    const hasPlanes = onPhone ? Boolean(phonePoster) : decoded;
    const scenery = hasPlanes ? ramp(p, .015, .17) : 0;
    hero.style.setProperty("--base-opacity", String(1 - (hasPlanes ? scenery : push)));
    hero.style.setProperty("--plate-opacity", String(scenery));
    const scale = 1.06 + push * (onPhone ? .24 : .65);
    hero.style.setProperty("--push", String(scale));
    hero.style.setProperty("--base-scale", String(scale));
    hero.style.setProperty("--far-left", `${-open * (onPhone ? 89 : 108)}vw`);
    hero.style.setProperty("--far-right", `${open * (onPhone ? 59 : 66)}vw`);
    if (!onPhone) {
      const near = ramp(p, .045, .84);
      hero.style.setProperty("--glass-opacity", String(scenery * ramp(p, .02, .29)));
      hero.style.setProperty("--near-left", `${-near * 103}vw`);
      hero.style.setProperty("--near-right", `${near * 77}vw`);
    }
    hero.style.setProperty("--copy-opacity", String(1 - ramp(p, .12, .48)));
    hero.style.setProperty("--copy-rise", `${-ramp(p, 0, .55) * (onPhone ? 7 : 11)}svh`);
    landing.style.setProperty("--chapter-opacity", String(ramp(p, onPhone ? .17 : .22, .84)));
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
    const canPinWide = wide.matches && hero.offsetHeight <= window.innerHeight + 1;
    mode = canPinWide ? "desktop" : phone.matches ? "phone" : undefined;
    p = -1;
    if (mode) {
      track.dataset.cinematic = mode;
      if (mode === "phone") {
        track.style.setProperty("--hero-height", `${hero.offsetHeight}px`);
        updatePhonePoster();
      }
      distance = travel.offsetHeight;
      start = anchor.offsetTop - distance;
    } else {
      track.removeAttribute("data-cinematic");
      hero.inert = false;
      delete track.dataset.arrived;
      track.removeAttribute("data-chapter-ready");
      landing.style.removeProperty("--chapter-opacity");
    }
    schedule();
  }
  function focusChapter() {
    if (mode && p < .93) {
      // A keyboard visitor can tab straight into the work without scrolling the scene.
      window.scrollBy({ top: anchor.getBoundingClientRect().top, behavior: "instant" });
      paint();
    }
  }
  configure();
  // Pins change document offsets, so restore fragment navigation after setup.
  if (mode && location.hash) {
    const id = location.hash.slice(1);
    const target = id === "project-acm" ? anchor : document.getElementById(id);
    target?.scrollIntoView({ behavior: "instant" });
  }
  const heroSize = new ResizeObserver(configure);
  heroSize.observe(hero);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", configure);
  wide.addEventListener("change", configure);
  phone.addEventListener("change", configure);
  image.addEventListener("load", updatePhonePoster);
  landing.addEventListener("focusin", focusChapter);
  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    heroSize.disconnect();
    wide.removeEventListener("change", configure);
    phone.removeEventListener("change", configure);
    image.removeEventListener("load", updatePhonePoster);
    window.removeEventListener("resize", configure);
    window.removeEventListener("scroll", schedule);
    landing.removeEventListener("focusin", focusChapter);
    track.removeAttribute("data-cinematic");
    track.removeAttribute("data-chapter-ready");
    track.style.removeProperty("--hero-height");
    delete track.dataset.arrived;
    landing.style.removeProperty("--chapter-opacity");
    hero.inert = false;
    for (const plane of planes) plane.style.removeProperty("--desktop-plane");
    for (const property of ["--phone-poster", "--base-opacity", "--plate-opacity", "--glass-opacity", "--push", "--far-left", "--far-right", "--near-left", "--near-right", "--copy-opacity", "--copy-rise", "--base-scale"]) hero.style.removeProperty(property);
  };
}
