import Image from "next/image";
import Link from "next/link";
import { MoveRight } from "lucide-react";
import { homes, photo } from "../residences";
export const metadata = { title: "About" };
export default function About() {
  return (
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
            We select homes for the way they feel at different hours. The shade
            of an arcade at noon. A table beside the last patch of evening sun.
          </p>
          <p className="mt-7">
            Our collection brings these places together, with private visits
            arranged around your plans.
          </p>
        </div>
        <Link className="under" href="/collection">
          Explore the collection <MoveRight />
        </Link>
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
  );
}
