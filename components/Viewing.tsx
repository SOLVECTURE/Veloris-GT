"use client";
import { useEffect, useRef, useState } from "react";
import { Action, Logo, Photo } from "./Controls";
import "./viewing.css";

const steps = [
  ["01    /    Your details","Private viewing","Use the sample details to try the viewing request. No personal data is collected."],
  ["02    /    Review","Check your details","Check the details below. This demo will not send an enquiry."],
  ["Demo complete","Request previewed","This was a prototype. No information was sent and no appointment was booked."],
];

export function Viewing() {
  const [step,setStep] = useState(0);
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [preference,setPreference] = useState("Studio visit");
  const [checked, setChecked] = useState(false);
  const [origin, setOrigin] = useState("/");
  const first = useRef<HTMLInputElement>(null);
  const second = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const nameError = name.trim() ? "" : "Enter a name.";
  const emailError = !email.trim() ? "Enter an email address." :
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "Enter a valid email address." : "";
  useEffect(()=>{
    try {
      const value = sessionStorage.getItem("viewingOrigin");
      if (value && /^\/(?:configure|contact|gt|atelier|engineering|gallery|angles)\/(?:\?.*)?$/.test(value)) setOrigin(value);
    } catch {}
  },[]);
  function advance(next:number) {
    setStep(next); setChecked(false);
    heading.current?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:"instant"});
  }
  function review(e:React.FormEvent) {
    e.preventDefault();
    setChecked(true);
    if (nameError || emailError) {
      (nameError ? first : second).current?.focus();
      return;
    }
    advance(1);
  }
  function sample() {
    setName("Alex Morgan");
    setEmail("alex@example.com");
    setChecked(false);
    first.current?.focus();
  }
  return <main className="viewing light">
    <div className="view-art">
      <Photo shot="garnet" priority/>
      <Logo/>
      <p>Veloris GT     /     By appointment</p>
    </div>
    <Action href={origin} kind="plain" className="close-view">Close</Action>
    <section className="view-copy">
      <p className="label">{steps[step][0]}</p>
      <h1 ref={heading} tabIndex={-1} aria-live="polite">{steps[step][1]}</h1>
      <p>{steps[step][2]}</p>
      {step===0 && <form noValidate onSubmit={review} autoComplete="off">
        <div className="form-fields">
          <div className="field">
            <label htmlFor="visitor">Full name</label>
            <input id="visitor" type="text" ref={first} value={name} onChange={e=>setName(e.target.value)}
              placeholder="Enter your name" required aria-invalid={checked && !!nameError} aria-describedby="name-error"/>
            <p id="name-error" role="alert">{checked && nameError}</p>
          </div>
          <div className="field">
            <label htmlFor="mail">Email address</label>
            <input id="mail" ref={second} value={email} onChange={e=>setEmail(e.target.value)} type="email"
              placeholder="Enter your email" required aria-invalid={checked && !!emailError} aria-describedby="mail-error"/>
            <p id="mail-error" role="alert">{checked && emailError}</p>
          </div>
          <div className="field">
            <label htmlFor="pref">Viewing preference</label>
            <select id="pref" value={preference} onChange={e=>setPreference(e.target.value)}>
              <option>Studio visit</option><option>Virtual viewing</option>
            </select>
          </div>
        </div>
        <Action kind="button" className="red" submit>Review details</Action>
        <Action kind="plain" onClick={sample}>Use sample details</Action>
      </form>}
      {step===1 && <div>
        <dl className="form-fields">
          <div className="field"><dt>Full name</dt><dd>{name}</dd></div>
          <div className="field"><dt>Email address</dt><dd>{email}</dd></div>
          <div className="field"><dt>Viewing preference</dt><dd>{preference}</dd></div>
        </dl>
        <Action kind="button" className="red" onClick={()=>advance(2)}>Confirm preview</Action>
        <Action kind="plain" onClick={()=>advance(0)}>Edit details</Action>
      </div>}
      {step===2 && <div className="confirmed">
        <Action kind="button" href="/">Return home</Action>
        <Action href="/contact/">Contact the studio</Action>
      </div>}
    </section>
  </main>;
}
