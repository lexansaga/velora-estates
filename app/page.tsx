import { existsSync } from "node:fs";
import EstateJourney from "@/components/ui/estate-journey";
import Selected from "./selected";
import { Team, Stories, Invitation } from "./chapters";
export default function HomePage() {
  const native = ["desktop", "portrait"].every((view) =>
    ["mp4", "webp"].every((ext) =>
      existsSync(`${process.cwd()}/public/lume/v4/${view}.${ext}`),
    ),
  );
  return (
    <>
      <EstateJourney native={native} />
      <Selected />
      <Team />
      <Stories />
      <Invitation />
    </>
  );
}
