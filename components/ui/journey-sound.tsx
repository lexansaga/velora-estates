import { useEffect, useRef, useState, type RefObject } from "react";

function createLoop() {
  const context = new AudioContext();
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(context.destination);
  const source = context.createBufferSource();
  source.connect(gain);
  const request = new AbortController();
  const visibility = () => {
    if (document.hidden) void context.suspend();
    else void context.resume();
  };
  let started = false;
  return {
    async start() {
      document.addEventListener("visibilitychange", visibility);
      await context.resume();
      const opus = document
        .createElement("audio")
        .canPlayType('audio/ogg; codecs="opus"');
      const response = await fetch(opus ? "/lume/tide.ogg" : "/lume/tide.m4a", {
        signal: request.signal,
      });
      if (!response.ok) throw new Error("Audio unavailable");
      const buffer = await context.decodeAudioData(
        await response.arrayBuffer(),
      );
      if (request.signal.aborted) return;
      source.buffer = buffer;
      source.loop = true;
      source.loopEnd = Math.min(24, buffer.duration);
      source.start();
      started = true;
      gain.gain
        .setValueAtTime(0, context.currentTime)
        .linearRampToValueAtTime(0.22, context.currentTime + 0.8);
    },
    stop() {
      request.abort();
      document.removeEventListener("visibilitychange", visibility);
      if (!started || context.state !== "running") {
        void context.close();
        return;
      }
      const now = context.currentTime;
      const level = gain.gain.value;
      gain.gain.cancelScheduledValues(now);
      gain.gain
        .setValueAtTime(level, now)
        .linearRampToValueAtTime(0, now + 0.3);
      source.onended = () => void context.close();
      source.stop(now + 0.3);
    },
  };
}
export function JourneySound({
  region,
}: {
  region: RefObject<HTMLElement | null>;
}) {
  const loop = useRef<ReturnType<typeof createLoop> | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  function stop() {
    loop.current?.stop();
    loop.current = null;
    setEnabled(false);
  }
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio === 0) stop();
      },
      { threshold: [0, 0.001] },
    );
    observer.observe(region.current!);
    window.addEventListener("pagehide", stop);
    return () => {
      observer.disconnect();
      window.removeEventListener("pagehide", stop);
      loop.current?.stop();
      loop.current = null;
    };
  }, [region]);
  async function toggle() {
    if (loop.current) return stop();
    setFailed(false);
    let playback;
    try {
      playback = createLoop();
      loop.current = playback;
      setEnabled(true);
      await playback.start();
    } catch {
      if (!playback || playback === loop.current) {
        stop();
        setFailed(true);
      }
    }
  }
  return (
    <>
      <button className="sound" aria-pressed={enabled} onClick={toggle}>
        Sound {enabled ? "on" : "off"}
      </button>
      {failed && (
        <span className="audio-error" role="status">
          Sound unavailable
        </span>
      )}
    </>
  );
}
