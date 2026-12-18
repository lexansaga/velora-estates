import { notFound } from "next/navigation";
import { homes } from "../../residences";
import { Card, Invitation } from "../../chapters";
export function generateStaticParams() {
  return homes.map(({ agent }) => ({ slug: agent.slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function getMarket({ params }: Props) {
  const { slug } = await params;
  return homes.find((h) => h.agent.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return { title: (await getMarket(props)).agent.name };
}
export default async function Profile(props: Props) {
  const home = await getMarket(props);
  const { agent } = home;
  return (
    <>
      <article className="wrap content split about">
        <div>
          <span aria-hidden className="monogram">
            {agent.initials}
          </span>
          <p className="label mt-6">Fictional profile　/　{home.place}</p>
          <h1>{agent.name}</h1>
          <p className="bodycopy">{agent.perspective}</p>
        </div>
        <Card home={home} level="h2" />
      </article>
      <Invitation home={home} />
    </>
  );
}
