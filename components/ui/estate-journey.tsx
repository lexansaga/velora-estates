"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { MoveDown } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Header from "@/app/header";
import { cn } from "@/lib/utils";
import { JourneySound } from "./journey-sound";
import { shots } from "./lume-shots";

type Shot = (typeof shots)[number];
const portrait = "(orientation: portrait)";
const clamp = (value: number, limit = 1) =>
  Math.min(limit, Math.max(-limit, value));
const ramp = (p: number, start: number, end: number) =>
  Math.max(0, clamp((p - start) / (end - start)));
function cameraAt(shot: Shot, progress: number, phone: boolean) {
  const t = ramp(progress, shot.range[0], shot.range[1]);
  const ease = t * t * (3 - 2 * t);
  const [from, to] = shot.camera;
  const [scale, x, y] = from.map((v, i) => v + (to[i] - v) * ease);
  const offset = (v: number) => clamp(v * (phone ? 0.5 : 1), (scale - 1) * 50);
  return `translate3d(${offset(x)}%,${offset(y)}%,0) scale(${scale})`;
}
function Plate({
  shot,
  progress,
  load,
  moving,
  phone,
}: {
  shot: Shot;
  progress: MotionValue<number>;
  load: boolean;
  moving: boolean;
  phone: boolean;
}) {
  const [ready, setReady] = useState(false);
  const base = useRef<HTMLImageElement>(null);
  // Cached images may finish before hydration attaches React load handlers.
  useEffect(() => {
    const img = base.current;
    if (load && img?.complete && img.naturalWidth) setReady(true);
  }, [load]);
  const [start, end] = shot.range;
  const blend = useTransform(progress, [start - 0.02, start + 0.02], [0, 1]);
  const transform = useTransform(() => cameraAt(shot, progress.get(), phone));
  const shift = useTransform(() => {
    const t = ramp(progress.get(), start, end);
    const distance = phone
      ? clamp(shot.nearShiftPx, 2) + "px"
      : `${shot.nearShiftPx / 12.8}vw`;
    return `translateX(calc(${distance} * ${t * t * (3 - 2 * t)}))`;
  });
  const fade = useTransform(
    progress,
    [end - (end - start) * 0.12, end],
    [1, 0],
  );
  const first = start === 0;
  const url = `/lume/${shot.id}-`;
  return (
    <motion.div
      className="camera absolute inset-0"
      style={
        moving
          ? {
              transform,
              opacity: first ? 1 : blend,
              visibility: ready || first ? "visible" : "hidden",
            }
          : undefined
      }
    >
      {first && (
        <picture>
          <source media={portrait} srcSet="/lume/poster-mobile.jpg" />
          <img alt="" fetchPriority="high" src="/lume/poster.jpg" />
        </picture>
      )}
      {load && (
        <picture>
          <source media={portrait} srcSet={url + "mobile.webp"} />
          <img
            ref={base}
            className="base"
            alt={shot.alt}
            src={url + "wide.webp"}
            loading={moving ? "eager" : "lazy"}
            style={{ opacity: ready ? 1 : 0 }}
            onLoad={({ currentTarget: image }) => {
              void image
                .decode()
                .then(() => setReady(true))
                .catch(() => {
                  if (image.naturalWidth) setReady(true);
                });
            }}
          />
        </picture>
      )}
      {ready && moving && (
        <picture>
          <source media={portrait} srcSet={url + "nearMobile.webp"} />
          <motion.img
            alt=""
            src={url + "near.webp"}
            style={{ transform: shift, opacity: fade }}
          />
        </picture>
      )}
      <noscript>
        <picture>
          <source media={portrait} srcSet={url + "mobile.webp"} />
          <img loading="lazy" src={url + "wide.webp"} alt={shot.alt} />
        </picture>
      </noscript>
    </motion.div>
  );
}
function Frame({
  index,
  progress,
  moving,
  phone,
  load,
}: {
  index: number;
  progress: MotionValue<number>;
  moving: boolean;
  phone: boolean;
  load: boolean;
}) {
  const shot = shots[index];
  const [start, end] = shot.range;
  const last = end === 1;
  const Title = index === 0 ? "h1" : "h2";
  const opacity = useTransform(() => {
    const p = progress.get();
    if (last) return ramp(p, 0.83, 0.88);
    return (
      (index === 0 ? 1 : ramp(p, start, start + 0.035)) *
      (1 - ramp(p, end - 0.035, end))
    );
  });
  const y = useTransform(opacity, [0, 1], [8, 0]);
  const mark = useTransform(progress, [0.81, 0.83], [0, 1]);
  const action = useTransform(progress, [0.88, 0.92], [0, 1]);
  const pointerEvents = useTransform(action, (v) =>
    v >= 0.99 ? ("auto" as const) : ("none" as const),
  );
  function reveal() {
    const story = document.getElementById("journey")!;
    if (moving && progress.get() < 0.92)
      window.scrollBy(0, story.getBoundingClientRect().bottom - innerHeight);
  }
  return (
    <div className={cn("shot", last && "twilight")}>
      <Plate {...{ shot, progress, moving, phone, load }} />
      {last && (
        <motion.img
          className="crest"
          alt=""
          src="/brand/mark-on-dark.svg"
          style={moving ? { opacity: mark } : undefined}
        />
      )}
      <div className="words">
        <motion.div
          className="copy"
          style={moving ? { opacity, y } : undefined}
        >
          {!last && (
            <p className="label">
              <span>{shot.label}</span>
              {index > 0 && <span>Villa Lume　/　Paros, Greece</span>}
            </p>
          )}
          <Title>
            {shot.lines[0]} <em>{shot.lines[1]}</em>
          </Title>
        </motion.div>
        {last && (
          <motion.div
            className="action"
            style={moving ? { opacity: action, pointerEvents } : undefined}
          >
            <Link
              id="residence"
              onFocus={reveal}
              className="cta"
              href="/collection/villa-lume"
            >
              Explore Villa Lume
            </Link>
          </motion.div>
        )}
      </div>
      <p className="still-index label">
        {shot.id}　/　05　 {shot.name}
      </p>
    </div>
  );
}
export default function EstateJourney() {
  const region = useRef<HTMLElement>(null);
  const { scrollYProgress: progress } = useScroll({
    target: region,
    offset: ["start start", "end end"],
  });
  const [active, setActive] = useState<boolean | null>(null);
  const moving = active === true;
  const [phone, setPhone] = useState(false);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(1);
  const fill = useTransform(progress, [0, 1], [0.2, 1]);
  useLayoutEffect(() => {
    const compact = matchMedia(portrait);
    const scrub = matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 330px)",
    );
    function update() {
      setActive(scrub.matches);
      setPhone(compact.matches);
    }
    update();
    for (const query of [compact, scrub])
      query.addEventListener("change", update);
    return () => {
      for (const query of [compact, scrub])
        query.removeEventListener("change", update);
    };
  }, []);
  useMotionValueEvent(progress, "change", (p) => {
    const current = Math.min(4, Math.floor(p * 5));
    setIndex(current);
    // Keep visited plates decoded for reverse scrolling; prepare just one ahead.
    setLoaded((old) => Math.max(old, current + 1));
  });
  useEffect(() => {
    if (location.hash === "#residence")
      document.getElementById("residence")?.focus();
  }, [moving]);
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
        {shots.map((shot, i) => (
          <Frame
            key={shot.id}
            index={i}
            progress={progress}
            moving={moving}
            phone={phone}
            load={active === false || i <= loaded}
          />
        ))}
        <div className="rail-line flex items-center justify-between">
          <div
            role="progressbar"
            aria-label="Villa Lume scenes"
            aria-valuemin={1}
            aria-valuemax={5}
            aria-valuenow={index + 1}
            aria-valuetext={shots[index].name}
            className="flex items-center gap-4"
          >
            {shots[index].id}　/　05
            <span className="meter">
              <motion.span style={{ scaleX: fill }} />
            </span>
          </div>
          <span>{shots[index].name}</span>
        </div>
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
