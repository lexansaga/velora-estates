import Link from "next/link";
import { notFound } from "next/navigation";
import { homes, locationLabel } from "../../residences";
import { Suspense } from "react";
import Back from "./back";
import Gallery from "./gallery";
import { Card, AgentLink } from "../../chapters";
import { Chapter } from "../../chapter";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return homes.map(({ slug }) => ({ slug }));
}
async function getHome({ params }: Props) {
  const { slug } = await params;
  return homes.find((h) => h.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return { title: (await getHome(props)).name };
}
export default async function Detail(props: Props) {
  const home = await getHome(props);
  return (
    <>
      <div className="wrap">
        <Suspense>
          <Back />
        </Suspense>
      </div>
      <article className="wrap content split detail">
        <div className="info">
          <p className="label">{locationLabel(home)}</p>
          <h1>{home.name}</h1>
          <p className="price">{home.price}</p>
        </div>
        <Gallery home={home} />
        <Chapter className="details">
          <ul className="facts">
            <li>{home.beds} bedrooms</li>
            <li>{home.baths} baths</li>
            <li>{home.area} m²</li>
          </ul>
          <h2>Inside {home.name}</h2>
          <p className="bodycopy muted">{home.description}</p>
          <p className="label">Local agent / Fictional profile</p>
          <AgentLink home={home} />
          <Link className="cta" href={`/viewing?home=${home.slug}`}>
            Request private viewing
          </Link>
        </Chapter>
      </article>
      <Chapter className="wrap chapter">
        <h2>Other residences</h2>
        <div className="grid md:grid-cols-2 gap-7 mt-10">
          {homes
            .filter((h) => h !== home)
            .map((h) => (
              <Card key={h.slug} home={h} />
            ))}
        </div>
      </Chapter>
    </>
  );
}
