"use client";
import { useState, useRef } from "react";
import { MoveLeft, MoveRight } from "lucide-react";
export function useSlider(length: number, start = 0, stop?: () => void) {
  const [index, select] = useState(start);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  function step(by: number) {
    stop?.();
    select((i) => (i + by + length) % length);
  }
  const gestures = {
    onTouchStart(e: React.TouchEvent) {
      touch.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchEnd(e: React.TouchEvent) {
      if (!touch.current) return;
      const x = e.changedTouches[0].clientX - touch.current.clientX,
        y = e.changedTouches[0].clientY - touch.current.clientY;
      touch.current = null;
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4)
        step(x < 0 ? 1 : -1);
    },
    onKeyDown(e: React.KeyboardEvent) {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
    },
  };
  return { index, select, gestures, step };
}
export function Arrows({
  step,
  item,
}: {
  step: (n: number) => void;
  item: string;
}) {
  return (
    <div className="arrows flex gap-3 sm:gap-5">
      <button
        className="icon"
        aria-label={`Previous ${item}`}
        onClick={() => step(-1)}
      >
        <MoveLeft />
      </button>
      <button
        className="icon"
        aria-label={`Next ${item}`}
        onClick={() => step(1)}
      >
        <MoveRight />
      </button>
    </div>
  );
}
