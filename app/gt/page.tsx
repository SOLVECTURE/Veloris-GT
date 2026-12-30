import {Header} from "@/components/Navigation";
import {Action,Photo} from "@/components/Controls";
import "../stories.css";
export const metadata={title:"The GT"};
export default function Model(){
 return <main className="portrait"><Header/>
   <section className="gt-portrait">
     <h1>Veloris <em>GT</em></h1>
     <a href="/angles/" aria-label="Explore the GT in 360 degrees"><Photo shot="quarter" priority/></a>
     <div><Action href="/angles/" kind="button">Explore 360°</Action><Action href="/configure/">Configure your GT</Action></div>
   </section>
   <section className="portrait-pair light">
    <div><p className="label">Bodywork</p><h2>Seen from the wheel.</h2>
     <p>Two front wings frame the road. The steering wheel sits on the centre line between them, the reference point for the shape of the GT.</p>
     <Action href="/engineering/">Explore engineering</Action></div>
    <a href="/gallery/?slide=5"><Photo shot="cockpit"/><span>Step inside ↗</span></a>
   </section>
 </main>
}