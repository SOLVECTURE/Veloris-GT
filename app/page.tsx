import { Header } from "@/components/Navigation";
import { Action, Logo, Photo } from "@/components/Controls";
import { FinishSelector } from "@/components/Finishes";
import { HomeMotion, Engineering, CameraControls, Details } from "@/components/HomeMotion";
import { MotionSwitch } from "@/components/Motion";
import "./home.css";

const chapters=[
  ["top","Unveiling"],["silhouette","Form"],["engineering","Engineering"],
  ["atelier","Craft"],["personalisation","Personalisation"],["invitation","Invitation"]
];

export default function Home(){
  return <main className="home">
    <HomeMotion/>
    <nav className="chapter-rail" aria-label="Chapters">
      {chapters.map(([id,label])=><a key={id} href={"#"+id} aria-label={label}><span>{label}</span></a>)}
    </nav>
    <div className="track">
      <div className="backlot" aria-hidden>
        <div className="wall"/><div className="ground"/><div className="dusk"/>
        <div className="rig">
          <div className="turntable">
            <Photo shot="garnet" decorative priority/>
            <Photo shot="broadside" className="end-angle" decorative/>
            <Photo shot="quarter" className="end-angle" decorative/>
            <canvas width="1080" height="540"/>
            <div className="beam beam-l"/><div className="beam beam-r"/>
          </div>
        </div>
      </div>
      <section id="top" className="opening">
        <Header/>
        <div className="intro">
          <h1>Veloris GT</h1>
          <p>Engineered desire.</p>
        </div>
        <div className="deck">
          <Action href="/configure/" kind="button">Configure your GT</Action>
          <a href="#silhouette" className="descend"><i aria-hidden className="arrow down"/>Explore the GT</a>
          <Action href="/angles/">Explore 360°</Action>
        </div>
        <MotionSwitch/>
        <CameraControls/>
      </section>
      <section id="silhouette" className="form-scene">
        <div className="form-heading">
          <div><p className="kicker"><i/>01 &nbsp; / &nbsp; Form</p><h2>One continuous <em>line.</em></h2></div>
          <p>From the tip of the nose to the rear haunch, the roof falls away in a single arc.</p>
        </div>
        <Photo shot="broadside" className="static-angle"/>
        <div className="datum"><i/><span>Side elevation</span><i/></div>
        <div className="deck">
          <Action href="/gallery/?slide=2">Explore the profile</Action>
          <Action href="/angles/">View all angles</Action>
        </div>
      </section>
      <Engineering/>
    </div>
    <section className="blade"><Photo shot="lamp"/><div><p className="kicker"><i/>Exterior study</p><h2>Light, <em>cut fine.</em></h2><Action href="/gt/">See the GT</Action></div></section>
    <Details/>
    <FinishSelector/>
    <footer id="invitation">
      <div className="invitation-copy">
        <p className="kicker"><i/>Private viewing</p>
        <h2>Meet the GT <em>in person.</em></h2>
        <Action kind="button" href="/viewing/">Request a viewing</Action>
      </div>
      <div className="vanishing"><Photo shot="tail"/><i/><i/></div>
      <div className="signature"><Logo/><Action href="/contact/">Contact</Action></div>
      <div className="legal">
        <p>Veloris GT &nbsp; / &nbsp; Fictional design study<br/>
          <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Car Concept</a>
          {" by Eric Chadwick / Darmstadt Graphics Group GmbH, 2024. Adapted under "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </p>
        <Action href="#top" kind="plain">Back to top</Action>
      </div>
    </footer>
  </main>;
}