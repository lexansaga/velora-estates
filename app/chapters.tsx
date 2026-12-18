import Image from "next/image";
import Link from "next/link";
import { MoveRight } from "lucide-react";
import { homes, Home, photo } from "./residences";
import { Chapter } from "./chapter";

export function Card({
  home,
  query = "",
  level: Title = "h3",
}: {
  home: Home;
  query?: string;
  level?: "h2" | "h3";
}) {
  return (
    <Link className="card" href={`/collection/${home.slug}${query}`}>
      <div key={home.id} className="relative aspect-[42/31]">
        <Image
          src={photo(home)}
          alt=""
          fill
          sizes="(min-width:1024px) 31vw, (min-width:768px) 46vw, 92vw"
        />
      </div>
      <div key={home.slug} className="caption">
        <p className="label">{home.place}</p>
        <Title className="flex items-center justify-between">
          {home.name}
          <MoveRight />
        </Title>
        <p className="comparison">
          <span>{home.price}</span>
          <span className="muted">
            {home.beds} beds　/　{home.baths} baths　/　{home.area} m²
          </span>
        </p>
      </div>
    </Link>
  );
}
export function AgentLink({ home }: { home: Home }) {
  const { agent } = home;
  return (
    <article>
      <Link className="agent" href={`/agents/${agent.slug}`}>
        <span aria-hidden className="monogram">
          {agent.initials}
        </span>
        <div>
          <h3>{agent.name}</h3>
          <p className="muted">{home.place}</p>
        </div>
        <MoveRight />
      </Link>
    </article>
  );
}
export function Team() {
  return (
    <Chapter id="agents" className="chapter inverse">
      <div className="wrap team">
        <div>
          <p className="label">Our agents　/　Fictional profiles</p>
          <h2>Local insight</h2>
        </div>
        <div className="relative portrait">
          <Image
            src={photo(homes[1], 1)}
            alt="Olive chairs in the salon at Haus Firn"
            fill
            sizes="(min-width:900px) 44vw, 100vw"
          />
        </div>
        <div>
          {homes.map((home) => (
            <AgentLink key={home.id} home={home} />
          ))}
        </div>
      </div>
    </Chapter>
  );
}
export function Stories() {
  return (
    <Chapter className="chapter stories">
      <div className="wrap">
        <h2 className="label">Fictional testimonials</h2>
        <div className="quotes">
          <figure>
            <blockquote>
              “Elena knew exactly when the terrace would fall into shade. We
              stayed for hours.”
            </blockquote>
            <figcaption>Mara D.　/　Paros</figcaption>
          </figure>
          <figure>
            <blockquote>
              “We asked for quiet. Lukas took us to the house at rush hour so we
              could hear it.”
            </blockquote>
            <figcaption>Theo R.　/　Lake Lucerne</figcaption>
          </figure>
        </div>
      </div>
    </Chapter>
  );
}
export function Invitation({ home }: { home?: Home }) {
  return (
    <Chapter className="chapter invitation">
      <Image src={photo(home ?? homes[0], 2)} alt="" fill sizes="100vw" />
      <div className="relative wrap">
        <p className="label">Private viewing</p>
        <h2>Step inside.</h2>
        <p>Choose a home and a time to visit.</p>
        <Link
          className="cta gap-8"
          href={home ? `/viewing?home=${home.slug}` : "/viewing"}
        >
          Preview a viewing <MoveRight />
        </Link>
        <p className="muted">Demo only. No appointment is booked.</p>
      </div>
    </Chapter>
  );
}
