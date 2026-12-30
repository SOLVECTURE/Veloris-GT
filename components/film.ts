import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// One playhead for the opening, manual orbit and both scroll chapters.
// Draw only decoded frames. While seeking over a slow connection the previous
// frame (or the sharp poster) stays on screen.
export function startFilm(root:HTMLElement) {
  const canvas=root.querySelector<HTMLCanvasElement>(".turntable canvas")!;
  const context=canvas.getContext("2d");
  if(!context)return;
  const rig=root.querySelector<HTMLElement>(".rig")!;
  const poster=rig.querySelector("picture")!;
  const track=root.querySelector<HTMLElement>(".track")!;
  const scene=root.querySelector<HTMLElement>(".opening")!;
  const play={angle:0,scroll:0,pointer:0};
  const frames=new Map<number,HTMLImageElement>();
  const ready=new Set<number>();
  const last=90;
  const clamp=gsap.utils.clamp(0,last);
  let desired=-1,drawn=-1,active=true;
  const keyframes=[30,60,last];
  const restViews=[poster,...rig.querySelectorAll<HTMLElement>(".end-angle")];
  const plate=canvas.parentElement!;
  const clean=new AbortController();
  const options={signal:clean.signal};
  function show(){
    if(!active||document.hidden||desired===drawn)return;
    const frame=frames.get(desired);
    const still=keyframes.indexOf(desired);
    const sharp=still>=0&&!!restViews[still].querySelector("img")?.naturalWidth;
    if(!sharp){
      if(!frame||!ready.has(desired))return;
      context!.clearRect(0,0,1080,540);
      context!.drawImage(frame,0,0,1080,540);
    }
    drawn=desired;
    canvas.dataset.frame=String(drawn);
    plate.classList.add("started");
    canvas.style.opacity=sharp?"0":"1";
    restViews.forEach((v,i)=>{
      v.classList.toggle("active",sharp&&still===i);
      v.style.opacity=sharp&&still===i?"1":"0";
    });
  }
  restViews.forEach((v,i)=>v.querySelector("img")?.addEventListener("load",()=>{
    if(desired===keyframes[i]){drawn=-1;show()}
  },options));
  function load(n:number){
    if(n<0||n>last||frames.has(n))return;
    const frame=new Image();
    frame.decoding="async";
    frames.set(n,frame);
    frame.onload=()=>{
      if(!active||frames.get(n)!==frame)return;
      ready.add(n);
      if(desired===n)show();
    };
    frame.onerror=()=>{
      frames.delete(n);
      if(active&&drawn<0){poster.style.opacity="1";plate.classList.add("started")}
    };
    frame.src="/motion/"+n+".webp";
  }
  function render(){
    const t=Math.min(1,play.scroll*3.2);
    const position=30+play.scroll*60+(1-t)*(play.angle-30+play.pointer);
    const next=clamp(Math.round(position));
    if(desired===next)return;
    const direction=next>desired?1:-1;
    desired=next;
    load(next);show();
    for(let i=1;i<=5;i++){load(next+i*direction);load(next-i*direction)}
    for(const n of frames.keys())if(Math.abs(n-next)>10&&!keyframes.includes(n)){
      frames.delete(n);ready.delete(n);
    }
  }
  root.classList.add("running-film");
  const landscape=()=>matchMedia("(orientation:landscape) and (max-height:500px) and (min-width:560px)").matches;
  const mobile=()=>window.innerWidth<900&&!landscape();
  const alreadyScrolled=window.scrollY>scene.offsetHeight*.18;
  const reveal=gsap.timeline({onUpdate:render});
  reveal.from(".intro h1",{xPercent:-2,scale:.98,transformOrigin:"left",duration:1.4,ease:"power3.out"},0)
    .from(".intro p",{x:18,duration:1.1,ease:"power3.out"},.12)
    .from(".wall",{xPercent:4,duration:2.6,ease:"power2.out"},0)
    .fromTo(".beam-r",{opacity:0,scaleX:.35},{opacity:.9,scaleX:1,duration:.32},1.42)
    .to(".beam-r",{opacity:0,duration:.49},1.74)
    .to(play,{angle:30,duration:2.08,ease:"power1.inOut"},0);
  if(alreadyScrolled)reveal.progress(1);
  function finish(){if(reveal.progress()<1)reveal.progress(1)}
  const camera=gsap.timeline({defaults:{ease:"none"},onUpdate:render,
    scrollTrigger:{trigger:track,start:"top top",end:"bottom bottom",scrub:.16,
      invalidateOnRefresh:true,onUpdate:self=>{if(self.progress>.018)finish()}}});
  camera.to(play,{scroll:1,duration:2},0)
    .fromTo(rig,{xPercent:()=>landscape()?22:mobile()?0:7.6,yPercent:()=>mobile()?9:8},
      {xPercent:0,yPercent:0,duration:1,ease:"power2.inOut"},0)
    .fromTo(".dusk",{opacity:0},{opacity:1,duration:.53},.18)
    .to(".opening .deck, .camera-controls",{autoAlpha:0,duration:.15},.1)
    .from(".form-heading",{y:()=>-.46*scene.offsetHeight,duration:.46},.54)
    .from(".form-heading",{clipPath:"inset(0 100% 0 0)",duration:.35},.56)
    .fromTo(".datum",{scaleX:.2,opacity:0},{scaleX:1,opacity:1,duration:.19},.79)
    .to(".datum",{opacity:0,duration:.1},1.025)
    .to(".form-scene .deck",{autoAlpha:0,duration:.14},1.13)
    .from(".engineering-title",{y:()=>-.45*scene.offsetHeight,duration:.45},1.55)
    .from(".engineering-title",{clipPath:"inset(0 0 0 100%)",duration:.34},1.56)
    .fromTo(".anchors",{y:()=>-.19*scene.offsetHeight,opacity:0},{y:0,opacity:1,duration:.19},1.81)
    .from(".anchors button",{scale:.45,stagger:.035,duration:.1},1.81);
  // Show the silhouette until the moving sequence takes over.

  render();
  const point=gsap.quickTo(play,"pointer",{duration:.64,ease:"power3.out",onUpdate:render});
  const vertical=gsap.quickTo(".turntable","y",{duration:.85,ease:"power3.out"});
  scene.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse"||reveal.progress()<1)return;
    point((e.target as Element).closest(".camera-controls")?0:(e.clientX/innerWidth-.5)*7);
    vertical((e.clientY/innerHeight-.5)*-13);
  },options);
  scene.addEventListener("pointerleave",()=>{point(0);vertical(0)},options);
  scene.querySelectorAll<HTMLButtonElement>("[data-camera]").forEach(b=>{
    b.addEventListener("click",()=>{
      finish();
      point(0);
      const direction=Number(b.dataset.camera);
      const next=Math.round(play.angle/30)*30+direction*30;
      gsap.to(play,{angle:next>90?30:next<30?90:next,duration:.88,ease:"power2.inOut",overwrite:"auto",onUpdate:render});
    },options);
  });
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden){reveal.resume();show()}else reveal.pause();
  },options);
  ScrollTrigger.refresh();
  return ()=>{
    active=false;
    clean.abort();gsap.killTweensOf(play);frames.clear();ready.clear();
    root.classList.remove("running-film");
    plate.classList.remove("started");
    restViews.forEach(v=>{v.style.removeProperty("opacity");v.classList.remove("active")});
    canvas.style.removeProperty("opacity");
  };
}