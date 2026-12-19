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
      retries = 0,
      travel = 0,
      progress = 0,
      inside = false;
    function visible(rect = chapter.getBoundingClientRect()) {
      return !document.hidden && rect.bottom > 0 && rect.top < innerHeight;
    }
    function clearWatch() {
      clearTimeout(watchdog);
      watchdog = 0;
      retries = 0;
    }
    function timeout() {
      watchdog = 0;
      if (!visible()) return clearWatch();
      // A backgrounded decoder can drop seeked. Reconcile before retrying IO.
      if (!video.seeking && video.readyState >= 2) return schedule();
      if (retries++ === 0) {
        video.load();
        watch();
      } else setMode("unavailable");
    }
    function watch() {
      clearTimeout(watchdog);
      watchdog = window.setTimeout(timeout, 8000);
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
      if (!visible(rect)) {
        clearWatch();
        setFrame(target);
        return;
      }
      // Select a single URL after hydration. Keep travel and progress across decoder resets.
      if (video.getAttribute("src") !== source()) {
        clearWatch();
        delete video.dataset.ready;
        watch();
        video.src = source();
        return;
      }
      if (video.readyState < 1 || video.seeking) {
        if (!watchdog) watch();
        return;
      }
      // Stay inside the requested sample. Some n/24 boundaries round down
      // to the preceding sample when converted to integer microseconds.
      const time = target / fps + (target === 0 ? 0 : 0.00001);
      // Compare frame indices, not floating-point timestamps. A decoder reset
      // can invalidate a previously submitted target even without a scroll.
      if (
        Math.round(video.currentTime * fps) === target &&
        video.readyState >= 2
      ) {
        clearWatch();
        video.dataset.ready = "";
        setFrame(target);
        return;
      }
      watch();
      video.currentTime = time;
    }
    function schedule() {
      if (!tick) tick = requestAnimationFrame(update);
    }
    // Seek completion is also an input: drain the latest goal even after scrolling stops.
    function complete() {
      if (!video.seeking && video.readyState >= 2 && visible()) {
        video.dataset.ready = "";
        setFrame(Math.round(video.currentTime * fps));
        clearWatch();
      }
      schedule();
    }
    function visibilityChanged() {
      if (document.hidden) clearWatch();
      else schedule();
    }
    document.addEventListener("visibilitychange", visibilityChanged);
    window.addEventListener("pageshow", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    portrait.addEventListener("change", schedule);
    video.addEventListener("loadedmetadata", schedule);
    video.addEventListener("loadeddata", schedule);
    video.addEventListener("timeupdate", schedule);
    video.addEventListener("seeked", complete);
    schedule();
    return () => {
      cancelAnimationFrame(tick);
      clearTimeout(watchdog);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      portrait.removeEventListener("change", schedule);
      video.removeEventListener("loadedmetadata", schedule);
      document.removeEventListener("visibilitychange", visibilityChanged);
      window.removeEventListener("pageshow", schedule);
      video.removeEventListener("loadeddata", schedule);
      video.removeEventListener("timeupdate", schedule);
      video.removeEventListener("seeked", complete);
    };
  }, [mode, media, region, native]);
  return { frame, mode, fail: () => setMode("unavailable") };
}
