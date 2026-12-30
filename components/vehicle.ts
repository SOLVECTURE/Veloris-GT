import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export type Pose = {
  yaw:number; pitch:number; zoom:number; door:number;
  light:number; lamps:number; sun:number;
  x:number; y:number; z:number; paint:number; mix:number; wheel:number; leather:number; trim:number;
};
export const initialPose:Pose = { yaw:.8, pitch:.095, zoom:1, door:0, light:1, lamps:1,
  sun:1.24, x:0,y:.59,z:.22,paint:0, mix:1, wheel:0, leather:0, trim:0 };

// Latitude-longitude studio, in linear radiance. Long windows above the car
// trace the beltline. The dark gap between them defines the shoulder.
function lightRig(renderer:T.WebGLRenderer) {
  const w=512, h=w/2, data=new Uint16Array(w*h*4);
  const strip=(x:number,centre:number,width:number,soft:number)=>
    Math.max(0,Math.min(1,(width-Math.abs(x-centre))/soft));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=2*Math.PI*(x/w-.5), b=Math.PI*(y/h-.5);
    const side=Math.abs(Math.sin(a)), end=Math.abs(Math.cos(a));
    const key=strip(b,.49,.22,.07)*strip(side,.32,.56,.14)*5.7;
    const edge=strip(b,.18,.034,.012)*(1+end*4);
    const roof=strip(b,1.15,.22,.08)*(1-side*.92)*4;
    const kick=strip(b,.38,.28,.05)*strip(a,1.77,.16,.025)*8;
    const fill=.048+Math.max(0,b)*.085+strip(b,-.19,.18,.16)*.16;
    const cold=key+roof+edge, warm=kick+strip(b,.82,.055,.02)*side*6;
    [fill+cold*.95+warm,fill+cold*.98+warm*.84,fill+cold+warm*.68,1].forEach((v,j)=>{
      data[(y*w+x)*4+j]=T.DataUtils.toHalfFloat(v);
    });
  }
  const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.needsUpdate=true;
  const gen=new T.PMREMGenerator(renderer);
  const target=gen.fromEquirectangular(map);
  map.dispose(); gen.dispose();
  return target;
}
function contact() {
  const surface=document.createElement("canvas");
  surface.width=512; surface.height=1024;
  const ctx=surface.getContext("2d")!;
  ctx.translate(256,512); ctx.scale(128,128);
  function patch(x:number,z:number,w:number,h:number,alpha:number){
    ctx.save(); ctx.translate(x,z); ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,"#000"); g.addColorStop(.52,"#000b"); g.addColorStop(1,"#0000");
    ctx.globalAlpha=alpha; ctx.fillStyle=g; ctx.fillRect(-1,-1,2,2); ctx.restore();
  }
  patch(0,0,1.84,3.34,.59); patch(0,0,1.4,2.95,1);
  for(const x of [-.97,.97])for(const z of [-1.31,1.48]){
    patch(x,z,.58,.9,.82); patch(x,z,.3,.44,1);
  }
  const plane=new T.Mesh(new T.PlaneGeometry(4,8),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(surface),transparent:true,depthWrite:false
  }));
  plane.rotation.x=-Math.PI/2; plane.renderOrder=-1;
  return plane;
}
const finishes:Record<string,[number,number,number]>={
  "Paint 1 Carmine":[0x767980,.75,.245], "Paint 2 Carmine":[0x454648,.82,.27],
  Rim2:[0xe0dfda,.89,.24], Rim1:[0x49474b,.68,.32], Brake:[0x861527,.44,.28],
  Disc:[0x565557,.83,.36], Mirror:[0xcccccc,1,.05], Hardware:[0xb5b3b0,.85,.25],
  "Interior 3 Carmine":[0x541724,.015,.51], "Interior 1":[0x232225,0,.64],
  "Interior 2":[0x332427,0,.63], Glass:[0x1e252d,.76,.145],
  Tireside:[0x161518,.05,.69], Tiretread:[0x141416,0,.73], Rubber:[0x0c0c0e,.08,.54],
  Mechanical:[0x202126,.4,.45], Headlight:[0xfdfdfc,.52,.2], Brakelight:[0x410003,.25,.23]
};
const paints=[0x767980,0x82142b,0x24252a,0xe4c49e].map(c=>new T.Color(c));
const shades=[0x292831,0xc99459].map(c=>new T.Color(c));

// Cache bytes, never share mutable scenes, materials or context-owned textures.
let bytes:Promise<ArrayBuffer>|undefined;
function loadBytes(){
  return bytes??=fetch("/models/veloris.glb").then(async response=>{
    if(!response.ok)throw Error("Vehicle data unavailable");
    return response.arrayBuffer();
  }).catch(error=>{bytes=undefined;throw error});
}

export async function makeVehicle(canvas:HTMLCanvasElement,signal:AbortSignal) {
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
  if(!gl)throw Error("WebGL 2 unavailable");
  const data=await loadBytes();
  signal.throwIfAborted();
  const model=await new GLTFLoader().parseAsync(data.slice(0),"").catch(error=>{bytes=undefined;throw error});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(24,2,.05,60);
  const materials=new Map<string,T.MeshStandardMaterial>();
  const car=model.scene;
  scene.add(car,contact());
  car.traverse(o=>{
    if(!(o instanceof T.Mesh))return;
    const m=o.material as T.MeshStandardMaterial;
    if(m.name==="Paint 1 Carmine"){
      if(!materials.has(m.name)){
        const coat=new T.MeshPhysicalMaterial({clearcoat:.89,clearcoatRoughness:.15});
        coat.name=m.name; materials.set(m.name,coat); m.dispose();
      }
      o.material=materials.get(m.name);
    }else materials.set(m.name,m);
  });
  const mat=(name:string)=>materials.get(name)!;
  for(const [name,m] of materials){
    const f=finishes[name];
    if(f){m.color.setHex(f[0]);m.metalness=f[1];m.roughness=f[2]}
    if(name==="Glass"){m.envMapIntensity=.36;m.opacity=.88;m.transparent=true;m.depthWrite=false;m.side=T.FrontSide}
  }
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const rig=lightRig(renderer);
  scene.environment=rig.texture;
  const softbox=new T.DirectionalLight(0xffeddb,.81);
  softbox.position.set(3,5,4);
  scene.add(softbox,new T.HemisphereLight(0xfff7f2,0x363139,.42));
  const doors=["BodyDoorLColor1","BodyDoorRColor1"].map(n=>car.getObjectByName(n)!);
  const aim=new T.Vector3(),eye=new T.Vector3();
  const body=mat("Paint 1 Carmine");
  const origin=body.color.clone();
  function samplePaint(){origin.copy(body.color)}
  function draw(p:Pose, close?:number[]){
    renderer.setViewport(0,0,canvas.width,canvas.height);
    const {yaw,pitch,door,lamps,light,paint,wheel,trim,leather}=p;
    body.color.copy(origin).lerp(paints[paint],p.mix);
    mat("Rim2").color.setHex(0xe0dfda).lerp(shades[0],wheel);
    mat("Rim1").color.setHex(0x515158).lerp(shades[0],wheel);
    mat("Interior 3 Carmine").color.setHex(0x541724).lerp(shades[0],leather);
    mat("Hardware").color.setHex(0xb5b3b0).lerp(shades[1],trim);
    mat("Paint 2 Carmine").color.setHex(0x454648).lerp(shades[1],trim);
    mat("Brakelight").envMapIntensity=.04;
    mat("Headlight").emissive.setRGB(3.2*lamps,3.65*lamps,4.2*lamps);
    mat("Brakelight").emissive.setRGB(1.65*lamps,.002,.006);
    doors[0].rotation.z=-door*.99; doors[1].rotation.z=door*.99;
    renderer.toneMappingExposure=.62*light;
    scene.environmentRotation.y=p.sun;
    softbox.position.x=3+Math.sin(p.sun)*4;
    camera.aspect=canvas.width/canvas.height;
    const distance=10.4/p.zoom;
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(1.48,3.05/camera.aspect)/10.4));
    aim.set(p.x,p.y,p.z);
    eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(aim);
    if(close){
      eye.fromArray(close); aim.fromArray(close,3); camera.fov=close[6];
    }
    camera.position.copy(eye); camera.lookAt(aim);
    camera.updateProjectionMatrix(); renderer.render(scene,camera);
  }
  function dispose() {
    const resources=new Set<T.BufferGeometry|T.Material|T.Texture>();
    scene.traverse(o=>{
      if(!(o instanceof T.Mesh))return;
      resources.add(o.geometry); resources.add(o.material);
      for(const value of Object.values(o.material))if(value instanceof T.Texture)resources.add(value);
    });
    resources.forEach(r=>{
      if(r instanceof T.Texture)r.image?.close?.();
      r.dispose();
    });
    rig.dispose(); renderer.dispose();
  }
  if(signal.aborted){dispose();signal.throwIfAborted()}
  return {draw,dispose,car,samplePaint,releaseContext:()=>renderer.forceContextLoss()};
}