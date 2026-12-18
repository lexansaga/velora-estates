import Image from "next/image";
import Link from "next/link";
import { MoveRight } from "lucide-react";
import { homes, photo } from "../residences";
import { Team } from "../chapters";
import { Chapter } from "../chapter";
export const metadata = { title: "About" };
export default function About() {
  return (
    <>
      <section className="wrap content split about">
        <div>
          <p className="label">About Velora</p>
          <h1>
            A house begins
            <br />
            <em>with its light.</em>
          </h1>
          <div className="bodycopy">
            <p>
              We select homes for the way they feel at different hours. The
              shade of an arcade at noon. A table beside the last patch of
              evening sun.
            </p>
          </div>
        </div>
        <div className="relative aspect-[616/746]">
          <Image
            src={photo(homes[2])}
            fill
            sizes="(min-width:900px) 45vw, 100vw"
            alt="Casa Ocre in Mallorca"
            loading="eager"
          />
        </div>
      </section>
      <Chapter className="wrap chapter">
        <p className="label">Casa Ocre / Mallorca</p>
        <h2>The arcade</h2>
        <div className="grid md:grid-cols-3 gap-7 mt-10">
          {[
            "Plaster catches the sun across the curve of each arch.",
            "Deep reveals soften the glare as it reaches the salon.",
            "Light reflected off the pool moves across the dining room walls.",
          ].map((text, i) => (
            <figure key={text}>
              <div className="relative aspect-video">
                <Image
                  src={photo(homes[2], i)}
                  fill
                  sizes="(min-width:768px) 30vw,100vw"
                  alt=""
                />
              </div>
              <figcaption className="mt-6">{text}</figcaption>
            </figure>
          ))}
        </div>
      </Chapter>
      <Team />
      <Chapter className="wrap chapter">
        <h2>About this portfolio</h2>
        <p className="bodycopy">
          These are architectural visualizations, not photographs of available
          properties. The homes, prices, agents and testimonials are fictional.
          Viewing previews do not create appointments.
        </p>
        <Link className="under" href="/collection">
          Explore the collection <MoveRight />
        </Link>
      </Chapter>
    </>
  );
}
