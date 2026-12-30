// Run from the project root with a working copy of the source GLB.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const source = fs.readFileSync(process.argv[2]);
if (createHash('sha256').update(source).digest('hex') !== 'c272098089d78c5cd9fd9f24ff50ee8acf8d932c55f2d55fc10adb6c8998966b')
  throw new Error('Unrecognised input. Re-audit the model before processing.');
const end = 20 + source.readUInt32LE(12);
const old = JSON.parse(source.subarray(20,end));
const {nodes,meshes,materials,accessors,bufferViews,images,textures} = old;
const bin = source.subarray(end+8);
const result = {
  asset:{ version:'2.0', copyright:old.asset.copyright, extras:{ changes:'Veloris studio adaptation. Unbranded geometry, reduced attributes, custom finishes.' } },
  scene:0, scenes:[{nodes:[0]}], nodes:[], meshes:[], materials:[], accessors:[], bufferViews:[],
  textures:[], images:[], extensionsUsed:['KHR_texture_transform']
};
const chunks=[];
let length=0;
function push(data,target) {
  const view=result.bufferViews.push({buffer:0,byteOffset:length,byteLength:data.length,target})-1;
  const padding = (4-data.length%4)%4;
  chunks.push(data,Buffer.alloc(padding));
  length+=data.length+padding;
  return view;
}
function bytes(i) {
  const {byteOffset=0,byteLength}=bufferViews[i];
  return bin.subarray(byteOffset,byteOffset+byteLength);
}
const saved = new Map();
function attribute(i,normal=false) {
  if(saved.has(i))return saved.get(i);
  const a=accessors[i], v=bufferViews[a.bufferView];
  const offset=a.byteOffset||0;
  let data=bytes(a.bufferView).subarray(offset,offset+a.count*(v.byteStride||2));
  const out={...a,byteOffset:0};
  if(normal) {
    if(v.byteStride!==12||a.componentType!==5126)throw Error('Unexpected normals');
    const packed = Buffer.alloc(a.count*8);
    for(let n=0;n<a.count;n++)for(let j=0;j<3;j++)
      packed.writeInt16LE(Math.round(data.readFloatLE(n*12+4*j)*32767),8*n+j*2);
    data=packed;
    out.componentType=5122;
    out.normalized=true;
    delete out.min; delete out.max;
  }
  out.bufferView=push(data,v.target);
  if(normal)result.bufferViews[out.bufferView].byteStride=8;
  const id=result.accessors.push(out)-1;
  saved.set(i,id);
  return id;
}
// Only leather grain, dashboard instruments, brake perforations and tread.
// Neither sidewall map (including the branded normal) nor the plate is copied.
const keep=[4,6,9,12];
for(const i of keep) {
  const image=images[i];
  const source=result.images.push({mimeType:image.mimeType,bufferView:push(bytes(image.bufferView))})-1;
  result.textures.push({source});
}
const ids=new Map();
function material(i) {
  if(ids.has(i))return ids.get(i);
  const {name,normalTexture,emissiveTexture,pbrMetallicRoughness:pbr}=materials[i];
  const {baseColorFactor,metallicFactor,roughnessFactor}=pbr;
  const m={name:name||'Rubber',pbrMetallicRoughness:{baseColorFactor,metallicFactor,roughnessFactor}};
  for (const [k,t] of Object.entries({normalTexture,emissiveTexture}))if(t) {
    const index=keep.indexOf(textures[t.index].source);
    if(index>=0)m[k]={...t,index};
  }
  if(m.emissiveTexture)m.emissiveFactor=[1,.72,.44];
  if(i===1){m.alphaMode='BLEND';m.pbrMetallicRoughness.baseColorFactor=[.01,.012,.014,.68]}
  const id=result.materials.push(m)-1;
  ids.set(i,id);
  return id;
}
function node(i) {
  const {children,mesh,...n}=nodes[i];
  const id=result.nodes.push(n)-1;
  if(children)n.children=children.filter(j=>j!==23&&j!==32).map(node);
  if(mesh!==undefined) {
    const {primitives,name}=meshes[mesh];
    n.mesh=result.meshes.push({name,primitives:primitives.map(p=>{
      const {POSITION,NORMAL,TEXCOORD_0}=p.attributes;
      const attributes={POSITION:attribute(POSITION),NORMAL:attribute(NORMAL,true)};
      const mat=material(p.material),m=result.materials[mat];
      if(m.normalTexture||m.emissiveTexture)attributes.TEXCOORD_0=attribute(TEXCOORD_0);
      return {attributes,indices:attribute(p.indices),material:mat};
    })})-1;
  }
  return id;
}
node(0);
result.buffers=[{byteLength:length}];
const json=Buffer.from(JSON.stringify(result));
const padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b};
const data=Buffer.concat([Buffer.from('glTF'),u32(2),u32(28+padded.length+length),u32(padded.length),Buffer.from('JSON'),padded,u32(length),u32(0x004e4942),...chunks]);
fs.writeFileSync('public/models/veloris.glb',data);
console.log(data.length,'bytes',result.meshes.length,'meshes',result.materials.map(m=>m.name));