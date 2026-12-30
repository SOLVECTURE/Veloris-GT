"use client";

import {useSelection} from "./Selection";
import { Showroom } from "./Showroom";
import { Action } from "./Controls";
import "./finishes.css";

export const paints = ["Boreal silver","Garnet lake","Obsidian","Pearl sand"];
export const colors = ["#abb0b5","#751f35","#15171b","#d8c8b2"];

export function Swatches({ paint, select }: {paint:number; select:(n:number)=>void}) {
  return <div className="swatches" role="radiogroup" aria-label="Exterior paint">
    {paints.map((label,i) => <label key={label} title={label}>
      <input type="radio" name="paint" checked={paint === i} onChange={()=>select(i)}
        aria-label={label} style={{backgroundColor: colors[i]}} />
    </label>)}
  </div>;
}

export function FinishSelector() {
  const {values,select}=useSelection();
  const paint=values[0];
  return <section className="personalise light" id="personalisation">
    <Showroom compact choices={values}/>
    <div className="personalise-text">
      <p className="kicker"><i/>04 &nbsp; / &nbsp; Personalisation</p>
      <h2>Make it <em>yours.</em></h2>
      <p aria-live="polite">{paints[paint]}</p>
      <Swatches paint={paint} select={n=>select(0,n)}/>
      <Action href={"/configure/?paint=" + paint} kind="button">Configure your GT</Action>
    </div>
  </section>;
}
