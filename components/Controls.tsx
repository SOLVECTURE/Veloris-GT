import type { ReactNode } from "react";

export function Logo() {
  return <a className="logo" href="/" aria-label="Veloris home"><img width="171" height="15" src="/images/veloris.svg" alt="Veloris" /></a>;
}

type ControlProps = {
  href?: string; onClick?: () => void; children: ReactNode;
  kind?: "link" | "button" | "plain"; className?: string; submit?: boolean;
};

export function Action({ href, onClick, children, kind = "link", className = "", submit }: ControlProps) {
  const view = <span className="surface">{children}
    {kind !== "plain" && <i aria-hidden className={kind === "button" ? "arrow right" : "arrow up"}/>}
  </span>;
  const style = "action " + kind + " " + className;
  return href ? <a href={href} className={style} onClick={onClick}>{view}</a> :
    <button className={style} type={submit ? "submit" : "button"} onClick={onClick}>{view}</button>;
}

const alt = {
  garnet:"Garnet lake Veloris GT", broadside:"Garnet GT side profile",quarter:"Rear quarter of the garnet GT",lamp:"Daylight blade cut into the bonnet",
  coast: "Boreal silver GT from the front quarter",
  profile: "Low, swept roof and cutaway flanks in profile",
  drive: "Rear quarter with twin red lamps",
  front: "Twin white lights above the front splitter",
  cockpit: "Central driving position and sculpted oxblood upholstery",
  dial: "Textured leather wheel and driver display",
  wheel: "Machined wheel, ventilated disc and burgundy caliper",
  tail: "Rear lamps at dusk"
};

export type Shot = keyof typeof alt;

export function Photo({ shot, priority = false, className = "", sizes = "100vw", decorative = false }: {
  shot: Shot; priority?: boolean; className?: string; sizes?: string; decorative?: boolean;
}) {
  const url = shot==="cockpit"?"/cabin/cockpit-00":"/stills/" + (shot==="broadside"?"profile-1":shot==="quarter"?"drive-1":shot);
  const w = 2000;
  const sources = (ext: string) => url + "-800." + ext + " 800w, " + url + "." + ext + " " + w + "w";
  return <picture className={"photo still-" + shot + " " + className}>
    <img alt={decorative ? "" : alt[shot]} src={url + ".webp"} srcSet={sources("webp")} sizes={sizes}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" draggable={false} />
  </picture>;
}
