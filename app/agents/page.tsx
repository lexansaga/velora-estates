import { Team, Invitation } from "../chapters";
export const metadata = { title: "Agents" };
export default function Agents() {
  return (
    <>
      <div className="wrap content">
        <p className="label mb-6">Fictional directory</p>
        <h1>Our agents</h1>
        <p className="bodycopy">
          Meet three fictional guides, each looking at a different market
          through the rooms of one home.
        </p>
      </div>
      <Team />
      <Invitation />
    </>
  );
}
