"use client";
import {useRef,useState} from "react";
import {Plate} from "./Plate";
import {useSelection,interiorLabels} from "./Selection";
import {Action} from "./Controls";

const details=[
 ["dashboard","Instruments","An amber display sits high in the driver’s sightline. The dark surround keeps the edges of the instrument panel out of the spotlight."],
 ["wheel","Steering wheel","A flat lower rim creates space for the knees. Look closely at the grain where the thumb meets the leather."],
 ["seats","Seat contours","A steep shoulder wraps around the central seat. Small hexagons in the leather follow the changing radius of the backrest."],
 ["metal","Metal controls","The stalks sit just behind the steering wheel. A soft radius at each end catches a narrow strip of light."]
];
export function CabinImage({view="cockpit"}:{view?:string}){
 const {values}=useSelection();
 return <Plate source={"/cabin/"+view+"-"+values[2]+values[3]}
  alt={(details.find(item=>item[0]===view)?.[1]||"Cockpit")+" · "+interiorLabels[0][values[2]]+" leather, "+interiorLabels[1][values[3]]+" trim"}/>;
}

export function Materials(){
 const {values,select}=useSelection();
 return <div className="cabin-materials">
   {interiorLabels.map((group,i)=><fieldset key={group[0]}><legend>{i?"Metal finish":"Leather"}</legend>
    {group.map((name,j)=><label key={name}><input type="radio" name={"interior-"+i}
      checked={values[i+2]===j} onChange={()=>select(i+2,j)}/><span>{name}</span></label>)}
   </fieldset>)}
   <span className="sr-only" aria-live="polite">{interiorLabels[0][values[2]]} leather and {interiorLabels[1][values[3]]} trim</span>
 </div>;
}

export function Cabin(){
 const dialog=useRef<HTMLDialogElement>(null);
 const [active,setActive]=useState(0);
 const [open,setOpen]=useState(false);
 const [view,title,copy]=details[active];
 return <div className="cabin-portrait">
   <CabinImage/>
   {details.map(([,name],i)=><button key={name} aria-haspopup="dialog" aria-label={name} className={"spot pin-"+i}
     onClick={()=>{setActive(i);setOpen(true);dialog.current?.showModal()}}><i>+</i></button>)}
   <dialog className="macro-dialog" aria-labelledby="macro-title" ref={dialog} onClose={()=>setOpen(false)}>
     {open&&<><div className="macro-image"><CabinImage view={view}/></div>
     <div className="macro-notes"><p className="label">Cockpit &nbsp; / &nbsp; 0{active+1}</p>
       <h2 id="macro-title">{title}</h2><p>{copy}</p>
       <Action onClick={()=>dialog.current?.close()}>Back to cabin</Action>
     </div></>}
     <button className="close-macro" aria-label="Close detail" onClick={()=>dialog.current?.close()}>×</button>
   </dialog>
 </div>;
}