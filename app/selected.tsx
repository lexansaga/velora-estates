"use client";
import Link from "next/link";
import { homes, number } from "./residences";
import { Arrows, useSlider } from "./slider";
import { Chapter } from "./chapter";
import { Card } from "./chapters";

export default function Selected() {
  const { index, step, gestures } = useSlider(homes.length);
  return (
    <Chapter
      id="properties"
      tabIndex={-1}
      className="wrap chapter selected"
      aria-label="Selected homes"
      aria-roledescription="carousel"
      {...gestures}
    >
      <div>
        <p className="label">The collection</p>
        <h2>Selected homes</h2>
      </div>
      <div className="rail-controls flex items-center justify-between">
        <span role="status" className="sr-only">
          {homes[index].name}, {index + 1} of {homes.length}
        </span>
        <span className="label" aria-hidden>
          {number(index + 1)}　/　{number(homes.length)}
        </span>
        <Arrows step={step} item="property" />
      </div>
      <div className="rail">
        {homes.map((_, offset) => {
          const home = homes[(index + offset) % homes.length];
          // Stable slots retain keyboard focus when their contents rotate.
          return (
            <div key={offset}>
              <Card home={home} />
            </div>
          );
        })}
      </div>
      <Link className="under" href="/collection">
        View all residences
      </Link>
    </Chapter>
  );
}
