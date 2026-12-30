"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { colors, paints, Swatches } from "./Finishes";
import { Action, Logo } from "./Controls";
import { Showroom } from "./Showroom";
import {choose,initial,names,readSelection} from "./Selection";
import "./studio.css";

const groups = [
  ["Wheel finish","Polished","Graphite"],
  ["Interior leather","Oxblood","Carbon"],
  ["Metal finish","Titanium","Champagne"]
];
function studioFromURL() {
  const params = new URLSearchParams(location.search);
  const saved=readSelection();
  const choices = names.map((name,i) => {
    if(!params.has(name))return saved[i];
    const n=Number(params.get(name));
    if (!i && params.get(name)==="none") return -1;
    return Number.isInteger(n) && n>=0 && n<(i===0?4:2) ? n : 0;
  });
  return {choices, summary:params.has("summary") && choices[0]>=0};
}

function store(choices:number[],summary:boolean) {
  const params = new URLSearchParams();
  choices.forEach((v,i)=>params.set(names[i],v<0?"none":String(v)));
  choose(choices);
  if(summary) params.set("summary","1");
  window.history.replaceState(null,"","?"+params.toString());
}

export function Studio() {
  const [values,setValues] = useState(initial);
  const [summary,setSummary] = useState(false);
  const [paint] = values;
  const panel = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(()=>{
    const sync = () => {
      const current = studioFromURL();
      setValues(current.choices);
      choose(current.choices);
      setSummary(current.summary);
    };
    sync();
    window.addEventListener("popstate", sync);
    return ()=>window.removeEventListener("popstate",sync);
  },[]);

  function select(index:number,value:number) {
    const next=values.map((v,i)=>i===index?value:v);
    setValues(next); store(next,summary);
  }
  function review(enabled:boolean) {
    setSummary(enabled); store(values,enabled);
    heading.current?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:"instant"});
  }
  function reset() {
    setValues(initial); store(initial,false); panel.current?.close();
    heading.current?.focus({preventScroll:true});
  }

  return <main className="studio light">
    <header className="studio-head">
      <Logo/><p>Veloris GT    /    Personalisation</p><Action href="/">Exit</Action>
    </header>
    <div className="studio-layout">
      <Showroom choices={values} inspect/>
      <noscript><div className="options"><h1>Veloris GT</h1><p>Enable JavaScript for the configurator.</p><Action href="/viewing/">Private viewing</Action></div></noscript>
      <section className="options">
        <div className="options-title">
          <h1 tabIndex={-1} ref={heading}>{summary ? "Your GT" : "Make it yours."}</h1>
          {!summary && <button className="reset" onClick={()=>panel.current?.showModal()}>Reset</button>}
        </div>
        <div className="paint-row">
          {summary ? <><p>Exterior paint</p><strong>{paints[paint]}</strong><i style={{backgroundColor:colors[paint]}}/></> :
            <><p aria-live="polite">{paints[paint] ?? "No finish selected"}</p><Swatches paint={paint} select={n=>select(0,n)}/></>}
        </div>
        <div key={String(summary)} className="materials">
          {groups.map(([group,...labels],i)=>{
            const choice = values[i+1];
            return <div key={group} className="material">
              <div aria-hidden className={"sample "+labels[choice].toLowerCase()}/>
              <div>
                <p>{group}</p>
                {summary ? <strong>{labels[choice]}</strong> :
                  <div className="radios" role="radiogroup" aria-label={group}>
                    {labels.map((label,j)=><label key={label}>
                      <input type="radio" name={names[i+1]} checked={choice===j} onChange={()=>select(i+1,j)}/>
                      {label}
                    </label>)}
                  </div>}
              </div>
            </div>;
          })}
        </div>
        <div className="studio-actions">
          {summary ? <>
            <Action kind="button" className="red" href="/viewing/">Request a viewing</Action>
            <Action kind="plain" onClick={()=>review(false)}>Edit configuration</Action>
          </> : paint<0 ? <>
            <Action kind="button" onClick={()=>select(0,0)}>Select silver</Action>
            <p>Choose a paint colour to begin. Your other selections will stay in place.</p>
          </> : <>
            <Action kind="button" onClick={()=>review(true)}>View summary</Action>
            <p>Fictional concept · Your selections stay in this tab.</p>
          </>}
        </div>
      <Action href="/gallery/">Explore the gallery</Action>
      </section>
    </div>
    <dialog ref={panel} className="reset-panel" aria-labelledby="reset-heading">
      <div>
        <h2 id="reset-heading">Reset your GT?</h2>
        <p>This restores Boreal silver, polished wheels, oxblood leather and titanium trim.</p>
        <div>
          <Action kind="button" onClick={reset}>Reset choices</Action>
          <Action kind="plain" onClick={()=>panel.current?.close()}>Keep my choices</Action>
        </div>
      </div>
    </dialog>
  </main>;
}
