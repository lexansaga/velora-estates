"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MoveDown } from "lucide-react";
import Header from "@/app/header";
import { cn } from "@/lib/utils";
import { JourneySound } from "./journey-sound";
import { landmarks } from "./lume-shots";
import { lastFrame, useTake } from "./use-take";

export default function EstateJourney({ native }: { native: boolean }) {
  const region = useRef<HTMLElement>(null);
  const media = useRef<HTMLVideoElement>(null);
  const { mode, frame, fail } = useTake(region, media, native);
  const [playing, setPlaying] = useState(false);
  const moving = mode === "scrub";
  const progress = moving ? frame / lastFrame : 0;
  const index = Math.min(
    landmarks.length - 1,
    Math.floor(progress * landmarks.length),
  );
  const { name, lines } = landmarks[index];
  const final = index === landmarks.length - 1;
  function reveal() {
    if (moving && !final)
      window.scrollBy(
        0,
        region.current!.getBoundingClientRect().bottom - innerHeight,
      );
  }
  useEffect(() => {
    if (location.hash === "#residence" && moving) {
      document.getElementById("residence")?.focus();
      region.current?.scrollIntoView({ block: "end" });
    }
  }, [moving]);
  useEffect(() => {
    if (mode !== "manual") return;
    const video = media.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [mode]);
  return (
    <section
      id="journey"
      ref={region}
      className={cn("journey relative isolate", moving && "scrub")}
      aria-label="Villa Lume, Paros, Greece"
    >
      <a href="#residence" className="skip">
        Skip to residence
      </a>
      <Header>
        <span className="address">Villa Lume　 /　 Paros, Greece</span>
        <JourneySound region={region} />
      </Header>
      <div className="stage">
        <div
          className={cn("shot", final && "horizon", index === 1 && "garden")}
        >
          <picture>
            {native && (
              <source
                media="(orientation: portrait)"
                srcSet="/lume/v4/portrait.webp"
              />
            )}
            <img
              alt=""
              fetchPriority="high"
              src={native ? "/lume/v4/desktop.webp" : "/lume/take.jpg"}
            />
          </picture>
          <video
            ref={media}
            aria-hidden="true"
            muted
            playsInline
            disablePictureInPicture
            hidden={mode === "unavailable"}
            preload={moving ? "auto" : "none"}
            onError={fail}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          <span className="sr-only">
            A continuous approach through Villa Lume’s garden and open living
            room, across the terrace and pool to the sea.
          </span>
          {final && (
            <img className="crest" alt="" src="/brand/mark-on-dark.svg" />
          )}
          <div className="words">
            <div className="copy">
              {!final && <p className="label">Villa Lume　/　Paros, Greece</p>}
              <h1>
                {lines[0]} <em>{lines[1]}</em>
              </h1>
            </div>
            <div
              className={cn(
                "action",
                moving && !final && "sr-only focus-within:not-sr-only",
              )}
            >
              <Link
                id="residence"
                onFocus={reveal}
                className="cta"
                href="/collection/villa-lume"
              >
                Explore Villa Lume
              </Link>
              {mode === "manual" && (
                <button
                  className="under"
                  onClick={() => {
                    const v = media.current!;
                    if (v.paused) void v.play().catch(fail);
                    else v.pause();
                  }}
                >
                  {playing ? "Pause" : "Play"} film
                </button>
              )}
            </div>
          </div>
        </div>
        {moving && (
          <div className="rail-line flex items-center justify-between">
            <div
              role="progressbar"
              aria-label="Villa Lume landmarks"
              aria-valuemin={1}
              aria-valuemax={5}
              aria-valuenow={index + 1}
              aria-valuetext={name}
              className="flex items-center gap-4"
            >
              0{index + 1}　/　05
              <span className="meter">
                <span style={{ transform: `scaleX(${progress})` }} />
              </span>
            </div>
            <span>{name}</span>
          </div>
        )}
        <div className="jump flex items-center">
          <a href="#properties">Explore collection</a>
          <a
            className="icon"
            href="#properties"
            aria-label="Scroll to selected homes"
          >
            <MoveDown size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
