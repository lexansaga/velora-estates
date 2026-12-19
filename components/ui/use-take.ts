import { useLayoutEffect, useState, type RefObject } from "react";

const fps = 24;
export const lastFrame = 287;
type Mode = "poster" | "scrub" | "manual" | "unavailable";

export function useTake(
  region: RefObject<HTMLElement | null>,
  media: RefObject<HTMLVideoElement | null>,
  native: boolean,
) {
  const [mode, setMode] = useState<Mode>("poster");
  const [frame, setFrame] = useState(0);
  useLayoutEffect(() => {
    const video = media.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const limited = (
      navigator as Navigator & { connection?: { saveData: boolean } }
    ).connection?.saveData;
    function configure() {
      video.pause();
      setFrame(0);
      setMode(
        video.error || !video.canPlayType("video/mp4")
          ? "unavailable"
          : motion.matches || limited
            ? "manual"
            : "scrub",
      );
    }
    configure();
    motion.addEventListener("change", configure);
    return () => motion.removeEventListener("change", configure);
  }, [media]);
  useLayoutEffect(() => {
    const video = media.current!;
    const chapter = region.current!;
    if (mode === "poster" || mode === "unavailable") return;
    const portrait = matchMedia("(orientation: portrait)");
    function source() {
      return native
        ? `/lume/v4/${portrait.matches ? "portrait" : "desktop"}.mp4`
        : "/lume/take.mp4";
    }
    if (mode === "manual") {
      let resumeAt = 0;
      function choose() {
        if (video.getAttribute("src") === source()) return;
        resumeAt = video.currentTime;
        video.pause();
        delete video.dataset.ready;
        video.src = source();
      }
      function resume() {
        if (resumeAt) video.currentTime = resumeAt;
      }
      function show() {
        video.dataset.ready = "";
      }
      video.addEventListener("loadedmetadata", resume);
      video.addEventListener("playing", show);
      portrait.addEventListener("change", choose);
      choose();
      return () => {
        portrait.removeEventListener("change", choose);
        video.removeEventListener("loadedmetadata", resume);
        video.removeEventListener("playing", show);
      };
    }
    let tick = 0,
      watchdog = 0,
      submitted = -1,
      travel = 0,
      progress = 0,
      inside = false;
    function fail() {
      setMode("unavailable");
    }
    function watch() {
      clearTimeout(watchdog);
      watchdog = window.setTimeout(fail, 8000);
    }
    function update() {
      tick = 0;
      const rect = chapter.getBoundingClientRect();
      const distance = Math.max(1, rect.height - innerHeight);
      // Keep the normalized position through orientation changes, never pull visitors back from listings.
      if (travel && travel !== distance && inside) {
        window.scrollBy(0, rect.top + progress * distance);
      } else {
        inside = rect.top <= 0 && rect.bottom >= innerHeight;
        progress = Math.max(0, Math.min(1, -rect.top / distance));
      }
      travel = distance;
      const target = Math.round(progress * lastFrame);
      // Select a single URL after hydration. Keep travel and progress across decoder resets.
      if (video.getAttribute("src") !== source()) {
        submitted = -1;
        delete video.dataset.ready;
        watch();
        video.src = source();
        return;
      }
      if (video.readyState < 1 || video.seeking || submitted === target) return;
      submitted = target;
      if (!target && video.currentTime === 0 && video.readyState >= 2) {
        video.dataset.ready = "";
        setFrame(0);
        return;
      }
      watch();
      video.currentTime = target / fps;
    }
    function schedule() {
      if (!tick) tick = requestAnimationFrame(update);
    }
    // Seek completion is also an input: drain the latest goal even after scrolling stops.
    function complete() {
      clearTimeout(watchdog);
      if (submitted >= 0 && !video.seeking) {
        video.dataset.ready = "";
        setFrame(submitted);
      }
      schedule();
    }
    function ready() {
      if (!video.seeking) clearTimeout(watchdog);
      schedule();
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    portrait.addEventListener("change", schedule);
    video.addEventListener("loadedmetadata", schedule);
    video.addEventListener("loadeddata", ready);
    video.addEventListener("seeked", complete);
    if (video.readyState < 2) watch();
    schedule();
    return () => {
      cancelAnimationFrame(tick);
      clearTimeout(watchdog);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      portrait.removeEventListener("change", schedule);
      video.removeEventListener("loadedmetadata", schedule);
      video.removeEventListener("loadeddata", ready);
      video.removeEventListener("seeked", complete);
    };
  }, [mode, media, region, native]);
  return { frame, mode, fail: () => setMode("unavailable") };
}
