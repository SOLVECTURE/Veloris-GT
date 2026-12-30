"use client";
import {useEffect, useRef, useState} from "react";
import {gsap} from "gsap";
import type {Pose} from "./vehicle";
import {useMotion} from "./Motion";
import {saveData} from "./Navigation";
import {Plate} from "./Plate";
import {exteriorURL} from "./Selection";
import "./showroom.css";


const angles:Record<string,number>={Front:0, Side:Math.PI/2, Rear:Math.PI};
type Controls={
  move:(values:Partial<Pose>,duration?:number)=>void;
  target:Pose; animate:boolean;
};
type Status="pending"|"ready"|"still"|"failed";
export type Focus={x:number;y:number;z:number;yaw:number;pitch:number;zoom:number};
export function Showroom({choices,compact=false,inspect=false,focus,engineering=false,onStatus}:{choices:number[];compact?:boolean;inspect?:boolean;focus?:Focus;engineering?:boolean;onStatus?:(value:Status)=>void}) {
  const [paint,wheel=0,leather=0,trim=0]=choices;
  const [retry,setRetry]=useState(0);
  const [status,setStatus]=useState<Status>("pending");
  const [angle,setAngle]=useState("");
  const [opened,setOpened]=useState(false);
  const [inside,setInside]=useState(false);
  const interior=useRef(false);
  const ref=useRef<HTMLCanvasElement>(null);
  const api=useRef<Controls|null>(null);
  const drag=useRef<{id:number;x:number;y:number;yaw:number;pitch:number}|null>(null);
  const {enabled}=useMotion();
  useEffect(()=>onStatus?.(status),[status,onStatus]);
  useEffect(()=>{if(engineering&&status==="ready")api.current?.move(focus||{x:0,y:.59,z:.22,yaw:.8,pitch:.095,zoom:1},1.06)},[focus,engineering,status]);
  const settings=useRef({paint,wheel,leather,trim,enabled});
  useEffect(()=>{
    settings.current={paint,wheel,leather,trim,enabled};
    const c=api.current;
    if(!c||paint<0)return;
    c.animate=enabled;
    const change=paint!==c.target.paint ? {paint,mix:1} : {};
    c.move({...change,wheel,leather,trim},.64);
  },[paint,wheel,leather,trim,enabled]);

  useEffect(()=>{
    const canvas=ref.current!;
    const abort=new AbortController();
    let frame=0,visible=false,started=false;
    let vehicle:Awaited<ReturnType<typeof import("./vehicle").makeVehicle>>|undefined;
    let pose:Pose;
    const fail=()=>{
      if(abort.signal.aborted)return;
      setStatus("failed");
      if(pose)gsap.killTweensOf(pose);
      api.current=null;
      vehicle?.dispose();
      vehicle=undefined;
    };
    function schedule(){
      if(!visible||document.hidden||frame||!vehicle)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        if(!visible||document.hidden||!vehicle)return;
        const max=compact?1440:1760;
        const w=Math.min(max,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.65)));
        if(w<2)return;
        const h=Math.round(engineering?w*canvas.clientHeight/canvas.clientWidth:w/2);
        if(h<2)return;
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
        if(!interior.current)vehicle.draw(pose);
        setStatus("ready");
      });
    }
    async function start(){
      if(started||!visible||document.hidden)return;
      started=true;
      if(saveData()&&!retry){setStatus("still");return}
      try {
        const {makeVehicle,initialPose}=await import("./vehicle");
        if(abort.signal.aborted)return;
        vehicle=await makeVehicle(canvas,abort.signal);
        const {paint,wheel,leather,trim,enabled}=settings.current;
        pose={...initialPose,paint:Math.max(paint,0),wheel,leather,trim};
        const controls:Controls={
          target:{...pose}, animate:enabled,
          move(values,duration=.86){
            if(values.paint!==undefined){
              vehicle?.samplePaint();pose.paint=values.paint;pose.mix=0;
              delete values.paint;
              controls.target.paint=pose.paint;
            }
            Object.assign(controls.target,values);
            gsap.to(pose,{...values,duration:controls.animate?duration:0,ease:"power3.out",overwrite:"auto",onUpdate:schedule,onComplete:schedule});
          }
        };
        api.current=controls;
        schedule();
      }catch{fail()}
    }
    const resume=()=>{void start();schedule()};
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()});
    const resize=new ResizeObserver(schedule);
    intersection.observe(canvas);resize.observe(canvas);
    document.addEventListener("visibilitychange",resume);
    canvas.addEventListener("webglcontextlost",fail);
    return ()=>{
      abort.abort();
      // Wait until React has detached the canvas (Strict Mode can remount effects).
      queueMicrotask(()=>{
        if(started&&!canvas.isConnected&&vehicle)vehicle.releaseContext();
      });
      resize.disconnect();intersection.disconnect();
      document.removeEventListener("visibilitychange",resume);
      canvas.removeEventListener("webglcontextlost",fail);
      cancelAnimationFrame(frame);
      if(pose)gsap.killTweensOf(pose);
      vehicle?.dispose();
      api.current=null;
    };
  },[compact,engineering,retry]);

  function preset(name=""){
    const c=api.current;
    if(!c)return;
    if(interior.current){interior.current=false;setInside(false)}
    const delta=(angles[name]??.8)-c.target.yaw;
    const yaw=c.target.yaw+Math.atan2(Math.sin(delta),Math.cos(delta));
    c.move({yaw,pitch:.095,light:1,sun:name==="Front"?.28:name==="Rear"?.54:1.24,zoom:!name||name==="Side"?1:1.28,door:0},1.06);
    setAngle(name);setOpened(false);
  }
  function switchCabin(){
    const c=api.current;
    interior.current=!interior.current;
    setInside(interior.current);
    if(enabled&&!interior.current)ref.current?.animate([{opacity:0,clipPath:"inset(40% 0)"},{opacity:1,clipPath:"inset(0)"}],
      {duration:520,easing:"cubic-bezier(.2,.8,.2,1)"});
    c?.move({light:1},0);
  }
  function zoom(step:number){
    const c=api.current;
    if(c)c.move({zoom:gsap.utils.clamp(.72,2.4,c.target.zoom+step)},.38);
  }
  const live=status==="ready";
  const poster=exteriorURL("coast",paint);
  return <div className={"showroom"+(inside?" inside":"")+(live?" live":"")+(compact?" compact":"")+(engineering?" technical":"")}>
    <div className="show-stage">
      <Plate source={poster} alt="Veloris GT in the studio" lazy={compact} sizes="(max-width:1199px) 100vw, 75vw"/>
      <canvas key={retry} ref={ref} width={800} height={400} tabIndex={live&&!inside&&!engineering?0:-1}
        role="group" aria-label={inside?"Interior of the Veloris GT":"3D Veloris GT. Drag or use arrow keys to orbit. Plus and minus zoom. Home resets the view."}
        onKeyDown={e=>{
          const c=api.current;
          if(!c)return;
          if(e.key==="Home")preset();
          else if(["+","=","-"].includes(e.key))zoom(e.key==="-"?-.2:.2);
          else if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
            c.move({yaw:c.target.yaw+(e.key==="ArrowLeft"?-.22:.22)},.32);setAngle("");
          }else if(e.key==="ArrowUp"||e.key==="ArrowDown"){
            c.move({pitch:gsap.utils.clamp(.02,1.24,c.target.pitch+(e.key==="ArrowUp"?.14:-.14))},.32);
          }else return;
          e.preventDefault();
        }}
        onPointerDown={e=>{
          if(inside||!api.current||!e.isPrimary||e.button!==0)return;
          const {yaw,pitch}=api.current.target;
          drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e=>{
          const d=drag.current;
          if(!d||d.id!==e.pointerId)return;
          const scale=5/e.currentTarget.clientWidth;
          setAngle("");
          api.current?.move({yaw:d.yaw-(e.clientX-d.x)*scale,
            pitch:gsap.utils.clamp(.02,1.24,d.pitch+(e.clientY-d.y)*scale*.6)},.16);
        }}
        onLostPointerCapture={()=>drag.current=null}/>
    </div>
    {inside&&<Plate source={"/cabin/cockpit-"+leather+trim} alt="Cockpit with selected materials"/>}
    <div className="show-info" role="status">
      {engineering&&live?null:live||inspect?<button aria-pressed={inside} onClick={switchCabin}>{inside?"Back to exterior":"View cockpit"}</button>:status==="pending"?"Preparing 3D view":"Paint preview only"}
      {status==="failed"||status==="still"?<button onClick={()=>{interior.current=false;setInside(false);setStatus("pending");setAngle("");setOpened(false);setRetry(v=>v+1)}}>{status==="failed"?"Retry 3D":"Load 3D"}</button>:null}
    </div>
    {!engineering&&live&&<>
      {!inside&&<div className="lens">
        <button aria-label="Zoom out" onClick={()=>zoom(-.2)}>−</button>
        <button aria-label="Zoom in" onClick={()=>zoom(.2)}>+</button>
      </div>}
      {!inside&&<span className="drag-tip">Drag to orbit</span>}
      <div className="views" role="group" aria-label="Camera and doors">
        {Object.keys(angles).map(name=><button key={name} onClick={()=>preset(name)} aria-pressed={angle===name}>{name}</button>)}
        {!inside&&<button aria-pressed={opened} onClick={()=>{
          api.current?.move({door:opened?0:1,zoom:opened?1:.91},.85);setOpened(!opened);
        }}>{opened?"Close":"Open"} doors</button>}
        <button onClick={()=>preset()} aria-label="Reset view" title="Reset view">↺</button>
      </div>
    </>}
  </div>
}