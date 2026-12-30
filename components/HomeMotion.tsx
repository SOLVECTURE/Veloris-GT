"use client";
import { useLayoutEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Action, Photo } from "./Controls";
import { useMotion } from "./Motion";
import { saveData } from "./Navigation";
import {Plate} from "./Plate";
import {interiorLabels,useSelection} from "./Selection";
import { startFilm } from "./film";

export function CameraControls(){
  return <div className="camera-controls" role="group" aria-label="Explore the car">
    <button aria-label="Rotate toward front" data-camera="-1"><i className="arrow right"/></button>
    <button aria-label="Rotate toward rear" data-camera="1"><i className="arrow right"/></button>
  </div>;
}

const instruments=[
  ["Rear drive","780","Nm","Peak torque","Torque goes to the rear axle, leaving the front wheels free to steer."],
  ["Centre seat","3.4","s","0 to 100 km/h","A central driving position puts both front wings at the same distance from the driver."],
  ["Power delivery","510","kW","Peak output","The electric drive delivers peak power through a single ratio, with no pause for a gear change."]
];

export function Engineering(){
  const [selected,select]=useState(0);
  const [title,value,unit,metric,copy]=instruments[selected];
  const {enabled}=useMotion();
  useLayoutEffect(()=>{
    if(!enabled)return;
    const ctx=gsap.context(()=>{
      gsap.registerPlugin(ScrollTrigger);
      const counter={value:0};
      const readout=document.querySelector<HTMLElement>(".meter strong")!;
      const trigger={trigger:".mechanics",start:"top 50%",once:true};
      gsap.timeline({scrollTrigger:trigger})
        .to(counter,{value:Number(value),duration:1.18,ease:"power3.out",onUpdate:()=>{
          readout.textContent=counter.value.toFixed(value.includes(".")?1:0);
        }})
        .fromTo(".needle",{left:"0%"},{left:["84%","66%","93%"][selected],duration:1.24,ease:"power3.out"},0);
    });
    return ()=>ctx.revert();
  },[selected,value,enabled]);
  return <section id="engineering" className="mechanics">
    <div className="engineering-title"><p className="kicker"><i/>02 &nbsp; / &nbsp; Engineering</p>
      <h2>Power in <em>reserve.</em></h2>
    </div>
    <div className="anchors">
      <Photo shot="quarter" className="static-angle"/>
      {instruments.map(([name],i)=><button key={name} onClick={()=>select(i)}
        aria-label={name} aria-controls="spec" aria-pressed={i===selected}><i/></button>)}
    </div>
    <div id="spec" aria-live="polite">
      <div className="meter" key={value} aria-label={value+" "+unit+" "+metric}>
        <div aria-hidden><strong>{value}</strong> {unit} <span>{metric}</span></div>
        <div className="scale"><i className="needle"/></div>
      </div>
      <div className="principle"><h3>{title}</h3><p>{copy}</p></div>
    </div>
    <div className="deck"><p>Fictional concept figures</p><Action href="/engineering/">Explore engineering</Action></div>
  </section>;
}

const details=[
  ["metal","A fingertip away","A slender metal stalk sits just behind the leather rim, within reach of the driver’s fingertips."],
  ["wheel","In the hand","leather follows the changing radius of the steering wheel."],
  ["cockpit","Centre stage","The instruments, steering wheel and seat share a single centre line."]
] as const;

export function Details(){
  const [index,setIndex]=useState(0);
  const {values}=useSelection();
  return <section id="atelier" className="workshop">
    <div className="detail-window">
      <Plate lazy source={"/cabin/"+details[index][0]+"-"+values[2]+values[3]} alt={details[index][1]}/>
    </div>
    <div className="work-copy">
      <p className="kicker"><i/>03 &nbsp; / &nbsp; Craft</p>
      <h2>At close <em>range.</em></h2>
      <div className="loupe" role="group" aria-label="Detail views">
        {["Metal","Leather","Cockpit"].map((item,i)=><button key={item} aria-pressed={i===index} onClick={()=>setIndex(i)}>{item}</button>)}
      </div>
      <div aria-live="polite" className="article">
        <h3>{details[index][1]}</h3><p>{index===1&&interiorLabels[0][values[2]]+" "}{details[index][2]}</p>
      </div>
      <div className="work-links"><Action href="/atelier/">The atelier</Action><Action href="/gallery/?slide=5">Interior gallery</Action></div>
    </div>
  </section>;
}

export function HomeMotion(){
  const {enabled}=useMotion();
  useLayoutEffect(()=>{
    const root=document.querySelector<HTMLElement>(".home")!;
    const links=root.querySelectorAll<HTMLAnchorElement>(".chapter-rail a");
    const sections=Array.from(links,link=>document.getElementById(link.hash.slice(1))!);
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        links.forEach((link,i)=>{
          if(sections[i]===entry.target)link.setAttribute("aria-current","location");
          else link.removeAttribute("aria-current");
        });
      }
    },{rootMargin:"-42% 0px -42% 0px"});
    sections.forEach(section=>observer.observe(section));
    let endFilm:(()=>void)|undefined;
    const ctx=gsap.context(()=>{
      if(!enabled)return;
      gsap.registerPlugin(ScrollTrigger);
      if(!saveData())endFilm=startFilm(root);
      gsap.from(".blade img",{scale:1.28,xPercent:-6,ease:"none",scrollTrigger:{trigger:".blade",start:"top bottom",end:"bottom top",scrub:.25}});
      gsap.timeline({scrollTrigger:{trigger:".workshop",start:"top 95%",end:"top 6%",scrub:.32}})
        .from(".detail-window",{clipPath:"inset(0 42% 0 42%)",ease:"power2.out"},0)
        .from(".detail-window img",{scale:1.28,rotation:-4,ease:"none"},0)
        .from(".work-copy h2",{clipPath:"inset(0 100% 0 0)",ease:"power2.out"},.07);
      gsap.from(".personalise .showroom",{clipPath:"inset(12% 0 12% 38%)",ease:"power2.out",
        scrollTrigger:{trigger:".personalise",start:"top bottom",end:"top 25%",scrub:.3}});
      const end={trigger:"#invitation",start:"top 90%",end:"bottom bottom",scrub:.28};
      gsap.timeline({scrollTrigger:end})
        .from(".vanishing .photo",{scale:1.54,opacity:.35,ease:"none"})
        .from(".vanishing i",{scaleX:0,opacity:0,ease:"power3.out"},.2);
    },root);
    return ()=>{observer.disconnect();endFilm?.();ctx.revert()};
  },[enabled]);
  return null;
}