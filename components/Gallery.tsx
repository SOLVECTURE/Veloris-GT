"use client";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {Action} from "./Controls";
import {Cabin,CabinImage,Materials} from "./Cabin";
import {Header} from "./Navigation";
import {Plate} from "./Plate";
import {Showroom} from "./Showroom";
import {useSelection,exteriorURL} from "./Selection";
import {paints,Swatches} from "./Finishes";
import "./gallery.css";

const photos=[
 ["coast","First light"],["profile","The roofline"],["drive","Rear sculpting"],["front","Twin blades"],
 ["cockpit","The driving position"],["wheel","In the grip"],["dashboard","Instruments"],
 ["seats","Seat contours"],["metal","Metal controls"]
];
const fallback=[photos[3],photos[0],photos[1],photos[2]];
export function Gallery({orbit=false}:{orbit?:boolean}){
 const [index,setIndex]=useState(0);
 const [live,setLive]=useState(orbit);
 const [status,setStatus]=useState("pending");
 const {values,select}=useSelection();
 const unavailable=live&&(status==="failed"||status==="still");
 const slides=unavailable?fallback:photos;
 const inside=!live&&index>=4;
 const [view,title]=slides[index%slides.length];
 const start=useRef<number|null>(null);
 function move(i:number){
   const next=(i+slides.length)%slides.length;
   setIndex(next);
   if(!live)window.history.replaceState(null,"","?mode=photo&slide="+(next+1));
 }
 function mode(next:boolean){
   if(next===live)return;
   setIndex(0);setStatus("pending");setLive(next);
   window.history.replaceState(null,"",next?"?mode=360":"?mode=photo&slide=1");
 }
 useLayoutEffect(()=>{
   const params=new URLSearchParams(location.search);
   const i=Number(params.get("slide"));
   if(i>=1&&i<=photos.length&&Number.isInteger(i)){
     if(orbit&&!params.has("mode")){setIndex((i-1)%4)}else{setLive(false);setIndex(i-1)}
   }
   if(params.get("mode")==="360")setLive(true);
 },[orbit]);
 useEffect(()=>{
   function key(e:KeyboardEvent){
     if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector("dialog[open]")||e.target instanceof HTMLInputElement)return;
     if(e.key==="Escape"&&orbit){location.assign("/gt/");return}
     if(live&&!unavailable)return;
     if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
       e.preventDefault();move(index+(e.key==="ArrowLeft"?-1:1))
     }
   }
   window.addEventListener("keydown",key);
   return ()=>window.removeEventListener("keydown",key);
 });
 return <main className="collection">
   <Header/>
   <div className="gallery-toolbar">
     <nav aria-label="Gallery mode">
       <button aria-pressed={!live} onClick={()=>mode(false)}>Photography</button>
       <button aria-pressed={live} onClick={()=>mode(true)}>Explore 360°</button>
     </nav>
     <Action href="/configure/">Configure your GT</Action>
   </div>
   <div className={"exhibition"+(inside?" interior":"")}>
    {live&&<Showroom choices={values} onStatus={setStatus}/>}
    {(!live||unavailable)&&<div className="photo-mode" key={live?"fallback":inside?"inside":"outside"}
      onPointerDown={e=>{if((e.target as Element).closest("button,dialog"))return;
        start.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerCancel={()=>start.current=null}
      onPointerUp={e=>{if(start.current===null)return;
        const dx=e.clientX-start.current;start.current=null;
        if(Math.abs(dx)>40)move(index-Math.sign(dx))}}>
       {inside?view==="cockpit"?<Cabin/>:<CabinImage view={view}/>:<><div className="wall"/><div className="ground"/>
        <Plate source={exteriorURL(view,values[0])} alt={paints[values[0]]+" · "+title}/></>}
       {unavailable&&<span className="fallback-tag">3D unavailable · Four still angles</span>}
    </div>}
   </div>
   <div className="gallery-index">
     <div><p className="label">{live&&!unavailable?"Live studio":(index+1).toString().padStart(2,"0")+"    /    "+slides.length.toString().padStart(2,"0")}</p>
     <h1 aria-live="polite">{live&&!unavailable?paints[values[0]]:title}</h1></div>
     {inside?<Materials/>:<Swatches paint={values[0]} select={n=>select(0,n)}/>}
     <div className="gallery-controls">
       {!live&&<button onClick={()=>move(inside?0:4)}>{inside?"Exterior":"Interior"}</button>}
       {(!live||unavailable)&&<><button aria-label="Previous image" onClick={()=>move(index-1)}><i className="arrow right"/></button>
       <button aria-label="Next image" onClick={()=>move(index+1)}><i className="arrow right"/></button></>}
       {live&&<Action href="/gt/">The GT</Action>}
     </div>
   </div>
   <div className="gallery-more"><Action href="/configure/">Configure your GT</Action></div>
 </main>
}