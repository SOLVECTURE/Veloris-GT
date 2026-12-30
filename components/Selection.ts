"use client";
import {useLayoutEffect,useSyncExternalStore} from "react";

export const names=["paint","wheel","leather","metal"];
export const initial=[0,0,0,0];
export const interiorLabels=[["Oxblood","Carbon"],["Titanium","Champagne"]];
const key="veloris.selection.v3";
let current=initial;
const listeners=new Set<()=>void>();
const subscribe=(notify:()=>void)=>{listeners.add(notify);return ()=>{listeners.delete(notify)}};

function normalize(next:number[]){
  return next.map((n,i)=>Number.isInteger(n)&&n>=0&&n<(i===0?4:2)?n:0);
}
export function choose(next:number[]){
  const values=normalize(next);
  if(values.length!==4)return;
  current=values;
  try{sessionStorage.setItem(key,JSON.stringify(values))}catch{}
  listeners.forEach(fn=>fn());
}
export function readSelection(){
  try{
    const saved=JSON.parse(sessionStorage.getItem(key)||"null");
    if(Array.isArray(saved)&&saved.length===4)return normalize(saved);
  }catch{}
  return current;
}
export function useSelection(){
  const values=useSyncExternalStore(subscribe,()=>current,()=>initial);
  useLayoutEffect(()=>{if(current===initial)choose(readSelection())},[]);
  const select=(index:number,value:number)=>choose(current.map((v,i)=>index===i?value:v));
  return {values,select};
}
export function exteriorURL(view:string,paint:number){
  const suffix=Math.max(paint,0);
  const name=view==="coast"?["coast","garnet","obsidian","pearl"][suffix]:view+(suffix?"-"+suffix:"");
  return "/stills/"+name;
}