import { Action } from "./Controls";
import "./performance.css";

const stats = [["3.4", "s", "0 to 100 km/h"], ["510", "kW", "Peak output"], ["780", "Nm", "Peak torque"]];

export function Performance({engineering = false}: { engineering?: boolean }) {
  const Heading = "h2";
  return <section className="performance">
    <p className="label">Performance</p>
    <Heading>Power in reserve.</Heading>
    <dl>{stats.map(([value, unit, label]) => <div key={label}>
      <dt>{label}</dt>
      <dd><span className="quantity"><span className="display">{value}</span> <small>{unit}</small></span></dd>
    </div>)}</dl>
    <div className="performance-bottom">
      <p>Fictional concept data. Figures are illustrative.</p>
      <Action href={engineering ? "#chassis" : "/engineering/"}>Explore engineering</Action>
    </div>
  </section>;
}
