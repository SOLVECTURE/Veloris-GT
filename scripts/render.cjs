// Offline optical plates. Only the local vehicle module and audited GLB are served.
const fs=require("node:fs"),path=require("node:path"),ts=require("typescript"),sharp=require("sharp");
const root=path.resolve(__dirname,"..");
const script=ts.transpileModule(fs.readFileSync(root+"/components/vehicle.ts","utf8"),
  {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext}}).outputText;
const cockpit={
  cockpit:[.015,.94,.13,0,.7,.96,50],
  wheel:[.32,.86,.37,0,.67,.91,30],
  dashboard:[-.15,.83,.44,.03,.77,1.02,23],
  seats:[0,.92,.59,.29,.64,-.32,54],
  metal:[.28,.78,.62,.18,.67,.96,19]
};
const exterior={
  coast:{},front:{yaw:0,pitch:.08,zoom:1.32,sun:.28},
  profile:{yaw:Math.PI/2,pitch:.065},drive:{yaw:2.33,pitch:.12,sun:.75},
  wheel:{close:[2.65,.58,2.4,.99,.47,1.48,30]},
  lamp:{close:[1.6,.93,3.34,.57,.65,2.18,19],sun:.55},
  tail:{yaw:Math.PI,pitch:.055,zoom:1.34,light:.36,sun:1.25}
};
async function run(){
 const browser=await require("playwright").chromium.launch({channel:process.env.BROWSER_CHANNEL||"msedge",args:["--enable-unsafe-swiftshader"]});
 try {
  const page=await browser.newPage();
  await page.route("**/*",route=>{
    const url=new URL(route.request().url()),u=url.pathname;
    if(url.hostname!=="render.test")return route.abort();
    if(u==="/")return route.fulfill({contentType:"text/html",body:'<script type=importmap>{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script><canvas id=c></canvas>'});
    if(u==="/vehicle.js")return route.fulfill({contentType:"application/javascript",body:script});
    return route.fulfill({path:root+(u.startsWith("/models/")?"/public":"/node_modules/three")+u});
  });
  await page.goto("https://render.test/");
  await page.evaluate(async()=>{
    const {makeVehicle,initialPose}=await import("/vehicle.js");
    window.vehicle=await makeVehicle(c,new AbortController().signal);
    window.init=initialPose;
  });
  async function render(dir,id,pose){
    const movie=dir==="motion",width=movie?1200:2400;
    const data=await page.evaluate(({pose,width})=>{
      c.width=width;c.height=width/2;
      vehicle.draw({...init,...pose},pose.close);
      return c.toDataURL();
    },{pose,width});
    const image=sharp(Buffer.from(data.split(",")[1],"base64"));
    for(const w of movie?[1200]:[800,2000]){
      const file=path.join(root,"public",dir,id+(w===800?"-800":"")+".webp");
      await image.clone().resize(w).webp({quality:movie?80:93,effort:3}).toFile(file);
    }
  }
  const task=process.argv[2]||"all";
  if(!["all","motion","cabin","exterior"].includes(task))throw Error("Choose all, motion, cabin or exterior");
  for(const dir of ["motion","stills","cabin"])fs.mkdirSync(path.join(root,"public",dir),{recursive:true});
  if(["all","cabin"].includes(task)){
    for(const [name,close] of Object.entries(cockpit)){
      for(const leather of [0,1])for(const trim of [0,1]){
        await render("cabin",name+"-"+leather+trim,{close,leather,trim,light:1.05,sun:.8});
      }
      console.log(name);
    }
  }
  if(["all","exterior"].includes(task)){
    for(const [name,pose] of Object.entries(exterior)){
      for(const paint of ["wheel","lamp","tail"].includes(name)?[0]:[0,1,2,3]){
        const id=name==="coast"?["coast","garnet","obsidian","pearl"][paint]:name+(paint?"-"+paint:"");
        await render("stills",id,{...pose,paint});
      }
      console.log(name);
    }
  }
  if(["all","motion"].includes(task)){
    for(let i=0;i<=90;i++){
      const index=Math.min(2,Math.floor(i/30)),a=i/30-index;
      const blend=(...q)=>q[index]+a*(q[index+1]-q[index]);
      const sweep=i<30?Math.sin(i*Math.PI/30):0;
      await render("motion",String(i),{
        yaw:blend(.8,.8,Math.PI/2,2.33)-sweep*.115,
        pitch:blend(.095,.095,.065,.12)+sweep*.052,
        sun:blend(1.24,1.24,1.24,.75)-sweep*.92,
        lamps:1-sweep*.93,paint:1
      });
    }
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});