import {Header} from "@/components/Navigation";
import {Action} from "@/components/Controls";
import {CabinImage,Materials} from "@/components/Cabin";
import "../stories.css";
export const metadata={title:"Atelier"};
export default function Atelier(){
 return <main className="atelier-v3 light"><Header/>
  <section className="bench">
    <div><p className="label">Veloris atelier</p><h1>A matter<br/>of <em>touch.</em></h1>
    <p>The metal stalk and the leather grip meet at the fingertips. Pair their finishes in the same light.</p>
    <Materials/><Action href="/configure/">Continue to the studio</Action></div>
    <div className="texture"><CabinImage view="metal"/></div>
  </section>
  <section className="grip"><div><CabinImage view="seats"/></div>
    <div><p className="label">Upholstery</p><h2>Following the curve.</h2><p>A hexagonal grain travels across the shoulder of the central seat, catching the light as it turns into the bolster.</p><Action href="/gallery/?slide=5">Cockpit gallery</Action></div>
  </section>
 </main>
}