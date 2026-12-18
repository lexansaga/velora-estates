"use client";
import { useEffect, useState } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Pause, Play, MoveDown } from "lucide-react";
import Selected from "./selected";
import { Team, Stories, Invitation } from "./chapters";
import { homes, locationLabel, number, photo } from "./residences";
import { Arrows, useSlider } from "./slider";

// The wide image is cropped to cover the full viewport, even in portrait.
const sizes = "max(100vw, 178svh)";
export default function HomePage() {
  return (
    <>
      <Hero />
      <Selected />
      <Team />
      <Stories />
      <Invitation />
    </>
  );
}
function Hero() {
  const [playing, setPlaying] = useState(false);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const { index, step, select, gestures } = useSlider(homes.length, 0, () =>
    setPlaying(false),
  );
  const home = homes[index];
  const reduced = useReducedMotion();
  useEffect(() => {
    const next = new window.Image();
    const { props } = getImageProps({
      src: photo(homes[(index + 1) % homes.length]),
      fill: true,
      alt: "",
      sizes,
    });
    next.sizes = sizes;
    next.srcset = props.srcSet ?? "";
    next.src = props.src;
    void next.decode().catch(() => {});
  }, [index]);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => select((index + 1) % homes.length), 8500);
    return () => clearTimeout(timer);
  }, [index, playing, select]);
  useEffect(() => {
    function arrow(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.metaKey ||
        e.target !== document.body ||
        window.scrollY >= window.innerHeight ||
        document.querySelector(".expanded,dialog[open]")
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        setPlaying(false);
        select(
          (i) =>
            (i + (e.key === "ArrowRight" ? 1 : -1) + homes.length) %
            homes.length,
        );
      }
    }
    window.addEventListener("keydown", arrow);
    return () => window.removeEventListener("keydown", arrow);
  }, [select]);
  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured residences"
      {...gestures}

      onFocus={(e) => {
        if (e.target.matches(":focus-visible") && e.target.tagName === "A")
          setPlaying(false);
      }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={home.id + retry}
          className={`scene ${home.id}`}
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.65, ease: "easeInOut" }}
        >
          <Image
            onError={() => {
              setError(home.id);
              setPlaying(false);
            }}
            onLoad={() =>
              setError((current) => (current === home.id ? "" : current))
            }
            alt=""
            src={photo(home)}
            fill
            sizes={sizes}
            loading="eager"
            fetchPriority={index === 0 ? "high" : "auto"}
          />
        </motion.div>
      </AnimatePresence>
      <div className="relative" aria-live={playing ? "off" : "polite"}>
        {error === home.id && (
          <button
            className="mb-4 underline"
            onClick={() => setRetry((n) => n + 1)}
          >
            Retry image
          </button>
        )}
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            initial={reduced ? false : { y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: reduced ? 0 : 0.24,
              delay: reduced ? 0 : 0.1,
            }}
          >
            <p className="label">{locationLabel(home)}</p>
            <h1>{home.name}</h1>
            <span className="sr-only">
              {index + 1} of {homes.length}
            </span>
          </motion.div>
        </AnimatePresence>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            className="cta"
            href={`/collection/${home.slug}`}
            aria-label={`Explore residence: ${home.name}`}
          >
            Explore residence
          </Link>
          <div className="flex items-center gap-3">
            <a className="under" href="#properties">
              Explore collection
            </a>
            <a
              className="icon"
              href="#properties"
              aria-label="Scroll to selected homes"
            >
              <MoveDown />
            </a>
          </div>
        </div>
      </div>
      <div className="controls relative flex items-center">
        <span>{number(index + 1)}</span>
        <span className="track">
          <span style={{ width: `${(100 * (index + 1)) / homes.length}%` }} />
        </span>
        <span className="muted">{number(homes.length)}</span>
        <button
          className="icon mr-auto"
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <Arrows item="residence" step={step} />
      </div>
    </section>
  );
}
