"use client";
import {useEffect,useRef,useState} from "react";

export function Plate({source,alt,sizes="100vw",lazy=false}:{source:string;alt:string;sizes?:string;lazy?:boolean}){
  const root=useRef<HTMLDivElement>(null);
  const [loaded,setLoaded]=useState(false);
  const [shown,setShown]=useState(source);
  const [pending,setPending]=useState(false);
  const [failure,setFailure]=useState(false);
  const [attempt,retry]=useState(0);
  const [old,keep]=useState("");
  useEffect(()=>{
    let stale=false;
    setFailure(false);setPending(false);
    if(source===shown&&!attempt)return;
    const image=new Image();
    const timer=setTimeout(()=>{if(!stale)setPending(true)},240);
    const stop=()=>{clearTimeout(timer);setPending(false)};
    image.sizes=sizes;
    image.srcset=source+"-800.webp 800w, "+source+".webp 2000w";
    image.src=source+".webp";
    image.decode().then(()=>{
      if(stale)return;
      stop();
      if(source!==shown){keep(shown);setShown(source)}
      else if(root.current)root.current.querySelector("img")!.src=image.src;
    },()=>{if(!stale){stop();setFailure(true)}});
    return ()=>{stale=true;clearTimeout(timer)};
  },[source,shown,sizes,attempt]);
  useEffect(()=>{
    if(!old)return;
    const t=setTimeout(()=>keep(""),630);
    return ()=>clearTimeout(t);
  },[shown,old]);
  return <div ref={root} className="render-plate" data-shown={shown} data-loaded={loaded} aria-busy={pending}>
    {[old,shown].map((id,i)=>id?<img key={id} src={id+".webp"} alt={i?alt:""} draggable={false}
      srcSet={id+"-800.webp 800w, "+id+".webp 2000w"} sizes={sizes}
      loading={lazy?"lazy":"eager"} onLoad={()=>{if(i)setLoaded(true)}} onError={()=>{if(i)setFailure(true)}}
      className={old&&i?"plate-enter":""}/>:null)}
    {(pending||failure)&&<span role="status">{failure?<button onClick={()=>retry(n=>n+1)}>Image unavailable · Retry</button>:"Preparing image…"}</span>}
  </div>;
}