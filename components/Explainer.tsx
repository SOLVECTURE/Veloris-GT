"use client";
import {useState} from "react";
import {Showroom} from "./Showroom";
import {useSelection} from "./Selection";
const parts=[
 {name:"Headlamp",title:"A blade of light.",copy:"The lamps follow the rising edge of the nose. Follow the line inwards to see how the lens narrows into the panel gap.",pose:{x:.59,y:.65,z:2.17,yaw:.55,pitch:.16,zoom:5.3},line:"M6 57 Q121 44 304 12 Q266 46 6 57Z"},
 {name:"Front wheel",title:"Behind the spokes.",copy:"The polished spokes frame the perforated disc. A fixed burgundy caliper straddles its edge, clear of the turning rim.",pose:{x:1.04,y:.39,z:1.48,yaw:1.14,pitch:.06,zoom:2.95},line:"M155 4a34 34 0 1 1 0 68a34 34 0 1 1 0 -68 M155 12a26 26 0 1 1 0 52a26 26 0 1 1 0 -52 M0 38H127 M183 38H310"},
 {name:"Shoulder",title:"Sculpted in section.",copy:"A crease starts behind the front wheel. It gathers the reflection from the upper door and carries it over the rear arch.",pose:{x:1.02,y:.62,z:-.22,yaw:1.81,pitch:.18,zoom:2.2},line:"M3 62 C110 60 214 4 307 14 M6 68 Q208 25 297 28"}
];
export function Explainer(){
 const [active,setActive]=useState(-1);
 const {values}=useSelection();
 const part=parts[active];
 return <div className="lab">
   <div className="specimen" data-detail={active}>
    <Showroom choices={values} engineering focus={part?.pose}/>
    {!part&&<div className="locators">
      {parts.map(({name},i)=><button key={name} className={"spot point-"+i} aria-label={"Inspect "+name} onClick={()=>setActive(i)}><i>+</i></button>)}
    </div>}
    {part&&<button className="return-view" onClick={()=>setActive(-1)}>↶ &nbsp; Full view</button>}
   </div>
   <div className="lab-copy">
    <p className="label">Engineering &nbsp; / &nbsp; {part?"0"+(active+1):"Overview"}</p>
    <div key={active} aria-live="polite">
      <h1>{part?.title||"Anatomy of the GT."}</h1>
      <svg viewBox="0 0 310 76" aria-hidden="true"><path pathLength="1" d={part?.line||"M4 55C45 38 79 4 187 9S275 32 305 39 M6 65H304"}/></svg>
      <p>{part?.copy||"Select a point on the car to study the lens, the wheel assembly or the changing curvature of the body."}</p>
    </div>
    <div className="part-list">{parts.map(({name},i)=><button key={name} aria-pressed={i===active} onClick={()=>setActive(active===i?-1:i)}>
      <span>0{i+1}</span>{name}<i>{active===i?"−":"+"}</i></button>)}</div>
   </div>
 </div>
}