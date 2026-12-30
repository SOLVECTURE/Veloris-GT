import {Header} from "@/components/Navigation";
import {Explainer} from "@/components/Explainer";
import {Performance} from "@/components/Performance";
import {FigureMotion} from "@/components/FigureMotion";
import {Action,Photo} from "@/components/Controls";
import "../stories.css";
export const metadata={title:"Engineering"};
export default function Engineering(){
 return <main className="engineering"><Header/><Explainer/>
   <Performance engineering/><FigureMotion/>
   <section id="chassis" className="chassis light">
    <Photo shot="wheel"/><div><p className="label">Chassis study</p><h2>At the road.</h2>
      <p>A short front overhang places the front wheels near the leading edge. From the side, the two arches frame the driving position.</p>
      <Action href="/angles/">Explore 360°</Action>
    </div>
   </section>
 </main>
}