import Link from "next/link";
import { notFound } from "next/navigation";
import { homes, locationLabel } from "../../residences";
import { Suspense } from "react";
import Back from "./back";
import Gallery from "./gallery";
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
    <article className="wrap content split detail">
      <div className="info">
        <p className="label">{locationLabel(home)}</p>
        <h1>{home.name}</h1>
        <p className="price">{home.price}</p>
      </div>
      <Gallery home={home} />
      <div className="details">
        <p className="bodycopy muted">{home.description}</p>
        <ul className="facts">
          <li>{home.beds} bedrooms</li>
          <li>{home.baths} baths</li>
          <li>{home.area} m²</li>
        </ul>
        <Link className="cta" href={`/viewing?home=${home.slug}`}>
          Request private viewing
        </Link>
        <Suspense>
          <Back />
        </Suspense>
      </div>
    </article>
  );
}
