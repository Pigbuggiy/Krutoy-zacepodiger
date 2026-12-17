import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.getElementById(s),ui=$('ui'),PI=Math.PI,V=T.Vector3,clamp=T.MathUtils.clamp,mobile= navigator.maxTouchPoints>0
const renderer=new T.WebGLRenderer({antialias:!mobile}),screen=renderer.domElement,cam=new T.PerspectiveCamera(69,1,.035,450),scene=new T.Scene()
document.body.prepend(screen);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.type=T.PCFSoftShadowMap
let cfg={transport:.7,quality:mobile?1:3,scale:mobile?.72:1,range:145,fog:1,shadow:!mobile,exposure:1.15,sens:1,invert:false,volume:.48,music:.25,steps:.65,ambient:.4,joy:112,opacity:.85,fps:60,use:'KeyE',light:'KeyF',bag:'KeyI',map:'KeyM',...JSON.parse(localStorage.plast||'{}')}
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)*cfg.scale);renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=cfg.shadow;$('stick').style.width=$('stick').style.height=cfg.joy+'px';$('touch').style.opacity=cfg.opacity}
onresize=resize;resize()
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const mat=(color,metalness=0,roughness=.8)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const loader=new T.TextureLoader(),assets=[],props=new Map(),gltf=new GLTFLoader()
let sky,descent=null,showcase=null,ride=null,rail=null,scenario=null,loaded=0
const wallDetail=new Map();function material(name,meters,tint=0xffffff,amount=1,metal=0){
 const m=mat(tint,metal,.96)
 function load(channel){
 let choice=channel==='diff'&&['concrete_wall_007','factory_brick','concrete_panels','concrete_wall_004','concrete_floor_worn_02','blue_plaster_weathered','concrete_moss','asphalt_02','grass_ground','worn_plaster_wall','blue_plaster_wall','concrete_wall_008'].includes(name)
 let tex=loader.load('assets/textures/'+name+'_'+channel+(choice&&cfg.quality>=3?'_2k':'')+'.jpg',a=>{
 if(cfg.quality<=1){let c=canvas(512);c.drawImage(a.image,0,0,512,512);a.image=c.canvas}
 ready()
 },undefined,()=>{console.warn('Texture',name);ready()})
 let ready;assets.push(new Promise(ok=>ready=()=>{loaded++;let percent=$('percent');if(percent)percent.innerText=Math.round(100*loaded/assets.length)+' %';ok()}))
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=cfg.quality>1?8:2;tex.repeat.setScalar(2.6/meters)
 if(choice)wallDetail.set(name,tex);if(channel==='diff')tex.colorSpace=T.SRGBColorSpace
 return tex}
 m.map=load('diff');m.normalMap=load('nor_gl');m.normalScale.setScalar(amount)
 m.roughnessMap=m.aoMap=load('arm');m.aoMapIntensity=.9
 if(metal===1)m.metalnessMap=m.aoMap
 return m
}
const flaky=material('worn_plaster_wall',2.8),clinic=material('blue_plaster_wall',2.25),chipped=material('concrete_wall_008',2.71),plaster=material('concrete_wall_004',2),moss=material('concrete_moss',3),leafy=material('leafy_grass',2.5,0x8fbc73),concrete=material('concrete_wall_007',2.16),paint=material('blue_plaster_weathered',2,0xb0d2c1),steel=material('green_metal_rust',1.25,0xc6d7ec,.72,.33),rust=material('rusty_metal_02',1,0xc38c6f,.96,.24),wood=material('wood_table_001',1.5),road=material('asphalt_02',3),grass=material('grass_ground',2.51,0xc6e3a0),brick=material('factory_brick',1.5),floorMat=material('concrete_floor_worn_02',2),bark=material('bark_brown_01',1),sidewalk=material('concrete_pavement',1.8),parquet=material('old_wood_floor',3),facade=material('concrete_panels',3.1)
assets.push(new HDRLoader().loadAsync('assets/textures/sky.hdr').then(a=>{sky=a;sky.mapping=T.EquirectangularReflectionMapping}).catch(()=>{}))
function prop(n,X,Y,Z,h,angle=0,parent=root){
 let anchor=group(X,Y,Z,parent);anchor.rotation.y=angle
 if(!props.has(n))props.set(n,gltf.loadAsync('assets/models/'+n+'.glb').then(g=>{
 let a=g.scene,b=new T.Box3().setFromObject(a),v=b.getCenter(new V());a.position.sub(new V(v.x,b.min.y,v.z))
 a.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.userData.shared=true}})
 return [a,b.max.y-b.min.y]}))
 let sceneRoot=root
 props.get(n).then(([a,size])=>{if(root===sceneRoot){anchor.add(a.clone(true));anchor.scale.setScalar(h/size)}}).catch(e=>console.warn(n,e))
 return anchor
}
function soft(m,X,Y,Z,w,h,d,r=.03,g=root){return mesh(new RoundedBoxGeometry(w,h,d,2,r),m,X,Y,Z,g)}
function line3(mat,points,r,g=root){let curve=new T.CatmullRomCurve3(points.map(a=>new V(...a)));return mesh(new T.TubeGeometry(curve,points.length*3,r,8,false),mat,0,0,0,g)}
const stain=canvas(128),spread=stain.createRadialGradient(64,64,1,64,64,63);spread.addColorStop(0,'#070905df');spread.addColorStop(.55,'#08070470');spread.addColorStop(1,'#08070400');stain.fillStyle=spread;stain.fillRect(0,0,128,128)
const aoMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(stain.canvas),transparent:true,depthWrite:false,opacity:.8})
function ao(X,Y,Z,w,d,g=root){let a=mesh(new T.PlaneGeometry(w,d),aoMat,X,Y,Z,g);a.rotation.x=-PI/2;a.castShadow=false}
function upgradeRooms(){
 if(zone===0){
 prop('potted_plant_02',-5.37,0,-4.35,1.38)
 prop('vintage_electric_kettle',4.3,.946,-4.5,.28)
 prop('painted_wooden_chair_02',3.09,0,-1.68,1,1.42)
 prop('painted_wooden_chair_02',4.9,0,-1.74,1,-1.7)
 prop('wooden_bookshelf_worn',-5.39,0,3.41,2.04,PI/2)
 coll.push([-6,-5.02,2.45,4.44,0,2.2])
 prop('drawer_cabinet',4.73,0,4.51,.92,PI)
 prop('cassette_player',4.55,.92,4.51,.28,PI+.18)
 coll.push([3.9,5.78,4,5,0,1.3])
 prop('electric_stove',2.57,0,-4.42,.942)
 for(let s of [-1,1]){
 for(let j=0;j<15;j++){let x=s*3.9-1.38+j*.196;box(white,x,2.81,-4.71,.192,.04,.065)}
 cyl(chrome,s*3.9,2.77,-4.66,.022,3.35,root,'x')
 for(let j of [-1,1])for(let i=0;i<8;i++)cyl(curtain,s*3.9+j*(1.18+i*.057),1.63,-4.61+.042*Math.cos(i*2),.058,2.26,root,'y',.071)
 for(let h of [.4,1.5,2.2])box(wood,s*.346,h,4.716,.6,.5,.08)
 box(wood,s*.84,1.3,4.68,.092,2.65,.18)
 }
 for(let i=0;i<3;i++)soft(white,3.48+i*.67,2.25,-4.68,.65,.79,.51);for(let i=0;i<3;i++)box(chrome,3.33+i*.67,2.04,-4.41,.17,.026,.03)
 soft(white,-4.72,.765,-3.11,1.37,.16,.48,.08)
 box(wood,-4.7,.52,-3.52,1.96,1.04,.121)
 ao(-4.7,.003,-2.25,3.8,4.3);ao(4,.003,-1.71,3,2)
 }else if(zone===2){
 prop('metal_toolbox',-1.25,.831,-1.83,.27,.13);prop('vintage_radio_transceiver',1.5,.83,-1.91,.36)
 prop('old_military_crate',-4.7,0,-3.22,.51);prop('old_military_crate',-4.72,.51,-3.24,.44,.13)
 prop('old_military_compressor',4.5,0,1,.98,-.4)
 coll.push([3.3,5.65,.23,1.77,0,1.15],[-5.5,-4,-3.93,-2.55,0,.95])
 soft(black,.8,1.34,-1.91,.65,.39,.07).rotation.x=-.21;box(chrome,.8,1.13,-1.91,.068,.42,.04)
 sign('К 01   •   ОТКРЫТО',.8,1.34,-1.85,.54,.15,0,'#b5eccf','#1b3434')
 for(let i=0;i<6;i++)box(wood,-1.66+i*.66,.399,-1.583,.64,.764,.05)
 for(let j of [-1,1])for(let i=-2;i<=2;i++){if(!i&&j>0)continue;for(let h of [.09,.55,1.01,1.47])box(gold,i*2.1,h,j*4.22,1.85,.04,.031)}
 } 
}

const white=mat(0xe4decb),black=mat(0x181f20),glass=mat(0x304651,.5,.18),red=mat(0xa7321f),gold=mat(0xd48932),rubber=mat(0x363b32),green=mat(0x43573c),chrome=mat(0xa3a49a,.65,.29),glow=new T.MeshBasicMaterial({color:0xffdd99}),water=mat(0x34525a,.5,.12)
water.transparent=true;water.opacity=.68
let root,coll,acts,anim,world=[],target,flash,sun,ambient,dust,zone=0,city=0,x=0,z=0,y=0,yaw=PI,pitch=0,height=1.62,vy=0,t=0,last=0,walk=0,mode='menu',socket,self,peers={},saveData,db,p,state,focus,selected=0,chunk='',pending={},buttons={},stickX=0,stickZ=0,torch=false,travel=null
const group=(x=0,y=0,z=0,parent=root)=>{let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
function mesh(g,m,x,y,z,parent=root){let a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;parent.add(a);return a}
function box(m,x,y,z,w,h,d,parent=root,solid=false){
 let g=new T.BoxGeometry(w,h,d)
 if(m.map){let uv=g.attributes.uv;for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/2.6,uv.getY(i)*(i>=8&&i<16?d:h)/2.6)}
 if(solid)coll.push([x-w/2,x+w/2,z-d/2,z+d/2,y-h/2,y+h/2])
 return mesh(g,m,x,y,z,parent)
}
const wall=(m,...a)=>box(m,...a,root,true)
function cyl(m,x,y,z,r,h,parent=root,axis='y',r2=r){let a=mesh(new T.CylinderGeometry(r,r2,h,16),m,x,y,z,parent);if(m.map){let uv=a.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2*PI*r/2.6,uv.getY(i)*h/2.6)}if(axis==='x')a.rotation.z=PI/2;if(axis==='z')a.rotation.x=PI/2;return a}
function ball(m,x,y,z,w,h,d,parent=root){let a=mesh(new T.SphereGeometry(1,20,14),m,x,y,z,parent);a.scale.set(w,h,d);return a}
function ring(m,x,y,z,r,b,parent=root){return mesh(new T.TorusGeometry(r,b,8,32),m,x,y,z,parent)}
function sign(str,x,y,z,w,h,rot=0,color='#d5cdb2',bg='#243333',parent=root){
 let c=canvas(512,128);c.fillStyle=bg;c.fillRect(0,0,512,128);c.strokeStyle=color;c.lineWidth=4;c.strokeRect(7,7,498,114);c.fillStyle=color;c.textAlign='center';c.font='bold 73px Arial';c.fillText(str,256,90,472)
 let map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace
 let a=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z,parent);a.rotation.y=rot;a.castShadow=false;return a
}
function batch(g){
 let sets=new Map()
 for(let a of [...g.children])if(a.isMesh&&!a.isInstancedMesh&&!a.material.isMeshBasicMaterial&&!a.material.transparent){
 let m=a.material;if(!sets.has(m))sets.set(m,[]);a.updateMatrix();let geo=a.geometry.applyMatrix4(a.matrix);if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));sets.get(m).push(geo);g.remove(a)}
 for(let [m,list] of sets){mesh(mergeGeometries(list),m,0,0,0,g);list.forEach(a=>a.dispose())}
}
function dispose(g){g.traverse(a=>{if(a.userData.shared)return;if(a.isInstancedMesh)a.dispose();a.geometry?.dispose();if(a.material!==aoMat&&a.material?.isMeshBasicMaterial&&a.material.map){a.material.map.dispose();a.material.dispose()}a.shadow?.dispose()});g.removeFromParent()}
function act(X,Z,name,fn,r=2.35,Y=1){acts.push({X,Z,name,fn,r,Y})}
function lamp(X,Y,Z,intensity=8,color=0xffc17a){
 box(steel,X,Y+.06,Z,.86,.1,.26);box(glow,X,Y-.02,Z,.72,.07,.18)
 if(intensity){let l=new T.PointLight(color,intensity,10);l.position.set(X,Y-.19,Z);root.add(l);return l}}
function wheel(X,Y,Z,r,parent=root){
 ring(red,X,Y,Z,r,.024,parent)
 for(let i=0;i<3;i++)box(red,X,Y,Z,r*2,.025,.03,parent).rotation.z=i*PI/3
 cyl(chrome,X,Y,Z,.065,.16,parent,'z')
}
function hatch(X,Z,key){
 let g=group(X-1.05,0,Z)
 for(let s of [-1,1]){box(steel,X+s*1.14,1.31,Z,.2,2.62,.36);for(let i=0;i<3;i++)cyl(rust,X+s*1.04,.35+i*.9,Z+.21,.077,.27)}
 box(steel,X,2.54,Z,2.4,.2,.35)
 for(let [m,w,h,d,f] of [[black,2.1,2.46,.19,0],[steel,2.02,2.39,.17,.08],[paint,1.78,2.15,.09,.18]])box(m,1.05,1.23,f,w,h,d,g)
 for(let s of [-1,1])for(let j=0;j<10;j++)cyl(chrome,1.05+.94*s,.16+j*.234,.183,.032,.034,g,'z')
 for(let i of [.44,1.93])box(steel,1.05,i,.24,1.77,.07,.1,g)
 for(let s of [-1,1]){box(rust,1.05+.63*s,1.18,.26,.055,1.84,.065,g);box(steel,1.05+.35*s,1.15,.28,.7,.055,.045,g)}
 wheel(1.05,1.16,.39,.34,g);sign('ГО   /   25',1.05,1.72,.24,.62,.17,0,'#271e17','#cb9244',g);batch(g)
 if(key){let block=[X-1.05,X+1.05,Z-.2,Z+.2,0,2.5];coll.push(block);anim.push(dt=>{g.rotation.y=Math.max(state.open[key]?-1.55:0,g.rotation.y-dt*1.8);block[5]=g.rotation.y< -1.23?-1:2.5});act(X,Z,()=>state.open[key]?'':'Открыть гермодверь',()=>event('open',key))}
}
function vent(X,Z){
 wall(steel,X,.92,Z,1.65,1.84,.7)
 cyl(black,X,1.16,Z+.37,.63,.09,root,'z');ring(rust,X,1.16,Z+.43,.62,.055)
 for(let i=0;i<8;i++){let a=i*PI/4;ball(steel,X+.32*Math.cos(a),1.16+.32*Math.sin(a),Z+.454,.27,.103,.045).rotation.z=a+.35}
 for(let i=1;i<=5;i++)ring(chrome,X,1.16,Z+.52,i*.115,.009)
 cyl(steel,X,1.16,Z+.53,.14,.1,root,'z');cyl(rust,X,2.42,Z,.31,1.16)
}
const names=['ГП-5','ГП-7','ГП-7В','Кремний-2','Кремний-2Б','Фильтр','Акт № 14','Чертёж','Фонарь','Батарейки','Плакат ГО','Аптечка','Ключ','Дозиметр'],icons=['◉◉','◍◍','◎◎','◉◍','◎◉','▤','▧','▥','◈','▮▮','▣','✚','⚒','◫'],condition=['Идеальное','Хорошее','Среднее','Плохое','Гнилое']
function model(i,X,Y,Z,parent=root){
 // Each handmade piece is built in centimetres, then shared across all shelves.
 const cache=model.collection??=new Map()
 if(!cache.has(i)){
  const obj=new T.Group(),sides=[-1,1],rr=rng(291+i*433)
  const m=(c,mt=0,r=.58)=>mat(c,mt,r)
  const ink=m(0x111715,.11,.5),edge=m(0x272b2a,.33,.47),rim=m(0x939789,.76,.32),ivory=m(0xe0d6b8,.13,.65),brass=m(0x9e7c43,.65,.36),olive=m(0x4c5637,.34,.56)
  const boxo=(o,c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,o)
  const cap=(o,c,x,y,z,r,h,r2=r,n=32)=>{let q=mesh(new T.CylinderGeometry(r,r2,h,n),c,x,y,z,o);q.rotation.x=PI/2;return q}
  const band=(o,c,x,y,z,r,h,r2=r,n=32)=>mesh(new T.CylinderGeometry(r,r2,h,n),c,x,y,z,o)
  const loop=(o,c,x,y,z,r,b)=>ring(c,x,y,z,r,b,o)
  const fillet=(o,c,x,y,z,w,h,d,r)=>mesh(new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,o)
  const pipe=(o,c,path,r)=>line3(c,path,r,o)
  function texture(w,h,draw,c=0xffffff){
   const ctx=canvas(w,h);draw(ctx,w,h)
   const tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const a=m(c,.06,.51);a.map=tex;a.emissiveMap=tex;a.emissive.setScalar(.127);return a
  }
  function stamp(o,text,x,y,z,w,h,fg='#cdceb5',bg='#242b26'){
   let c=texture(256,64,(q,W,H)=>{
    q.fillStyle=bg;q.fillRect(0,0,W,H)
    q.strokeStyle=fg;q.lineWidth=2;q.strokeRect(4,4,W-8,H-8)
    q.fillStyle=fg;q.font='bold 40px monospace';q.textAlign='center';q.fillText(text,128,45,230)
   })
   return mesh(new T.PlaneGeometry(w,h),c,x,y,z,o)
  }
  function grain(c){
   const q=canvas(256)
   const n=q.createImageData(256,256)
   for(let j=0;j<n.data.length;j+=4){n.data[j]=n.data[j+1]=n.data[j+2]=rr()*50+185;n.data[j+3]=255}
   q.putImageData(n,0,0)
   const map=new T.CanvasTexture(q.canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,2)
   c.bumpMap=c.map=map;c.bumpScale=.026
   return c
  }
  function cartridge(o,r,h,color){
   band(o,color,0,h*.493,0,r*.987,h*.814)
   for(let a of [-1,1]){
    band(o,color,0,h*(.5+.441*a),0,r*(a>0?.8:.986),h*.075,r*(a>0?.986:.8))
    band(o,rim,0,h*(.5+.41*a),0,r,.149)
    band(o,color,0,h*(.5+.331*a),0,r,.274)
    band(o,ink,0,h*(.5+.287*a),0,r*.989,.105)
   }
   band(o,edge,0,.151,0,r*.722,.3)
   band(o,color,0,h-.14,0,r*.394,.701)
   band(o,rim,0,h+.649,0,r*.34,1.211)
   band(o,ink,0,h+1.267,0,r*.271,.05)
   for(let h1 of [.289,.629,.962])band(o,edge,0,h+h1,0,r*.352,.087)
   for(let k=-3;k<=3;k++)boxo(o,olive,0,.076,k*r*.146,r*(1.24-.044*k*k),.13,r*.065)
   stamp(o,i===5?'ФП • 74':'ГП • '+(61+i*4),0,h*.532,r*.993,r*.977,r*.31,'#d5c29f','#39402a')
  }
  if(i<5){
   const latex=grain(m([0x92968b,0x353835,0x575e4e,0x847c67,0x2b302d][i],.013,.642))
   if(i===1){
 let c=canvas(768),noise=rng(451)
 c.fillStyle='#aaa89e';c.fillRect(0,0,768,768)
 for(let k=0;k<800;k++){
 let u=noise()*768,v=noise()*768,r=noise()*33+3
 let g=c.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,k%3?'#47494349':'#fff3d957');g.addColorStop(1,'#d7d7c600')
 c.fillStyle=g;c.fillRect(u-r,v-r,r*2,r*2)}
 for(let k=0;k<30000;k++){c.fillStyle=k%2?'#fcf2de61':'#0c201440';c.fillRect(noise()*768,noise()*768,noise()*2,noise()*2)}
 for(let k=0;k<365;k++){let u=noise()*768,v=noise()*768;c.beginPath();c.moveTo(u,v);c.lineTo(u+(noise()-.5)*52,v+noise()**5*37);c.lineWidth=.6+noise();c.strokeStyle='#f5efe44e';c.stroke()}
 let distressed=new T.CanvasTexture(c.canvas);distressed.wrapS=distressed.wrapT=T.RepeatWrapping
 latex.map=latex.bumpMap=distressed;latex.bumpScale=.035;latex.color.setHex(0x4e5353);latex.roughness=.76
 }
 const alloy=i===0||i===3?rim:edge
   const face=group(0,i===0?8.6:.218,i===0?-3:-1.8,obj)
   const rows=i===0?
    [[0,.2,3,3],[.3,4.2,6.4,-2],[1,6.7,8,-4.2],[3,7.4,9.4,-6.1],[6.2,8.14,10.7,-8.2],[9,8.48,10.09,-9.24],[12,8.62,9.64,-9.71],[15,8.9,9.27,-9.51],[17.6,8.29,8.84,-8.98],[20,6.56,7.45,-7.94],[21.6,4.64,5.1,-5.5],[22.5,2.7,2.77,-3.75],[23,.04,.09,.07]]:
    [[0,.12,3,2.95],[.3,3.55,7.44,-.68],[1.68,5.84,9.08,-2.02],[3.81,6.44,10.8,-2.84],[7.71,8.16,11.82,-3.86],[11.77,8.55,10.79,-4.18],[15.96,9.45,9.44,-4.64],[18.76,9.46,9.27,-4.52],[21.53,8.62,8.86,-3.53],[23.43,7.82,7.75,-2.23],[24.73,5.98,6.24,-.98],[25.38,3.11,4.52,1.26],[25.76,.04,3.48,3.41]]
   const shape=new T.PlaneGeometry(1,1,56,rows.length-1)
   const ps=shape.attributes.position
   for(let j=0;j<rows.length;j++){
    const [y0,w,f,b]=rows[j]
    for(let k=0;k<=56;k++){
     let a=k*PI/28,co=Math.cos(a),si=Math.sin(a),ww=co>0?.79:1
     let u=w*Math.sign(si)*Math.abs(si)**ww,z0=(f+b)*.5+(f-b)*.5*Math.sign(co)*Math.abs(co)**ww
     const nose=Math.exp(-.142*u*u-((y0-(i===0?9:11))**2)*.029)
     z0+=co>0?nose*1.671:0
     ps.setXYZ(j*57+k,u,y0,z0)
    }
   }
   // The plane's top row becomes the lower edge of the facepiece.
   const idx=shape.index.array
   for(let k=0;k<idx.length;k+=3)[idx[k+1],idx[k+2]]=[idx[k+2],idx[k+1]]
   shape.computeVertexNormals();mesh(shape,latex,0,0,0,face)
   const glassMat=texture(256,256,(q,w,h)=>{
    let g=q.createLinearGradient(104,0,150,256)
    for(let [t,col] of [[0,'#6f8685'],[.27,'#243d40'],[.56,'#112124'],[.72,'#091313'],[1,'#344643']])g.addColorStop(t,col)
    q.fillStyle=g;q.fillRect(0,0,w,h)
    q.translate(115,26);q.rotate(.3);q.fillStyle='#e7fcfb99'
    q.fillRect(-55,12,62,13);q.fillRect(14,12,45,13);q.fillStyle='#a8dfec59';q.fillRect(-55,29,63,19);q.fillRect(14,29,45,19)
    q.fillStyle='#becdc527';for(let j=0;j<163;j++)q.fillRect(rr()*256-90,rr()*256,1,rr()*3)
   })
   if(i===1){
 let q=glassMat.map.image.getContext('2d')
 q.resetTransform();let gradient=q.createLinearGradient(0,0,250,120);gradient.addColorStop(0,'#233942');gradient.addColorStop(.49,'#748988');gradient.addColorStop(.81,'#a7b1ac');gradient.addColorStop(1,'#667775')
 q.fillStyle=gradient;q.fillRect(0,0,256,256)
 for(let b=0;b<6;b++){q.fillStyle=b%2?'#151a2161':'#edeef467';q.fillRect(b*38,0,b%2?6:16,256)}
 q.fillStyle='#131717';q.beginPath();q.arc(141,88,8,0,2*PI);q.fill()
 for(let k=0;k<2500;k++){q.fillStyle=k%3?'#ffffff3f':'#00000069';q.fillRect(rr()*256,rr()*256,1+rr()*2,1+rr()*2)}
 }
 glassMat.roughness=.166;glassMat.metalness=.14
   const E=i===0?12.36:16.48
   for(const s of sides){
    const eye=group(s*4.423,E,i===0?8.261:8.612,face)
    eye.rotation.y=s*(i===0?.379:.439);eye.rotation.x=-.063
    if(i===1){eye.scale.set(1.09,.877,1);eye.rotateZ(-s*.123)}if(i===3||i===4){eye.scale.x=1.04;eye.scale.y=.826;eye.rotateZ(s*.103)}
    cap(eye,latex,0,0,-.498,4.56,2.691,4.816)
    loop(eye,latex,0,0,.402,4.164,.468)
    cap(eye,ink,0,0,1.084,4.085,1.022)
    cap(eye,alloy,0,0,1.438,4.17,.828)
    loop(eye,rim,0,0,1.803,4.031,.143)
    loop(eye,ink,0,0,1.859,3.704,.277)
    mesh(new T.CircleGeometry(3.62,48),glassMat,0,0,1.958,eye)
    loop(eye,alloy,0,0,2.072,3.583,.092)
    for(let j=0;j<5;j++){
     let a=j*2*PI/5
     cap(eye,ink,Math.sin(a)*3.993,Math.cos(a)*3.993,1.952,.087,.073,.087,6)
    }
    pipe(face,latex,[[s*8.23,E+1.23,4.697],[s*8.356,E-2.983,5.48],[s*7.079,E-5.835,8.075],[s*4.363,E-8.768,9.811]],.364)
    if(i>0){
     for(let j of [-1,1]){
      const y=13.218+j*5.156
      const pth=[[s*8.366,y+1.154,4.074],[s*9.642,y+.419,.35],[s*9.777,y-1.5,-5.156],[s*6.3,y+.15,-9.983],[0,y+1.496,-11.17]]
      const path=new T.CatmullRomCurve3(pth.map(a=>new V(...a)))
      const geo=new T.PlaneGeometry(1,1,18,1)
      for(let n=0;n<=18;n++){
       let v=path.getPoint(n/18)
       geo.attributes.position.setXYZ(n,v.x,v.y+.897,v.z)
       geo.attributes.position.setXYZ(n+19,v.x,v.y-.897,v.z)
      }
      geo.computeVertexNormals();mesh(geo,edge,0,0,0,face)
      for(let k of sides)pipe(face,ink,pth.map(([u,v,w])=>[u,v+k*.878,w]),.089)
      const clasp=group(s*9.664,y+.014,-1.039,face);clasp.rotation.x=-.345
      for(let k of sides){
       boxo(clasp,rim,0,1.04*k,0,.248,.194,2.1)
       boxo(clasp,rim,0,0,k*.98,.246,2.1,.18)
      }
      boxo(clasp,edge,s*.18,0,0,.144,2.02,.317)
      for(let n=0;n<5;n++)boxo(clasp,ink,s*.105,0,-1.444-n*.393,.241,1.668,.102)
     }
    }
   }
   if(i>0){
    fillet(face,edge,0,15.664,-11.029,5.566,13.36,1.052,.523)
    for(let s of sides){
     pipe(face,edge,[[s*2.017,22.27,5.528],[s*2.177,26.269,1.969],[s*2.107,26.15,-4.561],[s*1.591,21.226,-10.561]],.873)
     fillet(face,alloy,s*2.217,24.485,4.044,2.032,1.973,.716,.254)
    }
    if(i===4||i===2){
     let path=new T.CatmullRomCurve3([[-4.419,5.107,10.466],[-6.85,4.133,13.029],[-10.926,6.49,9.178],[-10.426,9.02,2.223],[-10.623,6.914,-3.22]].map(p=>new V(...p)))
     mesh(new T.TubeGeometry(path,40,.684,10,false),ink,0,0,0,face)
     for(let k=0;k<24;k++){
      const p=path.getPointAt(k/24),a=loop(face,edge,p.x,p.y,p.z,.705,.107)
      a.quaternion.setFromUnitVectors(new V(0,0,1),path.getTangentAt(k/24))
     }
     fillet(face,rim,-10.526,6.935,-3.208,1.541,1.749,1.826,.38)
    }
   }else{
    pipe(face,latex,[[0,9.45,-9.55],[0,18.11,-8.9],[0,22.84,-1.712],[0,22.411,3.152],[0,18.199,8.727]],.157)
   }
   for(let s of sides){
    const cheek=group(s*4.38,E-6.934,i===0?8.95:9.236,face)
    cheek.rotation.y=s*.573;cheek.rotation.x=.126
    for(let k=0;k<3;k++){
     const rib=fillet(cheek,latex,0,k*.627,0,2.334,.239,.651,.119)
     rib.rotation.z=s*.632
    }
   }
   const port=group(0,i===0?4.44:i===1?10.123:7.986,i===0?11.479:12.453,face)
   port.rotation.x=.149
   const R=i===0?2.69:3.748
   cap(port,latex,0,0,-.96,R+.551,3.297,R+.963)
   cap(port,ink,0,0,.651,R+.275,1.115)
   cap(port,alloy,0,0,1.116,R,.86)
   loop(port,rim,0,0,1.471,R-.113,.16)
   cap(port,ink,0,0,1.552,R*.899,.105)
   if(i===1){
 const grid=texture(512,512,(q,w,h)=>{
 q.fillStyle='#343b39';q.fillRect(0,0,w,h)
 for(let k=0;k<10;k++){
 let N=k*6+1
 for(let j=0;j<N;j++){
 let an=j*PI*2/N,px=256+k*25*Math.sin(an),py=256+k*25*Math.cos(an)
 q.fillStyle='#748080';q.beginPath();q.arc(px,py+2,8.62,0,PI*2);q.fill()
 q.fillStyle='#0d1011';q.beginPath();q.arc(px,py,7.52,0,PI*2);q.fill()
 }}
 })
 mesh(new T.CircleGeometry(R*.89,52),grid,0,0,1.713,port)
 loop(port,ink,0,0,1.768,3.335,.114)
 let socket=group(0,4.097,11.492,face)
 socket.rotation.x=.404
 cap(socket,latex,0,0,.55,3.59,3.8,3.991);cap(socket,olive,0,0,2.212,3.073,1.026)
 cap(socket,ink,0,0,2.749,2.33,.101)
 for(let j=0;j<6;j++)loop(socket,brass,0,0,2.862+j*.039,2.02+j*.057,.076)
 loop(socket,m(0x738446,.17,.57),0,0,3.096,2.836,.47)
 cap(socket,edge,0,2.67,2.18,.739,.472)
 for(let j of [-1,1]){
 let flank=group(j*7.961,8.986,6.43,face);flank.rotation.y=j*1.027
 cap(flank,latex,0,0,0,3.562,1.935,4.123);cap(flank,edge,0,0,1.033,2.682,.178)
 loop(flank,latex,0,0,1.329,2.526,.341);cap(flank,ink,0,0,1.139,2.086,.174)
 pipe(face,latex,[[j*5.5,18.179,7.844],[j*8.958,17,6.502],[j*9.321,10.427,5.728],[j*8.277,4.021,6.832],[j*3.27,.947,6.777]],.238)
 }
 }else for(let n=-4;n<=4;n++){
    let hh=n*R*.174
    boxo(port,edge,0,hh,1.717,Math.sqrt((R*.91)**2-hh*hh)*2,R*.096,.214)
   }
   if(i!==1)for(let s of sides)boxo(port,edge,s*R*.328,0,1.831,R*.107,R*1.69,.178)
   if(i===0){
    cartridge(group(0,0,6.739,obj),4.967,8.953,olive)
    band(obj,ink,0,10.698,6.739,2.223,3.338)
    band(obj,rim,0,10.191,6.739,2.28,.431)
   }else if(i!==1){
    const filter=group(11.976,1.085,4.242,obj);filter.rotation.z=.291
    cartridge(filter,4.61,8.578,i===4?brass:olive)
    band(filter,ink,0,10.092,0,1.827,2.624)
    const coupling=group(7.623,9.27,5.594,face)
    coupling.rotation.z=.946
    band(coupling,edge,0,0,0,2.143,3.597)
    band(coupling,alloy,0,.195,0,2.304,.541)
    cap(face,alloy,-6.277,7.496,7.229,1.835,.872)
    cap(face,ink,-6.277,7.496,7.865,1.484,.528)
    fillet(face,edge,0,22.516,8.419,4.504,1.38,.551,.183).rotation.x=-.482;stamp(face,names[i],0,22.716,8.699,4.184,1.152).rotation.x=-.482
   }
  }else if(i===5)cartridge(obj,6.143,13.368,grain(olive))

  else if([6,7,10].includes(i)){
   const paper=texture(512,724,(q,W,H)=>{
    const blue=i===7
    q.fillStyle=blue?'#224461':'#d0bd98';q.fillRect(0,0,W,H)
    for(let j=0;j<12000;j++){q.fillStyle=rr()>.48?'#4428181d':'#f6efd524';q.fillRect(rr()*W,rr()*H,1+rr()*2,rr()*3)}
    for(let j=0;j<4;j++){q.fillStyle='#513b3a27';q.fillRect(254+j*2,0,1,H);q.fillRect(0,365+j*2,W,1)}
    const color=blue?'#d5e8eb':'#2e3430'
    q.fillStyle=q.strokeStyle=color;q.lineWidth=3;q.strokeRect(21,21,470,682)
    q.textAlign='center';q.font='bold 33px Arial'
    q.fillText(i===6?'АКТ   № 14':blue?'КРЕМНИЙ • 2Б':'ГРАЖДАНСКАЯ ОБОРОНА',256,91,427)
    q.font='16px monospace';q.fillText('П Л А С Т      /      Ц Е Х    0 2      /      1 9 8 7',256,53,416)
    if(i===6){
     q.font='bold 19px Arial';q.fillText('ПРИЁМКА ИМУЩЕСТВА',256,154)
     q.textAlign='left';q.font='17px monospace'
     ;['Личные комплекты переданы на склад.','Опись № 14. Копия хранится в ФВУ.','Оборудование проверено комиссией.'].forEach((str,k)=>q.fillText(str,59,197+k*26,400))
     for(let k=0;k<7;k++){q.strokeRect(56,292+k*32,401,32);q.strokeRect(376,292+k*32,81,32)}
     for(let k=0;k<6;k++){q.fillText(names[k],73,315+k*32);q.fillText('0'+(k+3),406,315+k*32)}
     q.fillText('Подпись ___________',58,613)
     q.strokeStyle='#344c68';q.fillStyle=q.strokeStyle
     for(let R of [56,48]){q.beginPath();q.arc(376,602,R,0,2*PI);q.stroke()}
     q.font='bold 16px Arial';q.fillText('АРХИВ',347,609)
    }else{
     if(blue){
      q.lineWidth=1
      for(let k=0;k<17;k++){q.strokeRect(52+k*24,118,24,452);q.strokeRect(52,118+k*26,408,26)}
      q.fillStyle='#224461'
     }else{
      q.fillStyle='#922f21';q.fillRect(38,126,436,442);q.fillStyle='#1f3434'
     }
     function oval(u,v,w,h){q.beginPath();q.ellipse(u,v,w,h,0,0,PI*2);q.fill();q.stroke()}
     q.lineWidth=5;q.strokeStyle='#e4dab9'
     oval(256,319,129,163)
     for(let s of sides)for(let R of [56,46])oval(256+s*63,301,R,R)
     oval(256,408,47,47);q.fillRect(195,453,122,76);q.strokeRect(195,453,122,76)
     for(let k=-2;k<=2;k++)q.strokeRect(231,406+k*11,50,1)
     q.font='bold 25px Arial';q.fillStyle=color
     q.fillText(blue?'УЗЕЛ   /   02   ·   ВИД СПЕРЕДИ':'ПРОВЕРЬ КОМПЛЕКТ',256,628)
     q.font='17px monospace';q.fillText(blue?'ЛИСТ   01    /    АРХИВ КБ':'БЕРЕГИ ИМУЩЕСТВО',256,664)
    }
   })
   for(let j=0;j<(i===6?4:1);j++)boxo(obj,ivory,0,.056+j*.105,0,21,.104,29.7).rotation.y=j*.011
   mesh(new T.PlaneGeometry(21,29.7),paper,0,i===6?.427:.115,0,obj).rotation.x=-PI/2
   if(i===6)pipe(obj,rim,[[-9.16,.53,-15.36],[-9.16,.54,-11.315],[-8.535,.54,-10.993],[-8.253,.54,-13.911]],.084)
  }else if(i===8){
   band(obj,edge,0,8,0,2.05,16)
   for(let j=0;j<12;j++)band(obj,ink,0,1.004+j*.764,0,2.19,.532)
   band(obj,edge,0,16.543,0,3.17,3.51,2.042)
   band(obj,brass,0,18.472,0,3.213,.386)
   band(obj,ink,0,19.364,0,3.351,1.457)
   band(obj,rim,0,20.183,0,3.13,.25)
   band(obj,ivory,0,20.338,0,2.734,.106)
   band(obj,gold,0,20.424,0,.887,.105)
   fillet(obj,edge,0,12.724,2.015,2.133,3.158,.679,.31)
   fillet(obj,red,0,13.196,2.389,1.216,1.114,.353,.122)
   pipe(obj,ink,[[0,1.54,2.076],[2.723,.369,4.576],[7.043,.228,3.215],[7.721,.21,-1.84],[2.111,.657,.074]],.182)
  }else if(i===9){
   for(let j=-1;j<=1;j++){
    const u=j*3.802
    band(obj,ink,u,5.053,0,1.73,9.957)
    band(obj,brass,u,8.922,0,1.76,1.74)
    band(obj,rim,u,10.138,0,.697,.687)
    for(let h of [.198,9.911])band(obj,rim,u,h,0,1.762,.292)
    stamp(obj,'1,5 В',u,5.268,1.741,2.267,.977)
    boxo(obj,ivory,u,7.428,1.743,.723,.181,.038);boxo(obj,ivory,u,7.428,1.743,.181,.723,.038)
   }
  }else if(i===11){
   const orange=m(0xbf4727,.07,.436)
   fillet(obj,orange,0,3.216,0,21,6.431,14,1.319)
   fillet(obj,ink,0,3.978,0,21.046,.246,14.074,.121)
   boxo(obj,ivory,0,6.45,0,6.32,.108,2.279)
   boxo(obj,ivory,0,6.451,0,2.278,.125,6.32)
   for(let s of sides){
    fillet(obj,rim,6.116*s,3.629,7.093,2.706,2.883,.502,.203)
    boxo(obj,edge,6.116*s,3.752,7.434,1.92,1.282,.214)
    for(let k=0;k<9;k++)boxo(obj,orange,s*7.675,6.437,k-4,2.243,.144,.2)
   }
   stamp(obj,'АИ • 02',0,2.227,7.045,6.214,1.515)
  }else if(i===12){
   const tool=group(0,1.123,0,obj)
   tool.rotation.y=.677
   fillet(tool,rim,0,0,1.545,3.27,1.483,20.33,.74)
   fillet(tool,edge,0,.689,2.3,1.832,.326,14.892,.157)
   fillet(tool,rim,0,0,-8.808,7.153,2.201,5.094,1.003)
   fillet(tool,rim,-2.118,0,-12.396,2.944,2.201,5.671,.553).rotation.y=-.207
   fillet(tool,rim,2.15,0,-12.027,2.376,2.201,5.441,.423).rotation.y=.266
   for(let j=0;j<10;j++)cyl(j%2?ink:edge,-1.281+j*.275,.955,-8.631,.516,.225,tool,'x')
   stamp(tool,'П • 25',0,.87,1.936,4.936,1.087).rotation.set(-PI/2,0,PI/2)
   loop(tool,rim,0,0,12.041,1.574,.547).rotation.x=PI/2
  }else{
   fillet(obj,olive,0,4,0,13.386,8,19.739,.912)
   fillet(obj,edge,0,8.036,0,12.39,.615,18.647,.276)
   const face=group(0,8.376,0,obj);face.rotation.x=-PI/2
   const meter=texture(256,144,q=>{
    q.fillStyle='#cdc6a7';q.fillRect(0,0,256,144)
    for(let j=-8;j<=8;j++){
     q.save();q.translate(128,141);q.rotate(j*.094);q.fillStyle=j>5?'#922e16':'#232a27';q.fillRect(-1,-126,2,j%2?13:25);q.restore()
    }
    q.fillStyle='#31372a';q.font='bold 20px monospace';q.fillText('мР/ч',104,98)
    q.strokeStyle='#9b301f';q.lineWidth=4;q.beginPath();q.moveTo(128,138);q.lineTo(72,41);q.stroke()
   })
   mesh(new T.PlaneGeometry(9.763,6.671),meter,0,4.811,.071,face)
   for(let s of sides){
    cap(face,rim,s*3.046,-3.07,.321,1.819,.64)
    cap(face,ink,s*3.046,-3.07,.996,1.475,1.237)
    boxo(face,ivory,s*3.046,-2.432,1.66,.162,1.128,.092).rotation.z=s*.344
    for(let k of sides)cap(face,rim,s*5.436,8.263*k,.114,.231,.211,.231,6)
   }
   stamp(face,'ДП • 07',0,-7.016,.085,5.663,1.448)
   pipe(obj,ink,[[6.51,3.222,-4],[9.51,2.719,-5],[11.641,.794,4.84],[8.41,1.012,8.206],[6.332,2.436,5.17]],.468)
  }
  obj.updateMatrixWorld(true)
  const parts=[]
  obj.traverse(a=>{if(a.isMesh)parts.push(a)})
  for(let a of parts)if(a.parent!==obj)obj.attach(a)
  for(let a of [...obj.children])if(!a.isMesh)obj.remove(a)
  batch(obj)
  for(let a of obj.children)a.userData.shared=true
  const bounds=new T.Box3().setFromObject(obj),mid=bounds.getCenter(new V())
  for(let a of obj.children)a.position.sub(new V(mid.x,bounds.min.y,mid.z))
  obj.scale.setScalar(.01)
  cache.set(i,obj)
 }
 const a=cache.get(i).clone()
 a.position.set(X,Y,Z)
 if(parent.isScene){
  const flat=[6,7,10,11,12,13].includes(i)
  if(flat){a.rotation.x=.997;a.position.y+=.104}
  else if(i<5){a.rotation.y=i===1?-.516:.236;if(i===1){a.rotation.z=-.125;a.position.y+=.014;a.scale.multiplyScalar(1.25)}}
  else{a.scale.setScalar(i===9?.023:.015);a.position.y+=.03}
 }
 parent.add(a)
 return a
}

const types=['Сохран','Полубаян','Баян','Гнилое','Затопленное','Охраняемое']
function table(X,Z,w=1.6,d=.76){wall(wood,X,.79,Z,w,.08,d);for(let s of [-1,1])for(let k of [-1,1])box(steel,X+s*(w/2-.07),.38,Z+k*(d/2-.07),.065,.76,.065)}
function shelf(X,Z){coll.push([X-.95,X+.95,Z-.255,Z+.255,0,2]);for(let s of [-1,1])wall(steel,X+s*.93,1,Z,.05,2,.51);for(let i=0;i<5;i++)box(wood,X,.09+i*.46,Z,1.9,.04,.49)}
function person(X,Z,staff=false){
 const body=group(X,0,Z),torso=group(0,0,0,body),legs=[],arms=[],knees=[]
 const material=person.cloth??=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83})
 const vendor=staff||X===0&&Z===-2.75
 const seed=(Math.floor(Math.abs(X*733+Z*3456))+123)>>>0, random=rng(seed)
 const [cloth,yoke,lining,pants,pack,mark]=staff==='watch'?[0x384853,0x1f2d35,0xbfaf7a,0x1e262c,0x262928,0xf5c167]:staff?[0xf56915,0x303d46,0xd1e2bf,0x242d36,0x504638,0xefebbf]:[
 [0x555e45,0x363f34,0x8a8d71,0x44443f,0x827962,0xc48238],
 [0x475461,0x262d37,0x8f9ca1,0x4d4d48,0x504638,0xacc1ca],
 [0x8a543d,0x563c32,0xa28865,0x34363d,0x343d3e,0xd9b476],
 [0x716751,0x4c433a,0xb4a78a,0x343737,0x2c3b43,0xd9904b],
 [0x454d52,0x21292c,0x898882,0x434b50,0x6d714a,0xd4c6a3],
 [0x375457,0x223c41,0x688b89,0x2e3437,0x7d6445,0xf1b44c]
 ][vendor?5:seed%5]
 const zip=0x232829,strap=0x393a37,boot=0x382f2b,steel=0x838689,black=0x151a20,skin=[0xd9a47f,0xb97c59,0xd8a47f,0xb18b73][seed%4]
 const parts=new Map(),dirs=[-1,1],pos=new T.Vector3(),rgb=new T.Color()
 let joint=torso,origin=[0,0,0]
 function set(g,x,y,z){joint=g;origin=[x,y,z]}
 function piece(g,color,shade){
   if(!parts.has(joint))parts.set(joint,{p:[],i:[],c:[]})
   let {p,i,c}=parts.get(joint),o=p.length/3,a=g.attributes.position
   rgb.set(color)
   for(let j=0;j<a.count;j++){
     pos.fromBufferAttribute(a,j)
     p.push(pos.x-origin[0],pos.y-origin[1],pos.z-origin[2])
     let f=shade?shade(j):1
     c.push(f*rgb.r,f*rgb.g,f*rgb.b)
   }
   for(let j of g.index?g.index.array:Array.from({length:a.count},(_,i)=>i))i.push(o+j)
   g.dispose()
 }
 // Tailored cross sections, in metres, with soft creases and baked occlusion at seams.
 function loft(color,rows,N=14,wrinkle=0,round=1){
   let p=[],idx=[],shade=[],off=random()*5
   for(let j=0;j<rows.length;j++){
     let [y,x,z,w,d,dark=1,tilt=0]=rows[j]
     for(let i=0;i<N;i++){
       let a=2*Math.PI*i/N,cs=Math.cos(a),sn=Math.sin(a),u=Math.sign(cs)*Math.abs(cs)**round,v=Math.sign(sn)*Math.abs(sn)**round
       let f=1+wrinkle*(.58*Math.cos(5*a+off+j*.29)+.38*Math.sin(9*a-j*.2+off))
       p.push(x+u*w*f,y+tilt*sn+wrinkle*.055*Math.sin(3*a+j*.83),z+v*d*f)
       shade.push(dark*f*(.97+.03*Math.cos(4*a+off)))
       let q=i+j*N,r=(i+1)%N+j*N
       if(j)idx.push(q-N,q,r-N,r-N,q,r)
     }
   }
   let k=N*(rows.length-1)
   for(let j=1;j<N-1;j++)idx.push(0,j,j+1,k,k+j+1,k+j)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx)
   piece(g,color,j=>shade[j])
 }
 function patch(c,x,y,z,w,h,d,r=.008,ry=0,rz=0){
   let g=new RoundedBoxGeometry(w,h,d,1,r)
   if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);piece(g,c)
 }
 function cord(c,r,...points){let a=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
   piece(new T.TubeGeometry(a,Math.max(points.length*2,4),r,6,false),c)}
 function oval(c,x,y,z,w,h,d){piece(new T.SphereGeometry(1,10,7).scale(w,h,d).translate(x,y,z),c)}
 // Parka, raglan shoulder panel, hem and padded waist
 loft(cloth,[
 [.862,0,-.003,.19,.127,.46,-.011],[.882,0,-.006,.213,.151,.68,-.006],
 [.932,0,0,.215,.157,1,.008],[.994,-.003,0,.207,.148,.87,-.012],
 [1.022,0,.001,.195,.141,.56,.013],[1.041,0,.004,.204,.148,.85,-.014],
 [1.086,0,0,.183,.136,.77,.01],[1.164,.003,-.006,.183,.134,.9,-.009],
 [1.242,.004,-.007,.197,.135,.93],[1.321,0,0,.213,.137,.96],
 [1.393,0,.003,.222,.128,1],[1.445,0,.001,.215,.104,.98],
 [1.481,0,.011,.165,.087,.94],[1.526,0,.016,.095,.083,.77]
 ],24,.035,.88)
 loft(yoke,[[1.34,0,.002,.219,.144,.74,-.018],[1.362,.001,.003,.224,.147,.97,-.018],
 [1.412,0,.007,.227,.133,1],[1.46,0,.006,.217,.116,1],[1.49,0,.01,.177,.098,.87],[1.535,0,.014,.087,.083,.81]],24,.017,.88)
 loft(yoke,[[.853,0,-.001,.196,.146,.52],[.87,0,0,.221,.158,.84],[.903,0,0,.22,.16,.9]],20,.025,.85)
 loft(pants,[[.801,0,-.018,.098,.074,.53],[.862,0,-.009,.166,.112,.69],[.931,0,-.008,.151,.112,.62]],16,.021)
 if(staff){for(let h of [1.05,1.16])loft(0xe2eac3,[[h,0,0,.206,.151,.87],[h+.042,0,0,.207,.15,.89]],24,.001,.85)}
 const seam=[[0,.868,.161],[0,.962,.161],[-.002,1.027,.154],[.002,1.092,.141],[0,1.223,.136],[0,1.331,.153],[0,1.414,.149],[0,1.496,.113]]
 cord(zip,.009,...seam);cord(steel,.0021,...seam.map(([x,y,z])=>[x-.001,y,z+.008]))
 patch(steel,0,1.421,.156,.014,.049,.009,.002,0,.16)
 for(let s of dirs){
   cord(yoke,.014,[s*.145,.952,.115],[s*.125,1.026,.122],[s*.097,1.125,.124])
   cord(zip,.005,[s*.145,.951,.126],[s*.125,1.027,.136],[s*.097,1.12,.133])
   patch(steel,s*.097,1.102,.138,.008,.029,.007,.003,0,s*.19)
   patch(yoke,.082*s,1.251,.122,.103,.113,.032,.013,.284*s)
   patch(lining,s*.083,1.303,.139,.109,.023,.012,.004,.32*s)
   patch(zip,s*.084,1.292,.145,.011,.011,.007,.004)
   if(vendor||s<0){
     patch(black,.083*s,1.389,.143,.082,.032,.006,.003,.265*s)
     for(let i=0;i<4;i++)patch(i?0xd7d7c6:mark,s*(.058+i*.016),1.389,.154-i*.004,.008,.02,.002,.001,.28*s,.276)
   }
 }
 if(!vendor){
   // Waxed canvas rucksack, roll top, front flap, compression straps and buckles.
   loft(pack,[[.972,0,-.202,.121,.072,.57],[1,0,-.221,.176,.108,.84],[1.09,0,-.221,.177,.109,.95],[1.31,0,-.215,.164,.104,1],[1.411,0,-.204,.158,.09,.95],[1.469,0,-.179,.12,.066,.93]],20,.042,.53)
   patch(yoke,0,1.165,-.333,.264,.218,.053,.026)
   patch(pack,0,1.181,-.342,.248,.198,.054,.026)
   patch(black,0,1.219,-.371,.211,.009,.006,.002)
   patch(mark,0,1.149,-.371,.039,.032,.005,.003)
   patch(pack,0,1.379,-.263,.35,.153,.167,.052)
   cord(strap,.012,[-.068,1.411,-.197],[0,1.509,-.196],[.068,1.411,-.195])
   for(let s of dirs){
     patch(strap,s*.106,1.325,-.352,.033,.214,.012,.004)
     patch(zip,s*.106,1.303,-.368,.049,.038,.017,.005)
     patch(steel,s*.106,1.312,-.376,.036,.008,.003,.002)
     patch(strap,s*.168,1.163,-.244,.041,.223,.115,.016)
     for(let y of [1.08,1.218])patch(black,s*.19,y,-.241,.006,.026,.117,.004)
     cord(strap,.026,[s*.116,1.418,-.127],[s*.148,1.496,-.054],[s*.151,1.479,.085],[s*.146,1.366,.116],[s*.131,1.19,.101],[s*.191,1.083,-.006],[s*.156,1.038,-.153])
     patch(zip,.143*s,1.332,.144,.048,.057,.018,.006,.339*s)
     patch(steel,.143*s,1.339,.155,.041,.009,.004,.002,.33*s)
   }
 }
 // Hood gusset, scarf folds, face and brim
 loft(yoke,[[1.436,0,-.054,.132,.123,.8,-.021],[1.473,0,-.058,.161,.126,1,-.034],[1.507,0,-.047,.157,.138,.87,-.016],[1.544,0,-.034,.14,.131,.95,-.026],[1.579,0,-.028,.119,.113,.76,-.015],[1.6,0,-.025,.084,.094,.49]],20,.044)
 loft(skin,[[1.521,0,.021,.048,.066,.45],[1.566,0,.037,.069,.082,.54],[1.627,0,.034,.082,.095,.87],[1.657,0,.033,.084,.097,.89],[1.678,0,.032,.083,.094,.94],[1.707,0,.033,.086,.099,.94],[1.736,0,.031,.083,.089,.72],[1.77,0,.022,.061,.07,.69]],22,0,.804)
 for(let s of dirs){
   oval(skin,.086*s,1.649,.029,.014,.029,.017)
   oval(0x94634d,.034*s,1.669,.122,.021,.009,.004)
   oval(0xbba596,.034*s,1.668,.125,.0155,.0047,.0026)
   oval(0x2d2721,.034*s,1.669,.127,.0055,.0046,.0019)
   oval(0xebe6d4,.033*s,1.671,.129,.0012,.0011,.0006)
   cord(0x54372c,.0019,[.018*s,1.668,.126],[.033*s,1.673,.128],[.049*s,1.67,.124])
   cord(0x422e23,.0035,[s*.014,1.681,.129],[s*.034,1.687,.128],[s*.056,1.686,.115])
   cord(black,.0028,[s*.066,1.633,.105],[s*.087,1.667,.048],[s*.085,1.672,.023])
 }
 loft(0x342b27,[[1.556,0,-.016,.057,.041,.74],[1.592,0,-.021,.074,.047,.92],[1.662,0,-.016,.084,.056,1],[1.712,0,.003,.089,.073,.92]],20,.02)
 loft(skin,[[1.624,0,.125,.016,.017,.79],[1.641,0,.128,.012,.019,.97],[1.675,0,.12,.009,.012,.8]],10)
 loft(strap,[[1.47,0,.031,.107,.092,.49,-.018],[1.488,0,.03,.116,.094,.82,-.027],[1.526,0,.03,.106,.11,.94,-.022],[1.55,0,.037,.111,.102,.7,-.021],[1.559,0,.041,.102,.105,.98,-.026],[1.581,0,.046,.092,.1,.76,.011],[1.607,0,.047,.089,.107,1,.023],[1.62,0,.043,.088,.105,1,.031]],20,.033,.9)
 cord(black,.003,[-.082,1.617,.066],[-.052,1.642,.128],[0,1.653,.15],[.052,1.642,.128],[.082,1.617,.066])
 cord(0x50504b,.004,[0,1.65,.149],[0,1.621,.154],[0,1.584,.148],[0,1.537,.143])
 let hat=staff==='watch'?0x24313c:staff?0xff8913:vendor?yoke:seed%3?yoke:0x282e34
 loft(hat,[[1.687,0,.02,.092,.111,.64,.019],[1.708,0,.023,.096,.111,.97,.014],[1.751,0,.023,.093,.105,1,.005],[1.778,0,.017,.075,.085,1],[1.796,0,.016,.045,.058,1],[1.802,0,.015,.019,.023,.96]],20,.013)
 if(vendor||seed%3){
   loft(hat,[[1.679,0,.021,.093,.111,.77,.023],[1.698,0,.023,.097,.114,.83,.018],[1.711,0,.024,.097,.113,.92,.014]],20,.008)
   let brim=new T.BoxGeometry(.173,.008,.104,12,1,8),p=brim.attributes.position
   for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);p.setXYZ(i,x,1.717+p.getY(i)-x*x*2.68-z*.071,.148+z-x*x*3.66)}
   piece(brim,hat);oval(black,0,1.804,.015,.009,.005,.009)
   for(let s of dirs)cord(lining,.0014,[s*.042,1.709,.121],[s*.044,1.761,.106],[s*.027,1.789,.074],[0,1.802,.021])
   patch(mark,0,1.744,.127,.042,.02,.011,.002)
 }else{
   loft(hat,[[1.674,0,.026,.095,.112,.63,.027],[1.689,0,.026,.101,.116,1,.023],[1.729,0,.024,.101,.117,.88,.02],[1.733,0,.024,.093,.112,.7,.02]],20,.022)
   patch(mark,.042,1.721,.133,.025,.019,.007,.002,.36)
 }

 for(let s of dirs){
   let hip=group(.099*s,.91,0,body),knee=group(.024*s,-.41,.035,hip),arm=group(.206*s,1.419,.007,torso)
   legs.push(hip);knees.push(knee);arms.push(arm)
   set(arm,.206*s,1.419,.007)
   function side(color,rows,n=14,t=.05){loft(color,rows.map(([y,x,...r])=>[y,x*s,...r]),n,t)}
   side(cloth,[[.857,.272,.09,.042,.043,.6],[.888,.271,.083,.049,.049,.95],[.904,.271,.071,.06,.063,.97],[.938,.27,.059,.062,.059,.91,.011],[.951,.271,.05,.056,.058,.66,-.014],[.982,.269,.041,.069,.065,.91,.007],[1.049,.271,.009,.071,.073,.93],[1.099,.267,-.022,.066,.069,.85,.016],[1.126,.266,-.02,.072,.079,.77,-.018],[1.148,.269,-.031,.066,.068,.62,.005],[1.168,.261,-.031,.078,.078,.99,-.012],[1.216,.253,-.027,.074,.072,.93],[1.31,.241,-.009,.079,.08,1],[1.393,.223,.002,.082,.085,1],[1.442,.213,.011,.064,.075,.91],[1.47,.196,.003,.04,.045,.87]])
   side(yoke,[[1.347,.232,.002,.083,.092,.74],[1.385,.229,.004,.089,.097,.95],[1.427,.217,.009,.083,.092,1],[1.46,.205,.004,.064,.076,.98],[1.478,.192,.005,.046,.052,.93]],14,.018)
   side(yoke,[[.828,.269,.101,.042,.04,.61],[.86,.27,.091,.048,.048,.89],[.885,.27,.083,.051,.055,.88]],14,.02)
   patch(yoke,.235*s,1.287,.063,.081,.091,.033,.011,.08*s)
   patch(mark,.235*s,1.309,.08,.066,.009,.006,.002,.08*s)
   side(0x393636,[[.74,.266,.124,.024,.028,.79],[.77,.273,.119,.03,.042,.92],[.811,.27,.114,.03,.044,1],[.839,.267,.096,.031,.034,.84]],12,.011)
   for(let j=0;j<4;j++){
     let z=.093+.02*j,y=.698+.006*Math.abs(2-j)
     cord(0x292727,.0105,[.268*s,.761,z],[.261*s,y+.014,z+.011],[.246*s,y,z+.012])
   }
   cord(0x302d2c,.014,[.25*s,.802,.126],[.246*s,.777,.151],[.251*s,.747,.167])
   set(hip,.099*s,.91,0)
   side(pants,[[.468,.124,.035,.067,.066,.6],[.501,.123,.035,.075,.076,.94],[.546,.118,.032,.077,.077,.92,.018],[.567,.118,.03,.074,.071,.79,-.016],[.616,.116,.01,.082,.089,.87],[.689,.109,.004,.088,.101,1],[.755,.109,-.001,.096,.107,.91],[.806,.107,-.006,.098,.109,.87],[.874,.096,-.023,.097,.116,.7],[.946,.09,-.012,.092,.111,.41]],16,.054)
   patch(pants,s*.194,.686,.013,.055,.174,.143,.019)
   patch(0x333538,s*.221,.742,.013,.021,.043,.147,.007)
   patch(steel,s*.233,.733,.013,.009,.012,.011,.003)
   set(knee,.123*s,.5,.035)
   side(pants,[[.106,.145,-.012,.062,.066,.62],[.143,.144,-.016,.078,.073,.92,-.01],[.169,.145,-.016,.065,.063,.61,.016],[.189,.143,-.012,.077,.077,.89,-.011],[.23,.144,-.016,.067,.069,.88,.01],[.315,.137,-.012,.073,.081,.9],[.398,.13,.009,.08,.078,1],[.454,.125,.029,.072,.071,.76,.014],[.492,.123,.033,.076,.079,.9],[.526,.122,.036,.072,.071,1]],16,.053)
   side(0x34383a,[[.407,.128,.067,.047,.026,.61],[.443,.126,.077,.065,.035,.89],[.499,.123,.088,.068,.035,.93],[.545,.12,.075,.051,.039,.88]],12,.015)
   side(black,[[.001,.151,.051,.067,.141,.53],[.026,.154,.051,.074,.146,.99],[.043,.153,.051,.073,.143,.76]],16,.013)
   side(boot,[[.039,.153,.049,.071,.142,.79],[.065,.151,.044,.071,.145,.93],[.084,.147,.031,.065,.131,.96],[.112,.145,-.003,.061,.094,.97],[.132,.145,-.014,.056,.073,.92],[.183,.144,-.016,.059,.069,.84]],16,.02)
   for(let l=0;l<4;l++)cord(0x8a7460,.003,[s*.116,.126-l*.01,.043+l*.019],[s*.148,.143-l*.012,.05+l*.019],[s*.179,.126-l*.01,.043+l*.019])
 }
 for(let [parent,{p,i,c}] of parts){
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(i);g.computeVertexNormals()
   mesh(g,material,0,0,0,parent)
 }
 parts.clear()
 body.userData.walk=(phase,amount=1)=>{
   const a=Math.max(0,Math.min(1,amount)),step=Math.sin(phase)*a
   torso.rotation.y=.107*step;torso.rotation.x=.05*a
   let lift=.23
   for(let i=0;i<2;i++){
     let s=i*2-1,f=Math.max(0,Math.cos(phase)*s)
     arms[i].rotation.x=-s*.37*step+.025*s
     legs[i].rotation.x=.51*s*step-.136*f*a
     knees[i].rotation.x=f*.684*a
     let u=legs[i].rotation.x,v=u+knees[i].rotation.x
     let h=.91-.41*Math.cos(u)-.035*Math.sin(u)-.499*Math.cos(v)-.016*Math.sin(v)-.141*Math.abs(Math.sin(v))
     lift=Math.min(lift,h)
   }
   for(let leg of legs)leg.position.y=.91-lift
   torso.position.y=-lift
 }
 body.userData.walk(0,0)
 return body
}

function room(w,d,m,ground=wood){
 box(ground,0,-.1,0,w,.2,d);box(concrete,0,3.12,0,w,.2,d)
 for(let s of [-1,1]){wall(m,s*w/2,1.5,0,.19,3,d);wall(m,0,1.5,s*d/2,w,3,.19);box(black,s*(w/2-.11),.08,0,.05,.16,d);box(black,0,.08,s*(d/2-.11),w,.16,.05)}
}
function apartment(){
 room(12,10,plaster,parquet);lamp(0,2.91,2,17);lamp(-3,2.91,-2,14);lamp(3,2.91,-2,15)
 for(let s of [-1,1]){
 wall(paint,s*2,1.5,-2.9,.15,3,4.2);wall(paint,s*4.6,1.5,.7,2.8,3,.14)
 box(glass,s*3.9,1.67,-4.88,2.78,1.89,.05)
 for(let j=-2;j<3;j++)box(white,s*3.9+j*.7,1.67,-4.82,.055,2,.09)
 for(let h of [.7,2.62])box(white,s*3.9,h,-4.83,2.89,.08,.19)
 }
 wall(wood,-4.68,.25,-2.35,1.9,.5,2.25);box(white,-4.68,.57,-2.35,1.85,.17,2.18);box(paint,-4.68,.69,-2,1.86,.1,1.5);ao(-4.7,.662,-3.1,1.62,.63)
 wall(white,5.41,.95,-3.94,.89,1.9,.86);box(black,5.4,1.32,-3.496,.86,.022,.03)
 for(let j=1;j<4;j++){wall(wood,2.53+.68*j,.44,-4.41,.66,.88,.8);box(chrome,2.53+.68*j,.68,-3.98,.25,.03,.04)}box(white,3.89,.91,-4.41,2.04,.06,.82);coll.push([2.1,2.93,-4.93,-4,0,.92]);table(4,-1.72);cyl(white,4,.938,-1.7,.093,.21)
 wall(concrete,0,1.5,-1.55,2.24,3,.12);wall(white,.93,.33,-4.17,1.73,.66,1.19);ball(chrome,.93,.66,-4.17,.73,.075,.47);cyl(white,-1.27,.23,-4,.35,.46)
 shelf(-4.7,1.19);sign('КОЛЛЕКЦИЯ',-4.7,2.29,.81,1.77,.32)
 p.home.slice(0,16).forEach(([i],j)=>model(i,-5.39+j%4*.45,.111+Math.floor(j/4)*.46,1.19))
 act(-4.7,1.6,'Коллекция',()=>inventory(true))
 wall(wood,0,1.27,4.83,1.62,2.54,.17);box(chrome,.59,1.13,4.636,.21,.05,.09);sign('ВЫХОД',0,2.23,4.636,.92,.25,PI)
 act(0,4.6,'Выйти из дома',()=>{p.stage=Math.max(1,p.stage);go(1,0,-10,PI)})
}
function shop(){
 room(12,10,facade,floorMat);for(let s of [-1,1]){lamp(3*s,2.88,0,23);for(let j=-2;j<=2;j++){if(s===1&&j===0)continue;shelf(j*2.1,s*4.5);for(let k=0;k<4;k++)for(let h of [-.52,.47])model([5,9,8,11,12][j+2],j*2.1+h,.115+k*.46,s*4.5)}}
 table(0,-1.9,4);person(0,-2.75);box(black,1,.966,-1.89,.55,.28,.42);sign('КАССА',0,2.35,-3.94,2,.51)
 act(0,-1.7,'Купить снаряжение',market,3.1)
 box(wood,0,1.2,4.24,1.6,2.4,.12);sign('ВЫХОД',0,2,4.15,.94,.28,PI);act(0,4,'На улицу',()=>go(1,0,10,0))
}
function loot(key,X,Z,idx,quality){
 let g=group(X,.64,Z-.35);box(wood,0,0,.35,1.24,.076,.74,g);for(let s of [-1,1])box(steel,.46*s,.043,.35,.077,.03,.73,g)
 wall(wood,X,.065,Z,1.2,.13,.7)
 for(let s of [-1,1]){wall(wood,X+.57*s,.32,Z,.07,.6,.7);wall(wood,X,.32,Z+.32*s,1.2,.6,.06);box(steel,X+s*.46,.33,Z+.355,.07,.61,.034)}
 let item=model(idx,X,.14,Z)
 anim.push(dt=>{if(state.open[key])g.rotation.x=Math.min(1.8,g.rotation.x+dt*2.9);item.visible=!state.taken[key]})
 act(X,Z,()=>state.taken[key]?'':!state.open[key]?'Открыть ящик':g.rotation.x>1?'Взять · '+names[idx]:'',()=>state.open[key]?take(key,[idx,quality]):event('open',key),2,.52)
}
function factoryLevel(id){
 const level=Math.floor((zone-3)/100),uid=id+level*100,r=rng(19+uid*9763),random=rng(state.seed+uid*111),detail=cfg.quality>=2
 const sides=[-1,1],special=level<2
 const floors=['ПРОХОДНАЯ','СКЛАД КОМПЛЕКТУЮЩИХ','МЕХАНИЧЕСКИЙ ЦЕХ','ИСПЫТАНИЯ','ЛАБОРАТОРИИ','КОНСТРУКТОРСКОЕ БЮРО']
 const scenes=[
  [0,1,10,7,2, 1,2,7],
  [7,7,3,1,9, 4,7,3],
  [3,6,1,1,3, 1,3,6,4,7],
  [8,5,6,9,1, 3,8,7,0,10],
  [2,9,8,1,9, 2,10,1,9,8],
  [7,0,7,1,2, 9,7,0,7,2]
 ][level]
 const titles=['КАБИНЕТ','ЛАБОРАТОРИЯ','КБ','СТАНКИ','НАСОСНАЯ','ФВУ','ДИЗЕЛЬНАЯ','АРХИВ','ИСПЫТАНИЯ','РЕАКТИВЫ','УМЫВАЛЬНАЯ']
 const metal=steel,trim=paint,flooded=false
 const inset=(X,Z,w,d,h)=>coll.push([X-w/2,X+w/2,Z-d/2,Z+d/2,0,h])
 const shade=(X,Z,w,d)=>ao(X,.008,Z,w,d)
 const tint=(m,c)=>{let a=m.clone();a.color.setHex(c);return a}
 if(!factoryLevel.skin){
  const pale=tint(flaky,0xe2edeb),cel=tint(chipped,0xdddcd1),aqua=tint(clinic,0xbfb28f),redOx=tint(wood,0x883735),tile=tint(floorMat,0xafa9a2)
  const metalWhite=tint(flaky,0xdedcc8),pipeWhite=tint(steel,0xd1d7c1)
  const muted=mat(0xc8c3ad,.07,.64),graphite=mat(0x322f2e,.35,.69),bottle=mat(0x5a442c,.14,.22)
  const rand=rng(812),c=canvas(1024,768)
  const skyG=c.createLinearGradient(0,0,0,768)
  skyG.addColorStop(0,'#e1e6e6');skyG.addColorStop(.8,'#dadad2');skyG.addColorStop(1,'#9a967e')
  c.fillStyle=skyG;c.fillRect(0,0,1024,768)
  for(let u=-35;u<1050;u+=130){
   let h=537+rand()*117
   c.fillStyle='#9a9d94';c.fillRect(u,h,147,340);c.fillStyle='#7e827f';c.fillRect(u,h-5,147,9)
   for(let j=h+18;j<754;j+=28)for(let l=u+12;l<u+124;l+=24){c.fillStyle=rand()>.52?'#696e69':'#878a81';c.fillRect(l,j,14,18)}
   if(rand()>.64){c.fillStyle='#8e8b84';c.fillRect(u+76,h-91,13,98);c.fillRect(u+74,h-93,17,4)}
  }
  for(let j=0;j<8600;j++){c.fillStyle=rand()>.5?'#50393617':'#fffefa19';c.fillRect(rand()*1024,rand()*768,rand()*2,rand()*3)}
  for(let j=0;j<177;j++){
   let u=rand()*1024
   c.fillStyle='#3f3b2d12';c.fillRect(u,0,1+rand()*3,772*rand()**4)
  }
  const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace
  const daylight=mat(0x9da19b,.06,.36);daylight.map=map;daylight.emissiveMap=map;daylight.emissive.setRGB(2.15,2.24,2.07)
  const pool=canvas(256),g=pool.createRadialGradient(129,128,3,129,128,126)
  g.addColorStop(0,'#fffae8d0');g.addColorStop(.44,'#f8f8e594');g.addColorStop(1,'#f4fff100')
  pool.fillStyle=g;pool.fillRect(0,0,256,256)
  const bounce=mat(0xfdf4e2);bounce.map=bounce.emissiveMap=new T.CanvasTexture(pool.canvas)
  bounce.emissive.setScalar(.34);bounce.transparent=true;bounce.blending=T.AdditiveBlending;bounce.opacity=.44;bounce.depthWrite=false
  const wallTex=canvas(768,512)
  for(let i=0;i<68;i++){
   let X=56+rand()*656,Y=rand()*457,w=16+rand()**3*82,h=8+rand()**3*85
   const path=new Path2D()
   for(let n=0;n<38;n++){
    let ang=n*PI*2/38,R=rand()*.32+.68
    path.lineTo(X+Math.sin(ang)*w*R,Y+Math.cos(ang)*h*R)
   }
   path.closePath();wallTex.lineWidth=3.29;wallTex.strokeStyle='#181c17bb';wallTex.stroke(path)
   wallTex.fillStyle=rand()<.34?'#64655cdf':'#a8a698ef';wallTex.fill(path)
   for(let j=0;j<245;j++){
    wallTex.fillStyle=rand()>.5?'#f8f4e7ac':'#4b4a42b3'
    wallTex.fillRect(X+(rand()-.5)*w*2.7,Y+(rand()-.5)*h*2.6,rand()**2*4,rand()**2*3)
   }
  }
  const flakeTex=new T.CanvasTexture(wallTex.canvas);flakeTex.colorSpace=T.SRGBColorSpace
  const chips=mat(0xd7d9d5);chips.map=flakeTex;chips.alphaTest=.48;chips.bumpMap=flakeTex;chips.bumpScale=.006
  const info=canvas(640,448)
  info.fillStyle='#bdb7a5';info.fillRect(0,0,640,448)
  info.lineWidth=22;info.strokeStyle='#893933';info.strokeRect(0,0,640,448)
  info.fillStyle='#772b2b';info.textAlign='center';info.font='bold 34px Arial'
  info.fillText('НАУЧНОЕ ОБЪЕДИНЕНИЕ',320,57,532)
  info.font='bold 23px Arial';info.fillText('ИНФОРМАЦИЯ ДЛЯ СОТРУДНИКОВ',320,94)
  for(let j=0;j<3;j++){
   info.fillStyle='#8c3530';info.fillRect(22,116+j*105,596,9)
   for(let n=0;n<3;n++){
    info.fillStyle='#a29d88';info.fillRect(36+n*196,138+j*105,179,72)
    for(let k=0;k<6;k++){info.fillStyle=k===0?'#3e4241':'#655f53';info.fillRect(45+n*196,144+j*105+k*10,99+rand()*55,k===0?5:2)}
   }
  }
  for(let i=0;i<9132;i++){info.fillStyle='#1718111c';info.fillRect(rand()*640,rand()*448,rand()*2,rand()*4)}
  const notice=mat(0xffffff);notice.map=new T.CanvasTexture(info.canvas);notice.map.colorSpace=T.SRGBColorSpace
  factoryLevel.skin={pale,cel,aqua,redOx,tile,metalWhite,pipeWhite,muted,graphite,bottle,daylight,bounce,chips,notice}
 }
 const {pale,cel,aqua,redOx,tile,metalWhite,pipeWhite,muted,graphite,bottle,daylight,bounce,chips,notice}=factoryLevel.skin
 const hallSide=level===2?paint:aqua
 
 scene.fog=new T.FogExp2(0x7c8082,.018*cfg.fog)
 ambient.intensity=.545;ambient.color.setHex(0xe6e6dc);ambient.groundColor.setHex(0x92877c)
 scene.environmentIntensity=.076
 function sheet(m,X,Y,Z,w,h,rot=0,q=0){
  let a=mesh(new T.PlaneGeometry(w,h),m,X,Y,Z)
  a.rotation.y=rot;a.rotation.x=q;a.castShadow=false;return a
 }
 const lightPatches=[]
 function pool(X,Z,w,d){
  lightPatches.push(new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(X,.019,Z))
 }
 function gradientLamp(X,Y,Z,power,R){
  let a=new T.PointLight(0xf7f3e5,power,R,1.7);a.position.set(X,Y,Z);root.add(a);return a
 }
 function corridorWall(s,P,Q){
  let z=(P+Q)*.5,d=Q-P,U=s*1.41
  wall(pale,U,2.335,z,.18,1.83,d)
  wall(hallSide,U,.71,z,.18,1.42,d)
  box(redOx,U,.067,z,.224,.134,d)
  if(d>1.12){
   let J=Math.min(d-.062,1.65+r())
   sheet(chips,s*1.315,.646,P+J*.5+.027,J,.996,-s*PI/2)
  }
 }
 function partition(X,Z){
  wall(pale,X,2.335,Z,9.088,1.83,.171)
  wall(aqua,X,.71,Z,9.088,1.42,.171)
  box(redOx,X,.067,Z,9.088,.134,.215)
 }
 function door(s,Z,slot){
  const n=slot%5,which=slot===3||slot===5,stale=(slot+level)%4===0
  const frame=stale?wood:metalWhite
  box(pale,s*1.41,2.798,Z,.18,.904,1.517)
  for(let sign of sides){
   box(frame,s*1.41,1.184,Z+sign*.739,.247,2.368,.093)
   for(let h of [.2,2.153])box(steel,s*1.322,h,Z+sign*.697,.092,.16,.044)
  }
  box(frame,s*1.41,2.341,Z,.252,.122,1.56)
  box(wood,s*1.41,.009,Z,.216,.018,1.497)
  const roomName=String(level+1)+'0'+(slot+1)+'  '+titles[scenes[slot]]
  sign(roomName,s*1.298,2.536,Z,1.036,.202,-s*PI/2,'#cccec1','#344338')
  if(stale&&!which&&slot!==0)return
  let long=which?.887:.951
  const hinge=s*1.33,way=which?-s:s,edge=Z-.684,g=group(hinge,0,edge)
  g.rotation.y=way<0?PI-.096:-.151
  box(metalWhite,long*.5,1.172,0,long,2.281,.064,g)
  box(redOx,long*.5,.098,0,long,.146,.071,g)
  for(let v of sides){
   box(muted,long*.5,1.233,v*.031,long-.087,2.017,.011,g)
   box(steel,long-.083,.966,v*.043,.069,.303,.014,g)
   box(chrome,long-.092,.981,v*.085,.021,.173,.035,g)
   for(let h of [.901,1.056])box(metalWhite,long-.092,h,v*.066,.023,.028,.043,g)
   cyl(black,long-.083,.746,v*.059,.024,.018,g,'z')
  }
  if(which)box(white,long*.415,2.014,.045,.334,.274,.008,g)
  batch(g)
  const center=hinge+Math.cos(g.rotation.y)*long*.5
  inset(center,edge-Math.sin(g.rotation.y)*long*.5,long,.113,2.33)
  if(which||n===2)line3(black,[[s*1.263,2.976,edge-.054],[s*1.184,2.68,edge-.142],[s*.58,2.273,edge-.157],[s*.414,1.112,edge+.084],[s*.608,.032,edge+.251]],.007)
 }
 function radiator(s,Z,X){
  box(metalWhite,X,.456,Z,.112,.543,1.184)
  for(let k=0;k<12;k++)box(metalWhite,X-s*.057,.456,Z-.551+k*.1,.072,.532,.057)
  for(let h of [.237,.68])cyl(pipeWhite,X,h,Z,.036,1.496,root,'z')
 }
 function windowWall(s,j,M){
  const X=s*10.59
  wall(aqua,X,.448,M,.18,.896,7.2)
  wall(pale,X,3.041,M,.18,.418,7.2)
  box(redOx,X,.066,M,.254,.132,7.2)
  box(pale,X,2.126,M,.18,1.412,1.922);box(aqua,X,1.158,M,.18,.524,1.922)
  for(let v of sides){
   let z=M+1.865*v
   box(pale,X,2.126,M+v*3.176,.18,1.412,.851);box(aqua,X,1.158,M+v*3.176,.18,.524,.851)
   inset(X,z,.184,1.843,3.25)
   sheet(daylight,X+s*.084,1.866,z,1.862,1.956,-s*PI/2)
   for(let w of [-1,0,1])box(metalWhite,X,1.866,z+w*.901,.169,1.987,w===0?.063:.09)
   for(let h of [.915,2.424,2.81])box(metalWhite,X,h,z,.174,.078,1.856)
   box(pale,X-s*.109,.898,z,.424,.079,2.034)
   cyl(graphite,X-s*.198,2.969,z,.019,2.375,root,'z')
   for(let w of sides)box(graphite,X-s*.138,2.98,z+.98*w,.148,.036,.043)
   radiator(s,z,X-s*.197)
   if(v===-1&&j%2){
    const f=group(X-s*.112,0,z-.889)
    f.rotation.y=-s*.849
    for(let k of [0,.861])box(metalWhite,0,1.667,k,.056,1.457,.051,f)
    for(let h of [.973,2.372])box(metalWhite,0,h,.433,.057,.063,.891,f)
    batch(f)
   }
   if(r()>.58){
    let U=X-s*.255
    cyl(wood,U,1.023,z,.094,.174,root,'y',.074)
    for(let m=0;m<6;m++){
     let a=r()*PI*2
     line3(green,[[U,1.086,z],[U+.074*Math.sin(a),1.266,z+.07*Math.cos(a)],[U+.15*Math.sin(a),1.389+r()*.176,z+.172*Math.cos(a)]],.008)
    }
   }
   pool(s*9.211,z,5.319,3.216)
  }
  inset(s*10.47,M,.213,7.18,3.26)
  cyl(pipeWhite,s*10.31,.245,M,.033,7.164,root,'z')
  box(cel,s*6,3.13,M,8.956,.267,.327)
  sheet(chips,s*6.471,3.241,M+1.217,3.554,1.463,0,PI/2)
 }
 function industrialDesk(X,Z,w,d){
  wall(metalWhite,X,.858,Z,w,.064,d)
  box(graphite,X,.802,Z,w-.069,.058,d-.069)
  for(let s of sides){
   for(let q of sides)box(pipeWhite,X+s*(w*.5-.065),.391,Z+q*(d*.5-.057),.062,.782,.062)
   box(metalWhite,X+s*(w*.5-.074),.183,Z,.039,.081,d-.081)
  }
  shade(X,Z,w*1.5,d*1.71)
 }
 function flask(X,Z,q){
  let h=.108+r()*.117
  cyl(q?muted:bottle,X,.891+h*.5,Z,.053,h,root,'y',.071)
  cyl(q?steel:inkColor,X,.913+h,Z,.044,.053)
  cyl(white,X,.882+h*.5,Z,.066,.07)
 }
 const inkColor=black
 function lab(s,M,index){
  const U=6.875*s
  industrialDesk(U,M-2.161,2.817,.897)
  industrialDesk(9.568*s,M,.967,1.399)
  box(pale,9.59*s,.467,M-.411,.852,.691,.372)
  for(let h of [.359,.659])box(steel,9.168*s,h,M-.411,.078,.029,.154)
  for(let q of sides)flask(U+s*.971,M-2.13+q*.224,0)
  flask(U+s*1.233,M-2.212,1)
  cyl(steel,9.72*s,.986,M+.356,.027,.181)
  line3(chrome,[[9.72*s,1.064,M+.356],[9.66*s,1.166,M+.356],[9.52*s,1.166,M+.356],[9.49*s,1.109,M+.356]],.018)
  if(index===3||level===4&&index===5)prop('industrial_microscope',U-s*.453,.894,M-2.086,.419,s<0?.171:-.17)
  else for(let k=0;k<5;k++)flask(U-s*.451,M-2.52+k*.161,k%3)
  if(index===3){
   prop('painted_wooden_chair_02',U+s*.398,.001,M-1.168,.916,PI-.282)
   inset(U+s*.398,M-1.168,.496,.52,1)
   prop('drawer_cabinet',s*5.383,.002,M+2.79,1.145,PI);inset(s*5.383,M+2.79,1.465,.712,1.136)
  }
  for(let q of sides){
   let g=group(s*8.77,0,M+q*2.319)
   g.rotation.y=.181*q
   box(wood,0,.017,0,.071,.034,1.218,g)
   batch(g)
  }
  box(black,s*9.528,1.483,M+3.458,.094,.154,.122)
  line3(black,[[s*9.528,1.488,M+3.431],[s*9.519,2.938,M+3.449],[s*9.719,3.039,M+3.431],[s*10.466,2.995,M+3.443]],.01)
 }

 function bake(g){
  g.updateWorldMatrix(true,true)
  for(const m of [...g.children])if(m.isMesh){
   root.attach(m)
  }
  if(!g.children.length)g.removeFromParent()
 }
 function cable(m,path,radius,parent=root){
  const crv=new T.CatmullRomCurve3(path.map(p=>new V(...p)))
  return mesh(new T.TubeGeometry(crv,detail?20:11,radius,detail?10:6,false),m,0,0,0,parent)
 }
 function gauge(X,Y,Z,R,parent=root){
  cyl(black,X,Y,Z,R,.083,parent,'z')
  cyl(white,X,Y,Z+.045,R*.87,.012,parent,'z')
  ring(chrome,X,Y,Z+.051,R*.94,.009,parent)
  for(let k=0;k<=8;k++){let a=(k-4)*.55;box(k===8?red:black,X+Math.sin(a)*R*.73,Y+Math.cos(a)*R*.73,Z+.053,R*.045,R*.16,.004,parent).rotation.z=-a}
  let angle=(r()-.5)*2.6
  box(red,X+Math.sin(angle)*R*.33,Y+Math.cos(angle)*R*.33,Z+.057,.009,R*.66,.005,parent).rotation.z=-angle
  cyl(black,X,Y,Z+.061,R*.1,.008,parent,'z')
 }
 function hazard(X,Y,Z,w,rot=0){
  const g=group(X,Y,Z);g.rotation.y=rot
  box(black,0,0,0,w,.088,.018,g)
  for(let i=-w*.5+.08;i<w*.5-.032;i+=.148)box(gold,i,0,.012,.067,.096,.008,g).rotation.z=-.59
  bake(g)
 }
 function crate(key,X,Z,i,q){
  const Y=flooded?.25:.06
  inset(X,Z,1.26,.79,Y+.67);shade(X,Z,2.18,1.5)
  for(let s of sides){
   box(wood,X+.4*s,Y*.5,Z,.16,Y,.72)
   box(wood,X+s*.595,Y+.294,Z,.074,.59,.75)
   for(let j=0;j<4;j++)box(wood,X,Y+.08+j*.144,Z+s*.345,1.17,.135,.071)
   box(steel,X,Y+.26,Z+s*.34,1.18,.498,.035)
   for(let k of sides){
    box(metal,X+.475*s,Y+.305,Z+.386*k,.076,.61,.022)
    for(let h of [.04,.49])cyl(chrome,X+.475*s,Y+h,Z+.403*k,.017,.021,root,'z')
   }
   box(steel,X+.475*s,Y+.524,Z+.416,.11,.15,.04)
   cyl(chrome,X+.475*s,Y+.544,Z+.45,.019,.124,root,'x')
   for(let k of sides)cyl(chrome,X+.665*s,Y+.43,Z+.132*k,.019,.104,root,'x')
   cyl(metal,X+.711*s,Y+.43,Z,.022,.29,root,'z')
  }
  box(wood,X,Y+.055,Z,1.18,.11,.68)
  sign('№ '+String(uid).padStart(3,'0')+'  /  '+(8+i),X,Y+.284,Z+.387,.54,.139,0,'#332b1f','#c6a573')
  const lid=group(X,Y+.614,Z-.382)
  for(let j=0;j<4;j++)box(wood,0,0,.097+j*.19,1.26,.077,.186,lid)
  for(let s of sides){
   box(metal,.475*s,.039,.382,.082,.027,.776,lid)
   box(wood,.53*s,-.031,.382,.108,.037,.676,lid)
   box(steel,.475*s,-.044,.775,.083,.135,.02,lid)
   cyl(metal,.475*s,0,0,.044,.192,lid,'x')
  }
  batch(lid)
  lid.rotation.x=state.open[key]?-1.89:0
  const item=state.taken[key]?null:model(i,X,Y+.113,Z)
  anim.push(dt=>{
   if(state.open[key])lid.rotation.x=Math.max(-1.89,lid.rotation.x-2.4*dt)
   if(item)item.visible=!state.taken[key]
  })
  act(X,Z,()=>state.taken[key]?'':!state.open[key]?'Открыть ящик':lid.rotation.x<-1?'Взять · '+names[i]:'',()=>{
   if(!state.open[key])event('open',key)
   else if(lid.rotation.x<-1)take(key,[i,q])
  },1.95,Y+.56)
 }
 function makeFan(g,X,Y,Z){
  cyl(black,X,Y,Z,.604,.096,g,'z');ring(metal,X,Y,Z+.064,.605,.059,g)
  for(let j=0;j<8;j++){
   let angle=j*PI/4
   const blade=ball(steel,X+.322*Math.cos(angle),Y+.322*Math.sin(angle),Z+.063,.254,.102,.03,g)
   blade.rotation.z=angle+.35
  }
  for(let i=1;i<=5;i++)ring(chrome,X,Y,Z+.125,.11*i,.008,g)
  for(let i=0;i<4;i++)box(chrome,X,Y,Z+.115,1.21,.016,.025,g).rotation.z=i*PI/4
  cyl(metal,X,Y,Z+.145,.131,.064,g,'z')
 }
 function filter(g){
  for(let s of sides){
   box(steel,1.655*s,1,0,.09,2,.775,g)
   box(metal,0,s>0?2:.085,0,3.4,.135,.828,g)
  }
  box(trim,-.792,.994,0,1.55,1.805,.724,g)
  makeFan(g,-.792,1.024,.391)
  for(let i=0;i<2;i++){
   let u=.419+.741*i
   cyl(green,u,.974,0,.309,1.59,g)
   for(let j=0;j<7;j++){
    let h=.255+j*.24
    cyl(metal,u,h,0,.333,.05,g)
    if(j%3===0)box(chrome,u,h,.348,.079,.084,.048,g)
   }
   gauge(u,1.134,.35,.13,g)
   cyl(metal,u,2.39,0,.137,1.262,g)
  }
  cyl(metal,-.792,2.5,0,.42,1,g)
  for(let h of [2.17,2.68,2.91])cyl(chrome,-.792,h,0,.449,.05,g)
  cable(black,[[-1.48,1.6,.39],[-1.69,.41,.62],[-.7,.31,.56],[.38,.61,.34]],.019,g)
 }
 function lathe(g){
  box(metal,0,.105,0,3.57,.21,1.26,g)
  for(let j of sides){
   box(paint,j*1.17,.572,0,.768,.821,1.033,g)
   box(steel,0,.923,.326*j,3.54,.121,.164,g)
  }
  box(paint,-1.323,1.318,0,.885,.766,.893,g)
  cyl(metal,-.739,1.343,0,.315,.316,g,'x')
  cyl(chrome,.033,1.343,0,.091,1.33,g,'x')
  for(let j=0;j<3;j++){
   let a=j*PI*2/3
   box(black,-.573,1.343+Math.sin(a)*.207,Math.cos(a)*.207,.145,.139,.217,g).rotation.x=-a
  }
  for(let i=0;i<3;i++)cyl(i===1?red:green,-1.564+i*.23,1.278,.476,.052,.058,g,'z')
  box(green,.113,1.037,0,.49,.223,1.16,g);box(steel,.113,1.187,.271,.17,.18,.32,g)
  wheel(.114,.864,.708,.174,g);box(paint,.931,1.134,0,.44,.381,.52,g)
  cyl(metal,1.127,1.343,0,.16,1.078,g,'x')
  cable(black,[[1.58,.5,.367],[1.91,.07,.708],[1.41,.06,.923],[1.22,.387,.419]],.03,g)
 }
 function engine(g){
  box(metal,0,.203,0,3.81,.364,1.45,g)
  box(green,-.325,.913,0,2.872,1.03,1.082,g)
  for(let j=0;j<6;j++){
   const u=j*.386-1.529
   box(paint,u,1.467,0,.328,.293,1.047,g)
   cable(metal,[[u,1.49,.481],[u,1.446,.71],[u,1.14,.81],[u,.83,.69]],.067,g)
   cyl(chrome,u,1.656,.255,.04,.083,g)
  }
  cyl(steel,-.316,.818,.668,.116,2.984,g,'x')
  cyl(metal,1.32,1.03,0,.62,1.06,g,'x')
  for(let i=0;i<7;i++)cyl(chrome,.882+i*.143,1.03,0,.656,.044,g,'x')
  box(steel,1.343,1.772,0,.795,.519,.489,g)
  gauge(1.195,1.772,.262,.111,g);gauge(1.5,1.772,.262,.111,g)
  cyl(rust,-1.36,2.23,-.36,.148,1.547,g)
  for(let j=0;j<4;j++)cyl(metal,-1.36,1.783+j*.369,-.36,.202,.064,g)
 }
 function reserve(g){
  for(let u of [-1.412,0,1.412]){
   cyl(trim,u,1.274,0,.599,1.912,g)
   for(let j of sides)ball(trim,u,1.274+j*.956,0,.599,.263,.599,g)
   for(let h of [.3,.606,1.91,2.213])cyl(metal,u,h,0,.623,.065,g)
   for(let s of sides)box(steel,u+s*.326,.226,0,.101,.452,.652,g)
   cyl(metal,u,.917,.683,.086,.333,g,'z');wheel(u,.917,.89,.163,g)
   gauge(u,1.53,.623,.11,g);cyl(metal,u,2.571,0,.081,.578,g)
  }
  cyl(metal,0,2.813,0,.097,3.02,g,'x')
 }


 function archive(g,lab){
  let colors=[red,green,wood,white,steel]
  for(let u of [-1.298,0,1.298]){
   for(let s of sides)box(metal,u+s*.624,1.093,0,.043,2.186,.654,g)
   box(road,u,1.088,-.326,1.235,2.172,.041,g)
   for(let h of [.143,.64,1.137,1.634,2.133]){
    box(wood,u,h,0,1.261,.05,.648,g)
    if(h>1.7)continue
    if(lab){
     for(let i=-2;i<=2;i++)if(r()>.14){
      let a=u+i*.224,H=.096+r()*.145
      cyl(i%2?green:glass,a,h+.026+H*.5,0,.07,H,g)
      cyl(white,a,h+.026+H*.5,0,.071,H*.52,g)
      cyl(green,a,h+.051+H,0,.037,.053,g)
      cyl(rubber,a,h+.086+H,0,.041,.025,g)
     }
    }else{
     let n=5+Math.floor(r()*7)
     for(let j=0;j<n;j++){
      let a=u-.509+j*.089,H=.29+r()*.098
      box(colors[Math.floor(r()*5)],a,h+.025+H*.5,.087,.084,H,.337,g)
      box(white,a,h+.235,.257,.066,.106,.009,g)
      box(black,a,h+.119,.257,.029,.025,.011,g)
     }
    }
   }
  }
 }
 function labbench(g){
  for(let s of sides){
   box(steel,1.45*s,.404,0,.847,.807,.853,g)
   for(let k=0;k<3;k++){
    box(trim,1.45*s,.187+.239*k,.439,.795,.209,.033,g)
    box(chrome,1.45*s,.227+.239*k,.476,.209,.026,.047,g)
   }
  }
  box(wood,0,.829,0,3.951,.077,1.125,g)
  box(metal,-1.082,1.123,0,.96,.511,.761,g)
  box(black,-1.246,1.132,.399,.516,.386,.053,g)
  box(glass,-1.246,1.132,.429,.449,.314,.027,g)
  for(let k=0;k<3;k++)for(let j of sides)cyl(k===1?red:rubber,-.802+j*.082,.977+.143*k,.425,.042,.074,g,'z')
  box(white,.055,.876,.206,.542,.017,.437,g)
  for(let k=0;k<9;k++)box(steel,-.039,.886,.089+k*.026,.257,.003,.005,g)
  for(let s of sides)cyl(chrome,1.125+.496*s,1.335,-.18,.022,.932,g)
  cyl(chrome,1.125,1.731,-.18,.023,1.173,g,'x')
  for(let j=-1;j<=1;j++){
   let a=1.125+j*.289
   cyl(green,a,1.026,-.18,.063,.139,g,'y',.137)
   cyl(glass,a,1.229,-.18,.047,.296,g)
   cyl(steel,a,1.37,-.18,.057,.036,g)
   cyl(chrome,a,1.552,-.18,.017,.341,g)
   cyl(chrome,a,.924,-.18,.139,.11,g)
  }
  cable(black,[[-1.43,1.21,-.34],[-1.5,.11,-.66],[-.83,.05,-.764],[.14,.63,-.65],[.199,.943,-.406]],.013,g)
 }
 function washroom(g){
  for(let u of [-1.325,0,1.325]){
   cyl(white,u,.343,0,.125,.676,g)
   ball(white,u,.673,0,.519,.18,.368,g)
   ball(chrome,u,.78,0,.423,.091,.28,g)
   cable(chrome,[[u,.779,-.287],[u,1.023,-.275],[u,1.079,-.095],[u,.974,-.042]],.022,g)
   box(metal,u,1.526,-.407,.839,.816,.043,g)
   box(glass,u,1.526,-.371,.783,.765,.035,g)
   cyl(metal,u,.952,-.438,.026,1.88,g)
  }
  cyl(metal,0,1.88,-.438,.028,3.61,g,'x')
 }
 // A contact sheet of four hand-drawn notices and industrial stencils.
 function poster(X,Y,Z,rot,n){
  const ctx=canvas(384,516)
  ctx.fillStyle=['#c0b79b','#b7b5a0','#c3b699','#a7b1a6'][n];ctx.fillRect(0,0,384,516)
  ctx.strokeStyle='#37382e';ctx.lineWidth=5;ctx.strokeRect(12,12,360,492)
  ctx.fillStyle=n===3?'#2e4343':'#822c1f';ctx.fillRect(22,23,340,64)
  ctx.textAlign='center';ctx.fillStyle='#e8dec4';ctx.font='bold 33px Arial';ctx.fillText(['ВНИМАНИЕ','ЧИСТОТА','ГРАЖДАНСКАЯ','КОНТРОЛЬ'][n],192,67)
  ctx.fillStyle='#273638'
  if(n===0||n===2){
   ctx.beginPath();ctx.ellipse(192,226,88,120,0,0,PI*2);ctx.fill()
   for(let j of sides){ctx.strokeStyle='#b4b4a2';ctx.lineWidth=7;ctx.beginPath();ctx.arc(192+j*42,208,31,0,PI*2);ctx.stroke()}
   ctx.fillRect(147,295,90,65);ctx.fillStyle='#b4b4a2'
   for(let j=0;j<4;j++)ctx.fillRect(143,303+j*12,98,3)
  }else if(n===1){
   ctx.fillStyle='#993620';ctx.fillRect(153,131,78,206);ctx.fillRect(89,195,206,78)
  }else{
   for(let i=0;i<8;i++)for(let k=0;k<5;k++)ctx.strokeRect(47+i*36,132+k*41,31,36)
  }
  ctx.fillStyle='#383535';ctx.font='bold 31px Arial';ctx.fillText(['ПРОВЕРЬ МАСКУ','ЗАЛОГ ЗДОРОВЬЯ','ОБОРОНА','УЧЁТ ИЗДЕЛИЙ'][n],192,416,322)
  ctx.fillRect(36,444,312,4);ctx.font='bold 15px monospace';ctx.fillText('ПЛАСТ    ♦    19'+(71+uid%19)+'    ♦    ЛИСТ  0'+(n+1),192,476)
  for(let i=0;i<5800;i++){ctx.fillStyle=r()>.5?'#131b1e24':'#efe0b817';ctx.fillRect(r()*384,r()*516,1+r()*2,r()*6)}
  const tx=new T.CanvasTexture(ctx.canvas);tx.colorSpace=T.SRGBColorSpace
  const material=new T.MeshBasicMaterial({map:tx,color:0x9a9381})
  const a=mesh(new T.PlaneGeometry(.706,.947),material,X,Y,Z);a.rotation.y=rot;a.rotation.z=(r()-.5)*.061;a.castShadow=false
 }

 function office(s,M,slot){
  industrialDesk(s*7.6,M-2,2.61,1.011)
  box(muted,s*7.47,.904,M-1.947,.388,.025,.27).rotation.y=.208
  if(slot%2)prop('vintage_radio_transceiver',s*8.346,.892,M-2,.351)
  else prop('cassette_player',s*6.914,.892,M-2.26,.254)
  prop('painted_wooden_chair_02',s*7.21,.004,M-1.101,.886,PI+.416)
  inset(s*7.21,M-1.101,.579,.591,.974)
  prop('wooden_bookshelf_worn',s*7.31,.005,M+2.807,2.02,PI)
  inset(s*7.31,M+2.807,2.303,.835,2.084)
  shade(s*7.31,M+2.807,3.04,1.27)
 }
 function serviceBoard(s,Z){
  const U=s*1.228
  box(pipeWhite,U,1.953,Z,.159,.762,.973)
  for(let k=0;k<3;k++)for(let j=0;j<3;j++){
   box(graphite,U-s*.084,1.724+j*.238,Z-.334+k*.325,.036,.144,.209)
   box(muted,U-s*.111,1.724+j*.238,Z-.334+k*.325,.034,.117,.161)
  }
  box(pipeWhite,U,1.581,Z+.843,.153,.617,.414)
  box(black,U-s*.088,1.596,Z+.843,.071,.533,.352)
  let d=box(hallSide,U-s*.269,1.595,Z+1.019,.413,.613,.034)
  d.rotation.y=.277*s
  for(let j=0;j<4;j++){
   let q=U-s*(.13+j*.017)
   line3(j%2?black:rust,[[q,1.694,Z+.821],[q-s*.134,1.508,Z+.867],[q-s*.131,1.023-j*.141,Z+.758],[q-s*.084,.881-j*.111,Z+.97],[q-s*.033,1.388,Z+.948]],.008)
  }
  for(let n of [-1,1])cyl(graphite,U,2.74,Z+n*.159,.014,.961)
  radiator(s,Z,s*1.23)
 }
 function brokenLamp(Z,broken){
  const g=group(0,broken?2.836:3.114,Z)
  if(broken){g.rotation.x=.119;g.rotation.z=-.322;g.rotation.y=.296}
  box(pipeWhite,0,0,0,.305,.119,1.328,g)
  box(graphite,0,-.066,0,.266,.041,1.237,g)
  for(let s of sides){
   cyl(s>0&&broken?steel:muted,s*.069,-.104,0,.023,1.151,g,'z')
   box(muted,0,-.074,s*.589,.234,.063,.077,g)
   if(broken)line3(black,[[.02,3.247,Z+s*.453],[-.027,3.108,Z+s*.51],[.156,2.815,Z+s*.484]],.009)
  }
  batch(g)
 }
 function corridor(){
  box(tile,0,-.061,0,2.865,.122,36.17)
  box(cel,0,3.335,0,2.862,.17,36.21)
  for(let k=-5;k<=5;k++){
   let A=k*3.221
   brokenLamp(A,(k+level)%3===0||k===2)
   if(k%2===0){
    box(cel,0,3.168,A-.311,2.641,.19,.293)
    box(graphite,0,.003,A+1.321,2.675,.006,.018)
   }
  }
  for(let s of sides){
   for(let n=0;n<3;n++)cyl(n===0?graphite:pipeWhite,s*(1.157-.057*n),3.006,0,.021,35.998,root,'z')
   for(let j=0;j<5;j++){
    let u=s*1.134,Z=-17.08+j*7.2
    if(s>0&&special&&j>2)continue
    cyl(pipeWhite,u,1.429,Z,.068,2.852)
    line3(pipeWhite,[[u,2.717,Z],[u,2.929,Z],[u*.888,3.038,Z],[u*.717,3.042,Z]],.067)
    for(let v of [.228,1.26,2.595])cyl(steel,u,v,Z,.087,.065)
    if(s<0&&j===4)continue
    if(((j+level)%2===1&&s===1)||s===-1&&j===3)serviceBoard(s,-14.4+j*7.2+1.427)
    else if((j+level)%2===0||s===1){
     let W=-14.4+j*7.2+1.797
     box(redOx,s*1.258,1.885,W,.099,.971,1.403)
     sheet(notice,s*1.201,1.885,W,1.376,.951,-s*PI*.5)
    }
   }
  }
  if(!special)line3(black,[[-1.267,2.111,9.458],[-1.011,1.793,9.521],[-.773,.984,9.438],[-1.08,.184,8.816],[-.876,.019,8.308],[-.241,.024,8.36]],.011)
  const v=[flaky,cel,metalWhite,road,concrete]
  for(let k=0;k<(detail?480:174);k++){
   let a=(r()<.5?1:-1)*1.25*r()**.53,b=-17.69+r()*35.43
   const W=.012+r()**6*.086
   let o=box(v[k%5],a,.011,b,W,.006+r()*.009,W*.712)
   o.rotation.y=r()*PI
  }
  for(let n of [-1,1])box(wood,.943*n,.038,n*(4+r()*4),.117,.071,.671).rotation.y=.29*n
  // The north landing is lit through a window in the stair door.
  wall(pale,0,1.625,-18.089,2.868,3.25,.178)
  box(graphite,0,1.331,-17.951,1.851,2.708,.123)
  for(let s of sides){
   box(metalWhite,s*.434,1.322,-17.864,.846,2.648,.121)
   sheet(daylight,s*.434,1.604,-17.796,.719,1.785)
   box(metalWhite,s*.434,1.84,-17.774,.721,.047,.054)
   cyl(steel,s*.095,1.073,-17.722,.018,.417)
  }
  const exit=level===0?'НА УЛИЦУ':level===5?'НА КРЫШУ':'ЛЕСТНИЦА'
  sign(exit,0,2.844,-17.952,1.271,.264,0,'#dfe1cc','#2f533f')
  act(0,-17.652,level===0?'На улицу':level===5?'Вернуться на крышу':'Лестничная площадка',()=>{
   if(!level)go(1,-84,-6.94,PI)
   else if(level===5)go(93,-87,-25.5,PI)
   else chooseFloor(true)
  },2.8)
  gradientLamp(0,1.739,-17.217,8.183,7.77)
  pool(0,-16.453,3.917,6.838)
  wall(pale,0,1.625,18.089,2.866,3.25,.178)
  box(graphite,0,1.281,17.941,2.018,2.606,.12)
  for(let s of sides){
   box(steel,s*.443,1.213,17.808,.876,2.432,.164)
   box(concrete,s*.443,1.215,17.714,.806,2.241,.042)
   box(steel,s*.953,1.287,17.803,.109,2.557,.208)
  }
  sign('ЛИФТ   •   '+(level+1),0,2.789,17.887,1.318,.323,PI)
  box(steel,-1.145,1.278,17.891,.189,.479,.116)
  for(let q of sides)cyl(q===-1?red:muted,-1.145,1.27+q*.102,17.812,.047,.059,root,'z')
  act(0,17.672,'Вызвать лифт',()=>chooseFloor(false),2.75)
 }
 function chooseFloor(stairs){
  const available=floors.map((_,j)=>j).filter(j=>!stairs||Math.abs(level-j)<2)
  panel(stairs?'Лестничная площадка':'Лифт · этаж '+(level+1),available.map(j=>btn((j+1)+'　'+floors[j],'floor'+j,j===level)).join('<br>'))
  available.forEach(j=>handlers['floor'+j]=()=>{tone(772,.26,.09);go(id+3+100*j,0,stairs?-15.961:15.824,stairs?PI:0)})
 }
 corridor()
 for(let s of sides){
  const amount=s>0&&special?3:5
  let am=amount*7.2,cen=-18+am*.5
  box(tile,5.983*s,-.086,cen,9.119,.172,am)
  box(cel,5.983*s,3.339,cen,9.119,.178,am)
  partition(6*s,-18.087)
  if(amount===5)partition(6*s,18.087)
  for(let j=0;j<amount;j++){
   let M=-14.4+7.2*j,slot=j+(s>0?5:0),kind=scenes[slot],doorZ=M+(s===1?-.881:.246)
   const endWall=s===1&&j===2&&special
   if(j<amount-1)partition(6*s,M+3.6)
   corridorWall(s,M-3.6,doorZ-.758);corridorWall(s,doorZ+.758,M+3.6)
   door(s,doorZ,slot);windowWall(s,j,M)
   if(endWall)inset(5.984,3.519,9.093,.162,3.25)
   for(let sign of sides)brokenRoomLight(s*6.133,M+sign*1.697)
   if(kind===1)lab(s,M,slot)
   else if(kind===0)office(s,M,slot)
   else{
    const X=s*(6.36+r()*.569),Z=M+(kind===10?2.964:2.304)
    const g=group(X,0,Z);g.rotation.y=PI
    let fn=[null,null,labbench,lathe,reserve,filter,engine,a=>archive(a,false),labbench,a=>archive(a,true),washroom][kind]
    fn(g);bake(g)
    const D=kind===10?1.113:1.54
    inset(X,Z,4.06,D,2.413);shade(X,Z,5.639,2.236)
    if(kind===3||kind===6||kind===8){
     hazard(X,2.39,M+3.498,3.488,PI)
     if(slot===0){prop('old_military_compressor',X+s*.88,0,M-2.623,.786);inset(X+s*.88,M-2.623,1.412,.976,.809)}
    }else if(kind===7||kind===9){
     industrialDesk(7.107*s,M-2.269,2.149,.887)
     for(let k=0;k<7;k++){
      let m=k%2===0?muted:concrete
      box(m,7.45*s,.895+.022*k,M-2.294,.326,.021,.238).rotation.y=.317*r()
     }
    }
   }
   if(slot%2===1)poster(s*6.109,1.958,M-3.485,0,slot%4)
   const posX=s*(3.51+r()*.783),posZ=M-2.367+r()*.564
   const index=slot===8?[4,3,1,3,4,4][level]:slot===3?1:slot===0?7:[1,1,2,5,6,7,8,9,10,11,12,13][Math.floor(random()*12)]
   crate(uid+'-'+slot,posX,posZ,index,Math.floor(random()*4))
   pool(s*1.851,doorZ,4.888,1.57)
   if(slot===3||slot===6){
    line3(black,[[s*3.111,3.234,M+2.368],[s*3.27,2.764,M+2.318],[s*3.631,2.636,M+2.235],[s*3.951,1.84,M+2.303]],.009)
   }
  }
 }
 function brokenRoomLight(X,Z){
  box(metalWhite,X,3.171,Z,1.29,.098,.224)
  for(let sign of sides)cyl(muted,X,3.098,Z+sign*.059,.021,1.224,root,'x')
 }
 if(level===0)factoryLobby(uid)
 if(level===1)factoryWarehouse(uid)
 const lightDecal=mesh(mergeGeometries(lightPatches),bounce,0,0,0)
 lightDecal.castShadow=false
 lightPatches.forEach(a=>a.dispose())
 const windowLights=sides.map(()=>gradientLamp(0,1.994,0,0,9.88))
 const reflected=gradientLamp(0,2.46,0,0,7.711)
 anim.push(()=>{
  let j=clamp(Math.round(z/7.2),-2,2),M=j*7.2
  for(let i=0;i<2;i++){
   let s=sides[i],l=windowLights[i]
   l.position.set(8.95*s,2.158,M)
   l.intensity=s>0&&special&&j>=1?0:17.4*clamp((3.662-Math.abs(z-M))*.893,0,1)
  }
  reflected.position.set(x*.73,2.533,z-1.989)
  reflected.intensity=1.25+Math.min(1,Math.abs(x)/6)*2.524
 })
}


// Оригинальное панно «Наука и жизнь». Стёкла и свинцовые соединения рисуются в векторных координатах.
function lobbyArtwork(){
 let c=canvas(2000,800),r=rng(458980)
 c.scale(2,2);c.lineJoin='round';c.lineCap='round'
 function draw(path,hue,width=4){
  let p=typeof path==='string'?new Path2D(path):path
  if(hue){
   let f=c.createLinearGradient(0,400,0,0)
   f.addColorStop(0,hue);f.addColorStop(.45,hue);f.addColorStop(1,hue)
   c.fillStyle=f;c.fill(p)
  }
  c.lineWidth=width;c.strokeStyle='#1c1925';c.stroke(p)
 }
 function ellipse(x,y,w,h,col,a=0,l=4){
  let p=new Path2D();p.ellipse(x,y,w,h,a,0,PI*2);draw(p,col,l)
 }
 function square(x,y,w,h,col,l=4){
  let p=new Path2D();p.rect(x,y,w,h);draw(p,col,l)
 }
 const cyan='#02b7d5',blue='#0058c0',sky='#4bd6ce',gold='#ffb215',butter='#ffe375',cream='#fff1bb',fire='#e43523',blood='#b20d37',aqua='#00877e',orange='#f4761c',indigo='#183777'
 let cols=[cyan,blue,sky,indigo,aqua]
 for(let i=0;i<10;i++)for(let j=0;j<4;j++)square(i*100,j*100,100,100,cols[Math.floor(r()*5)])
 draw('M0 207Q116 148 259 196L361 334 242 401H0Z',aqua)
 draw('M0 341Q105 311 191 343L294 303V401H0Z',gold)
 draw('M0 0H364L307 99 178 121 1 87Z',blue)
 draw('M0 77Q88 139 175 99L150 146 0 162Z',butter)
 draw('M25 75Q54 147 173 65L125 41Q88 127 25 75Z',gold)
 // Восход и орбиты.
 ellipse(148,65,37,37,orange)
 ellipse(148,65,19,19,butter)
 for(let a of [-.68,.64])ellipse(148,65,102,24,null,a,3)
 ellipse(224,122,9,9,cream)
 for(let j=0;j<5;j++){
  let h=68+(j%3)*36
  square(13+j*32,337-h,23,h,[blood,cream,blue,orange,indigo][j])
  square(11+j*32,336-h,27,9,cream,2)
 }
 // Две фигуры встают на фоне цеха.
 draw('M146 396L176 274 194 255 222 262 253 290 260 399Z',blood)
 draw('M188 256L180 208 201 180 229 196 239 227 225 253Z',orange)
 draw('M171 219Q173 168 207 172Q236 174 245 216Z',butter)
 draw('M184 276L211 293 222 271 249 282 226 339 195 354Z',fire)
 draw('M226 400L254 263 307 256 339 325 324 399Z',cyan)
 draw('M254 259L251 212 273 202 293 212 299 234 285 251 286 269Z',gold)
 draw('M242 225Q242 173 281 182L305 220Z',orange)
 draw('M329 0L269 138 294 220 383 162 420 0Z',cream)
 draw('M289 0L215 141 235 185 309 118 343 0Z',gold)
 draw('M561 0H1000V88L834 163 637 106Z',sky)
 draw('M569 0Q637 43 747 29L837 102 623 130Z',aqua)
 // Силуэт лаборатории.
 for(let i=0;i<9;i++){
  let h=38+(i%4)*9
  square(704+i*26,112-h,26,h,cream,3)
  for(let j=0;j<3;j++)square(710+i*26,100-j*13,11,6,indigo,2)
 }
 for(let i of [751,810,912]){square(i,14,11,88,fire,3);square(i-2,14,15,7,butter,2)}
 draw('M676 116H945L1000 154V211H678Z',blue)
 for(let i=0;i<8;i++)ellipse(720+i*33,120,16,13,i%2?gold:orange)
 draw('M676 139L817 216 679 274Z',cyan)
 draw('M1000 184L814 183 720 246 854 376 1000 358Z',orange)
 draw('M640 398Q738 269 1001 270V400Z',fire)
 draw('M916 398L907 347 970 284 1000 274V400Z',gold)
 // Росток в солнечном диске.
 ellipse(808,282,122,103,cream)
 ellipse(808,282,101,92,butter)
 draw('M701 316Q791 335 792 367L784 325Q693 327 716 217Q804 225 799 309Q823 183 914 204Q930 315 814 320L803 370Q826 327 915 314L890 376H732Z',fire)
 draw('M797 315L732 236 788 281Z',cream)
 draw('M805 310Q829 222 897 217L868 253Z',cream)
 draw('M807 320Q830 291 896 269Q883 306 807 320Z',cream)
 draw('M658 351Q813 332 996 377V400H662Z',indigo)
 // Профиль. Выделенные локоны и ленты образуют центральную часть витража.
 draw('M394 113Q400 6 482 12Q551 3 612 65Q672 122 672 192Q629 223 660 285Q680 335 590 358L442 252Z',gold,6)
 draw('M481 12Q573 19 584 99Q591 163 656 154Q628 198 561 190Q521 155 481 12Z',orange)
 draw('M510 41Q573 100 551 132Q519 156 493 165L470 56Z',blood)
 draw('M563 163Q590 223 646 219Q668 291 610 306Q635 264 581 235Q583 286 518 290L497 195Z',butter)
 draw('M482 131L525 161 510 211 541 268 467 312 397 274 433 210Z',orange)
 draw('M410 71Q481 72 509 132L487 180Q481 218 445 235L386 233 380 213 384 201 372 198 379 181 353 176 380 140 385 108Z',gold,6)
 draw('M408 81Q440 119 430 153L413 192 425 233H386L380 211 397 201 374 194 380 183 353 176 380 141 382 110Z',butter)
 draw('M381 134L414 123 437 138 412 132Z',blood,3)
 draw('M389 146L411 140 426 145 402 151Z',indigo,3)
 draw('M381 194L402 195 389 201 378 199Z',blood,2)
 draw('M382 111Q351 44 425 27Q465 16 493 41Q523 85 550 101L497 114Q459 77 414 88Z',fire)
 draw('M404 87L422 31Q466 16 486 52L453 80Z',orange)
 draw('M463 81Q527 102 561 147Q520 155 534 188Q573 188 564 242L515 267Q538 205 488 193Q526 134 463 81Z',fire)
 draw('M523 206Q602 200 605 292Q611 341 547 354L503 307Q580 287 523 206Z',gold)
 draw('M274 399Q310 293 391 270L428 243 451 259 497 249Q489 325 593 351L621 399Z',fire,6)
 draw('M309 342Q372 310 425 337L428 261 454 282 497 250 488 316 598 372 592 400H284Z',blood)
 draw('M396 399Q391 324 429 307L464 322 500 398Z',orange)
 draw('M427 308L434 265 450 282 482 264 463 322Z',butter)
 for(let i=0;i<96;i++){
  let x=r()*1000,y=r()*400,h=r()*12
  c.fillStyle=r()<.43?'#ffffff10':'#11051813';c.beginPath();c.ellipse(x,y,h,h*3,r()*PI,0,PI*2);c.fill()
 }
 c.resetTransform()
 let d=c.getImageData(0,0,2000,800)
 for(let i=0;i<d.data.length;i+=4){
  let k=(r()-.5)*22
  for(let j=0;j<3;j++)d.data[i+j]+=k
 }
 c.putImageData(d,0,0)
 return c.canvas
}
function factoryLobby(uid){
 const r=rng(67891),aged=steel.clone(),wipe=plaster.clone(),metal=steel.clone(),lining=paint.clone()
  aged.color.setRGB(1.11,1.07,.962);wipe.color.setRGB(1.07,1.123,1.127);metal.color.setRGB(1.17,1.18,1.28);lining.color.setRGB(.39,.542,.611)
 if(steel.map.image){
  if(!factoryLobby.patina){
   let g=canvas(640),rand=rng(3511)
   g.drawImage(steel.map.image,0,0,640,640)
   let pixels=g.getImageData(0,0,640,640)
   for(let i=0;i<pixels.data.length;i+=4){
    let p=pixels.data[i],q=pixels.data[i+1],t=rand()-.5,k=q*.877+p*.515+t*23
    pixels.data[i]=k*1.02+28;pixels.data[i+1]=k*.807+16;pixels.data[i+2]=k*.421+8
    if(p>q*1.12){pixels.data[i]=k*.51;pixels.data[i+1]=k*.284;pixels.data[i+2]=k*.118}
   }
   g.putImageData(pixels,0,0)
   let tex=factoryLobby.patina=new T.CanvasTexture(g.canvas)
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.copy(steel.map.repeat);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  }
  aged.map=factoryLobby.patina;aged.metalness=.071;aged.roughness=.847
 }
 let skirt=red.clone();skirt.color.setHex(0x672f22)
 line3(black,[[3.68,3.173,7.972],[3.73,3.123,7.972],[3.842,3.094,7.972],[3.84,3.033,7.972],[3.927,2.965,7.972]],.005)
 line3(black,[[2.327,1.815,7.986],[2.352,1.64,7.986],[2.39,1.578,7.986],[2.351,1.51,7.986],[2.395,1.401,7.986],[2.419,1.241,7.986]],.006)
 const pane=mat(0x7b9b9a,.15,.14);pane.transparent=true;pane.opacity=.177;pane.depthWrite=false
 const pic=(img,X,Y,Z,w,h,tint=0xffffff,noTone=true)=>{
  let tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  let obj=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:tint,map:tex,side:T.DoubleSide,toneMapped:!noTone}),X,Y,Z)
  obj.castShadow=false;return obj
 }
 // Глухие стены и портал главной галереи.
 box(floorMat,6,-.09,10.8,9.36,.18,14.76);box(plaster,6,3.34,10.8,9.36,.18,14.76)
 for(let [cx,cz,w,d] of [[1.41,6.1,.18,5],[1.41,14.4,.18,7.2],[10.59,10.8,.18,14.4],[6,3.51,9.36,.18],[6,18.09,9.36,.18]]){
  wall(wipe,cx,2.335,cz,w,1.83,d);wall(lining,cx,.775,cz,w,1.29,d);wall(skirt,cx,.065,cz,w,.13,d)
  box(steel,cx,1.418,cz,w+.006,.021,d+.006)
 }
 wall(wipe,1.41,2.875,9.7,.18,.75,2.2)
 for(let v of [8.569,10.831])box(steel,1.415,1.255,v,.196,2.51,.057)
 box(steel,1.414,2.524,9.7,.192,.058,2.308)
 for(let v of [7.77,13.37]){
  box(concrete,6,3.108,v,9,.281,.394)
  for(let X of [2.513,9.94]){
   wall(plaster,X,1.515,v,.372,3.034,.434)
   box(wipe,X,2.81,v,.573,.328,.483)
   box(moss,X,.107,v,.424,.214,.477)
   ao(X,.012,v,1.106,1.206)
  }
 }
 for(let i=0;i<3;i++){
  let h=2.573+i*.145
  line3(i===1?rust:plaster,[[1.527,h,8.26],[2.477,h,8.26],[2.925,h,8.187],[3.13,h,7.658],[3.138,h,3.601]],.054)
  for(let v=0;v<4;v++)cyl(steel,3.14,h,4.36+v*.904,.068,.067,root,'z')
 }
 line3(black,[[1.545,.041,9.033],[2.784,.041,9.38],[2.121,.041,9.988],[1.874,.044,9.376],[2.314,.017,8.383],[2.339,.15,8.02],[2.306,1.56,8.029],[2.266,2.76,8.014]],.012)
 // Глубокий откос, рама и наборная мозаика с цветовым пятном на полу.
 const art=lobbyArtwork(),cx=7.24,cy=1.633
 box(steel,cx,cy,3.653,5.227,2.171,.088)
 pic(art,cx,cy,3.711,4.91,1.981)
 for(let s of [-1,1]){
  box(aged,cx+s*2.495,cy,3.749,.084,2.121,.168)
  box(wipe,cx+s*2.62,cy,3.723,.128,2.223,.254)
  box(aged,cx,cy+s*1.024,3.727,5.043,.075,.137)
  box(concrete,cx,cy+s*1.111,3.831,5.383,.111,.486)
 }
 for(let j=-2;j<=2;j++)box(black,cx+j*.822,cy,3.73,.025,1.984,.027)
 box(black,cx,cy,3.739,4.939,.023,.043)
 let bounce=canvas(384,160)
 bounce.filter='blur(14px)';bounce.drawImage(art,18,12,348,136)
 bounce.filter='none';bounce.globalCompositeOperation='destination-in'
 let grad=bounce.createRadialGradient(192,80,0,192,80,198)
 grad.addColorStop(0,'#fff');grad.addColorStop(.91,'#fff0');bounce.fillStyle=grad;bounce.fillRect(0,0,384,160)
 let tint=pic(bounce.canvas,cx,.013,5.312,6.924,3.317);tint.rotation.x=-PI/2;tint.material.transparent=true;tint.material.depthWrite=false;tint.material.blending=T.AdditiveBlending;tint.material.opacity=.322
 wall(moss,cx,.152,3.927,5.583,.304,.581)
 box(road,cx,.308,3.919,5.417,.035,.463)
 for(let j=0;j<76;j++){
  let x=cx-2.671+r()*5.341,h=.145+r()*.166
  let leaf=mesh(new T.SphereGeometry(1,6,5),r()<.67?green:leafy,x,.325+h*.456,3.976+r()*.144)
  leaf.scale.set(.049,h*.5,.044);leaf.rotation.z=r()*1.66-.83
 }
 // Вахта. Старая охра сохранилась на переплётах и торцах.
 let x0=3.396,x1=5.056,z0=6.011,z1=8.251
 wall(wipe,x0,.521,7.131,.087,1.041,2.24);wall(wipe,x1,.521,7.131,.087,1.041,2.24)
 wall(wipe,4.226,.521,z0,1.647,1.041,.094);wall(wipe,4.631,.521,z1,.847,1.041,.094)
 for(let X of [x0,x1]){
  for(let z of [z0,z1]){
   box(aged,X,1.318,z,.122,2.606,.122)
   for(let h of [1.16,1.98,2.288])cyl(rust,X,h,z+.064,.019,.017,root,'z')
  }
  for(let h of [.058,1.045,1.933,2.296,2.606]){
   box(h<1?metal:aged,X,h,7.131,.132,.062,2.335)
  }
  for(let i=1;i<=3;i++)box(aged,X,1.673,z0+i*.56,.071,1.206,.048)
  for(let i=0;i<4;i++){
   if(i!==2||X!==x1)box(pane,X,1.486,z0+.28+i*.56,.009,.827,.533)
   box(pane,X,2.112,z0+.28+i*.56,.009,.313,.533)
  }
  box(aged,X,2.448,7.13,.104,.284,2.211)
 }
 for(let z of [z0,z1]){
  box(aged,4.226,2.444,z,1.773,.344,.121)
  box(aged,4.226,2.278,z,1.751,.078,.151)
  let u=z===z0?4.226:4.628,w=z===z0?1.74:.916
  for(let y of [1.045,1.926])box(aged,u,y,z,w,.061,.125)
  for(let i of [-1,0,1])box(aged,u+w*i*.46,1.678,z,.051,1.224,.075)
  box(pane,u,1.649,z,w-.105,1.165,.016)
 }
 box(aged,4.227,1.148,z1,.092,2.285,.103)
 box(steel,4.231,2.657,7.131,1.902,.091,2.426)
 box(aged,x1,1.047,7.129,.42,.08,2.306)
 box(aged,4.645,1.047,8.287,.994,.089,.223)
 let gate=group(4.181,0,8.33)
 box(wipe,-.385,.549,0,.762,.932,.059,gate)
 for(let h of [.078,1.024])box(steel,-.385,h,0,.803,.051,.077,gate)
 for(let u of [-.761,-.009])box(steel,u,.55,0,.037,.952,.064,gate)
 gate.rotation.y=1.245;batch(gate)
 coll.push([3.916,4.235,8.35,9.08,0,1.04])
 sign('ВАХТА',4.223,2.424,8.317,.813,.214,0,'#e5d9ad','#624531')
 prop('painted_wooden_chair_02',4.007,.003,6.932,.93,1.37)
 prop('cassette_player',4.891,1.091,6.617,.121,1.192)
 // Деревянный настил, стойка и подвесная табличка.
 for(let k=0;k<6;k++)box(floorMat,5.75,.168,7.106+k*.216,1.059,.059,.209)
 for(let x of [5.258,6.242])box(wood,x,.071,7.649,.064,.141,1.345)
 box(floorMat,5.736,.066,8.654,.933,.124,.499)
 cyl(rust,6.372,1.528,7.867,.036,3.052)
 for(let h of [.081,2.154,2.967])cyl(steel,6.372,h,7.867,.059,.081)
 cyl(steel,6.372,.029,7.867,.129,.048)
 const c=canvas(1536,432)
 c.fillStyle='#dbd2bf';c.fillRect(0,0,1536,432);c.fillStyle='#315874'
 c.font='bold 62px Arial'
 ;['СЧАСТЬЕ  МОЕЙ  ЖИЗНИ  СОСТОИТ  В  ТОМ,','ЧТО  НАУКА  И  ЗНАНИЕ  ПОМОГЛИ  МНЕ','СОЗДАТЬ  ПРОТИВОГАЗ,  СПАСШИЙ  МНОГИЕ','ТЫСЯЧИ  НАШИХ  ВОИНОВ.'].forEach((a,j)=>c.fillText(a,61,91+j*92,1408))
 c.font='bold 42px Arial';c.fillText('Н. Д. ЗЕЛИНСКИЙ',1065,372,400)
 for(let i=0;i<3200;i++){c.fillStyle=r()>.32?'#452c1726':'#ffffff31';c.fillRect(r()*1536,r()*432,r()*9,r()*2.4)}
 c.strokeStyle='#613522';c.lineWidth=20;c.strokeRect(6,6,1524,420)
 box(wood,7.018,2.615,7.955,2.927,.848,.084)
 pic(c.canvas,7.018,2.615,8.001,2.881,.808,0xd6d8d6)
 // Дальняя часть вестибюля, разбросанные листы и старые шкафы.
 for(let z of [5.61,10.88,15.33]){
  prop('painted_wooden_bench',9.95,0,z,.817,-PI/2)
  coll.push([9.638,10.265,z-.98,z+.98,0,.79])
  ao(9.932,.013,z,1.59,2.954)
 }
 for(let i=0;i<6;i++){
  let u=2.183+i*.633
  wall(steel,u,1.02,17.449,.614,2.04,.741);box(metal,u,1.061,17.061,.546,1.889,.043)
  for(let j=0;j<5;j++)box(black,u,1.681+.05*j,17.032,.339,.022,.026)
  box(black,u+.192,1.107,17.01,.041,.133,.051)
 }
 sign('РАЗДЕВАЛКА   /   Б',3.73,2.423,17.961,1.956,.383,PI)
 for(let j=0;j<31;j++){
  let u=2+r()*7,v=8.65+r()*7.757
  box(r()<.7?wipe:wood,u,.012+r()*.013,v,.104+r()*.146,.008,.143+r()*.189).rotation.y=r()*PI
 }
 loot(uid+'-30',7.537,16.942,6,1)
 loot(uid+'-31',2.61,12.477,7,0)
 ao(4.281,.011,7.135,3.569,4.107)
 lamp(6.028,3.058,9.546,16.9,0xffdeb9)
 let l=new T.PointLight(0xb5d7fe,12.3,10);l.position.set(7.147,1.88,4.916);root.add(l)
}


// Second-floor stockroom. Fixed geometry and instance colours keep the same inventory across visits.
function factoryWarehouse(uid){
 const pine=factoryWarehouse.pine??=wood.clone();pine.color.setRGB(5.6,4.1,1.85);
 const dirs=[-1,1],rngW=rng(819283+uid),hi=cfg.quality>1
 const [ochre,graphite,oxide,redFloor,patina,alum,stamp,cream,bulb,daylight]=factoryWarehouse.finishes??=[
   mat(0xb56c23,.12,.74),mat(0x272523,.4,.68),mat(0x6e3c26,.35,.78),mat(0x672e2a,.06,.92),
   mat(0x2b7171,.19,.76),mat(0x9d9b8e,.45,.62),mat(0x373426,.14,.7),mat(0xbdb099,.08,.79),
   new T.MeshStandardMaterial({color:0xe6eee6,emissive:0xc1ebed,emissiveIntensity:1.31}),
   new T.MeshStandardMaterial({color:0xdaebf4,emissive:0xaacaec,emissiveIntensity:.88})]
 const B=(m,x,y,z,w,h,d)=>box(m,x,y,z,w,h,d)
 const block=(x,z,w,d,h)=>coll.push([x-w/2,x+w/2,z-d/2,z+d/2,0,h])
 const dust=[]
 const stainAt=(x,z,w,d,y=.013)=>dust.push([x,y,z,rngW()*.21,w,1,d])
 // The corridor runs along the western wall. Leave a 2200 mm opening under its lintel.
 B(floorMat,6,-.093,10.8,9.18,.186,14.58)
 B(concrete,6,3.34,10.8,9.36,.18,14.76)
 function side(x,z,len){
   wall(plaster,x,1.625,z,.18,3.25,len)
   B(paint,x,.71,z,.188,1.42,len+.004);B(redFloor,x,.065,z,.199,.13,len+.008)
 }
 side(1.41,6.055,5.09);side(1.41,14.445,7.29);side(10.59,10.8,14.58)
 B(plaster,1.41,2.875,9.7,.18,.75,2.2)
 B(steel,1.41,2.523,9.7,.226,.046,2.341)
 for(let q of dirs){
   B(steel,1.41,1.26,9.7+q*1.131,.226,2.52,.062)
   let z=10.8+q*7.29
   wall(plaster,6,1.625,z,9.36,3.25,.18)
   B(paint,6,.71,z,9.188,1.42,.193);B(redFloor,6,.065,z,9.199,.13,.203)
 }
 for(let z of [6.314,11.891,15.932]){
   B(concrete,6,3.108,z,9,.284,.374)
   for(let x of [3.484,8.863]){
     wall(plaster,x,1.577,z,.355,3.154,.364)
     B(paint,x,.794,z,.372,1.588,.383)
     B(moss,x,.092,z,.385,.184,.394)
     B(concrete,x,2.933,z,.568,.218,.512)
     stainAt(x,z,1.8,1.551)
   }
 }
 for(let z of [5.87,11.067,14.883]){
   for(let j=0;j<3;j++)cyl(j===2?rust:steel,6,3.079-j*.115,z,.041,9,root,'x')
   for(let x of [2.61,4.97,7.41,9.75])B(graphite,x,3.019,z,.052,.461,.107)
 }
 for(let x of [2.321,9.515]){
   cyl(steel,x,2.781,10.8,.084,14.34,root,'z')
   for(let j=0;j<7;j++)cyl(oxide,x,2.781,4.84+j*1.978,.104,.056,root,'z')
 }
 function pendant(u,f,on){
   for(let s of dirs)cyl(graphite,u+s*.491,3.067,f,.007,.347)
   B(steel,u,2.868,f,1.371,.077,.299)
   for(let s of dirs){
     B(alum,u+s*.634,2.804,f,.057,.117,.226)
     cyl(on?bulb:alum,u,2.801,f+s*.062,.026,1.237,root,'x')
   }
 }
 pendant(5.44,9.957,true);pendant(5.44,5.157,false);pendant(5.44,14.223,true)
 let key=new T.PointLight(0xdcf1ff,12.2,6.84,1.8),fill=new T.PointLight(0xffe6c9,11.8,9.74,1.72)
 key.position.set(5.324,2.79,10.453);fill.position.set(8.135,2.68,8.866);root.add(key,fill)
 // Stained high windows, mismatched panes, deep mullions and metal guards.
 for(let z of [5.838,9.23,13.346,16.411]){
   B(graphite,10.453,2.261,z,.103,1.43,2.481)
   for(let j=0;j<5;j++)for(let i=0;i<2;i++)B(rngW()<.28?steel:daylight,10.383,1.917+i*.679,z-.956+j*.478,.046,.624,.424)
   B(concrete,10.368,1.521,z,.256,.072,2.536)
   for(let q of dirs)B(steel,10.331,2.207,z+q*.601,.044,.071,1.189)
 }
 // Aged enamel. Dark specks, scratches, rolling seam and production stencil are shared by every instance.
 if(!factoryWarehouse.enamel){
   const c=canvas(768,384),random=rng(55341)
   c.fillStyle='#e5e2de';c.fillRect(0,0,768,384)
   for(let t=0;t<240;t++){
     let u=random()*768,v=random()*384
     for(let j=0;j<18;j++){
       c.fillStyle=j%2?'#7243264d':'#41332849'
       c.fillRect(u+=random()*7-3.5,v+=random()*7-3,random()*6,random()*5)
     }
   }
   for(let j=0;j<9000;j++){c.fillStyle=j%2?'#1e140d37':'#fff8ed59';c.fillRect(random()*768,random()*384,random()*2,.4+random()**9*7)}
   for(let j=0;j<66;j++){c.lineWidth=.5+random();c.strokeStyle=j%2?'#efedea94':'#573d29a1';let u=random()*768,v=random()*384;c.beginPath();c.moveTo(u,v);c.lineTo(u+random()*28,v+random()*6-3);c.stroke()}
   c.fillStyle='#473123b9';c.fillRect(3,0,2,384);c.fillStyle='#21251dbd';c.font='bold 25px monospace'
   c.fillText('ФП   82–04',336,166);c.font='bold 14px monospace';c.fillText('№  4 0 7 6    •    1',327,185)
   c.strokeStyle='#242622bb';c.lineWidth=2;c.strokeRect(317,137,185,56)
   let tx=new T.CanvasTexture(c.canvas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
   factoryWarehouse.enamel=new T.MeshStandardMaterial({map:tx,metalness:.26,roughness:.62,vertexColors:true,side:T.DoubleSide})
 }
 // Rolled rims and the aperture are part of one lathed mesh. Inner stock uses a cheaper profile.
 const catalog=[0xe5e5dc,0xabb14e,0x9c4840,0xe77627,0x854e44,0x849047,0x44b4c1,0xd6ad6d,0xba9231,0x6e5a4b]
 const cans=[[],[]]
 function can(x,y,z,t,lying=false,turn=rngW()*6.28,front=true,scale=1){
   let col=new T.Color(catalog[t]).multiplyScalar(.78+rngW()*.35)
   let obj=new T.Object3D()
   obj.rotation.order='YXZ';obj.rotation.set(lying?Math.PI/2:0,turn,lying?rngW()*6.28:0,'YXZ')
   obj.position.set(x,y+scale*(lying?.099:.138),z);obj.scale.setScalar(scale);obj.updateMatrix()
   cans[front?0:1].push([obj.matrix,col])
 }
 function drum(high){
   let profile=[[.001,-.137,.31],[.092,-.137,.41],[.099,-.131,.82],[.099,-.124,1.19],[.092,-.119,.53]]
   for(let j=0;j<8;j++){
     let y=-.112+.025*j
     if(high)profile.push([.092,y,.51],[.098,y+.007,.93],[.098,y+.015,1.16],[.092,y+.021,.67])
     else profile.push([.095,y,.56],[.095,y+.013,1.04])
   }
   profile.push([.092,.088,.53],[.099,.093,.98],[.099,.1,1.22],[.094,.107,.92],[.076,.109,.87],[.054,.105,.59],[.042,.109,.85],[.035,.114,1.05],[.034,.131,.69],[.037,.134,1.12],[.035,.138,.92],[.026,.138,.55],[.024,.132,.17],[.024,.091,.062],[.001,.09,.03])
   let n=high?(hi?18:12):10,g=new T.LatheGeometry(profile.map(([rad,y])=>new T.Vector2(rad,y)),n),colors=[]
   for(let i=0;i<g.attributes.position.count;i++){
     let [rad,y,s]=profile[i%profile.length],theta=Math.floor(i/profile.length)/n*6.283
     colors.push(s,s*.989,s*.963)
     if(y>.1)g.attributes.uv.setXY(i,.5+rad*4.94*Math.sin(theta),.78+rad*1.92*Math.cos(theta))
     else g.attributes.uv.setY(i,(y+.138)*3.47)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   return g
 }
 function flush(){
   for(let i=0;i<2;i++){
     const set=cans[i];if(!set.length)continue
     const m=new T.InstancedMesh(drum(i===0),factoryWarehouse.enamel,set.length)
     set.forEach(([tr,c],j)=>{m.setMatrixAt(j,tr);m.setColorAt(j,c)})
     m.castShadow=false;m.receiveShadow=true;root.add(m)
   }
   let g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);repeated(g,aoMat,dust,false)
 }
 function pallet(x,z,w,d){
   for(let j=-1;j<=1;j++){
     B(wood,x+j*(w*.5-.089),.014,z,.164,.028,d)
     for(let k=-1;k<=1;k++)B(wood,x+j*(w*.5-.089),.062,z+k*(d*.5-.09),.131,.068,.154)
     B(wood,x,.111,z+j*(d*.5-.09),w,.03,.164)
   }
   let n=Math.floor(w/.151)
   for(let j=0;j<n;j++)B(wood,x-w*.5+(j+.5)*w/n,.144,z,w/n-.029,.036,d)
   stainAt(x,z,w*1.86,d*1.93)
 }
 function crate(x,y,z,open=false,marked=false){
   let w=1.196,d=.728,h=.642
   B(pine,x,y+.044,z,w,.083,d)
   for(let s of dirs){
     B(pine,x+s*.558,y+.317,z,.076,.619,d)
     for(let j=0;j<4;j++)B(pine,x,y+.08+j*.155,z+s*.332,w,.151,.064)
     for(let q of dirs){
       B(pine,x+q*.441,y+.317,z+s*.387,.117,.624,.067)
       B(steel,x+q*.473,y+.319,z+s*.421,.038,.59,.009)
       for(let a of [.077,.561])cyl(chrome,x+.471*q,y+a,z+.429*s,.013,.013,root,'z')
     }
     B(steel,x+.617*s,y+.408,z,.042,.051,.266)
   }
   if(!open){
     for(let j=0;j<5;j++)B(pine,x,y+.63,z-.296+j*.148,w,.026,.142)
     for(let s of dirs)B(steel,x+s*.474,y+.646,z,.039,.009,.842)
   }else{
     for(let i=-2;i<=2;i++)can(x+i*.195,y+.092,z,2,false,0,false)
     for(let s of dirs)B(pine,x+s*.444,y+.683,z+.034,.087,.043,.947).rotation.x=.081*s
   }
   if(marked)sign('№ 4076   /   ГО',x,y+.334,z+.372,.424,.142,0,'#564633','#d4caa6')
   if(!y)stainAt(x,z,2.16,1.52)
   block(x,z,1.234,.791,y+h)
 }

 // Main island, ascending from linseed-red stock to silver and brass lots.
 pallet(5.558,8.643,1.936,1.758);block(5.558,8.643,1.942,1.759,1.623)
 function carton(x,z,w,d,y){
   B(pine,x,y+.009,z,w,.018,d)
   B(oxide,x,y+.01,z+d*.5,.998*w,.021,.007)
 }
 for(let level=0;level<2;level++)for(let row=0;row<8;row++)for(let col=0;col<9;col++){
   let a=4.721+.208*col,b=7.912+.209*row
   if(row>0&&row<7&&col>0&&col<8)continue
   can(a,.162+.276*level,b,row===7||col===8?4:col<3?5:1,false,rngW()*6.28,row===7||col===0)
 }
 carton(5.558,8.643,1.94,1.76,.714)
 for(let j=0;j<3;j++){
   if(j>0)carton(5.157,8.694,1.068,1.485,.732+.294*j-.018)
   for(let row=0;row<7;row++)for(let col=0;col<5;col++){
     if(j<2&&row&&row<6&&col&&col<4)continue
     let x=4.742+.208*col+rngW()*.004,z=8.061+row*.21
     can(x,.732+.294*j,z,row<2?7:col<3?0:(row+j)%3?7:0,false,rngW()*6.28,row===6||col===0||j===2)
   }
 }
 for(let j=0;j<2;j++){
   if(j)carton(6.113,8.462,.833,1.319,1.008)
   for(let row=0;row<6;row++)for(let col=0;col<4;col++){
     let a=5.802+.208*col,b=7.956+.208*row
     if(j===1&&row===5&&col>1)continue
     can(a,.732+j*.294,b,row<3?1:col>2?7:1,false,rngW()*6.28,j===1||row===5)
   }
 }
 for(let i=0;i<3;i++)can(5.826+.205*i,.732,9.312,4)
 for(let x of [4.98,5.276])for(let j=0;j<3;j++)can(x,1.596,8.343+j*.207,9,true,-1.57)
 carton(6.106,8.389,.786,1.062,1.302)
 for(let j=0;j<3;j++)can(5.981,1.32,8.13+j*.205,6,true,1.58)
 for(let j=0;j<2;j++)can(5.981,1.493,8.233+j*.205,6,true,1.58)
 B(pine,5.981,1.413,8.002,.34,.148,.053);B(pine,5.981,1.413,8.675,.34,.148,.053)
 B(pine,6.323,1.355,8.334,.224,.074,.488).rotation.y=-.29
 // Spilled cylinders in front, including a short fallen pyramid.
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   if(j===2&&i>3)continue
   can(4.64+i*.216,.006,9.671+j*.219,i<3?5:i<5?3:9)
 }
 for(let j=0;j<3;j++)can(4.743+j*.217,.282,9.69,5,true,.15)
 for(let j=0;j<2;j++)can(4.852+j*.217,.451,9.69,5,true,.15)
 for(let j=0;j<6;j++)can(6.075+j*.086,0,9.652+j*.204,j<4?3:9,j>3,j===5?-.14:1.479)
 can(5.663,.013,10.359,3,true,.713);can(4.71,0,10.488,9,true,.887)
 stainAt(5.197,9.825,2.57,1.462);stainAt(6.325,10.017,1.29,2.25)
 block(5.104,9.77,1.213,.543,.609)
 // Right-hand pallet in the reference has a second deck and a few missing stacks.
 pallet(8.327,9.583,1.731,1.314);block(8.327,9.583,1.731,1.314,.824)
 for(let level=0;level<2;level++){
   if(level)carton(8.327,9.583,1.754,1.342,.438)
   for(let j=0;j<6;j++)for(let i=0;i<8;i++){
     if(!level&&i&&i<7&&j&&j<5)continue
     if(level&&j===5&&i>5)continue
     can(7.598+.208*i,.162+.294*level,9.059+j*.209,!level&&i<2?3:2,false,rngW()*6.28,level||i===0||j===5)
   }
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++)can(7.809+.208*i,.732,9.061+j*.209,4)
 crate(7.969,0,8.353,false,true);crate(7.969,.651,8.353,true,true)
 crate(8.654,0,7.388);crate(8.654,.651,7.388,false,true)
 crate(6.916,0,6.884,true,true);crate(7.696,0,5.737,false,true)
 function beam(m,x1,y1,z1,x2,y2,z2,w,d){
   let a=new V(x1,y1,z1),b=new V(x2,y2,z2),center=a.clone().lerp(b,.5)
   let plank=B(m,center.x,center.y,center.z,w,d,a.distanceTo(b))
   plank.quaternion.setFromUnitVectors(new V(0,0,1),b.sub(a).normalize())
 }
 beam(pine,7.954,1.301,8.06,7.397,2.728,7.463,.043,.027)
 beam(pine,8.223,1.267,8.131,7.226,2.318,9.451,.021,.044)
 beam(pine,7.061,.046,9.04,7.547,1.463,8.233,.073,.042)
 beam(pine,7.152,.045,8.872,8.203,1.473,8.004,.095,.033)
 beam(pine,7.236,.063,9.022,7.904,1.532,8.288,.063,.038)
 beam(pine,7.858,1.38,8.282,8.873,1.351,7.64,.177,.055)
 beam(concrete,6.743,.043,9.348,7.14,.128,11.614,.256,.085)
 beam(floorMat,5.975,.024,11.573,7.441,.225,11.643,.168,.068)
 beam(rust,7.009,.042,8.967,6.813,.092,10.38,.105,.037)
 for(let i=0;i<3;i++)can(3.119+.241*i,.003,8.083,8)
 can(3.144,.003,8.322,8,true,1.599);can(3.606,.003,8.361,1,true,1.715)
 stainAt(3.435,8.201,1.946,1.104)
 // Braced shelving, stock bins and lost packages along the rear walls
 function rack(x,z,orientation,index){
   let g=group(x,0,z),b=(m,u,h,f,W,H,D)=>box(m,u,h,f,W,H,D,g)
   g.rotation.y=orientation
   for(let s of dirs)for(let t of dirs){
     b(steel,s*1.411,1.281,t*.367,.067,2.558,.061)
     b(oxide,s*1.411,.056,t*.367,.143,.102,.134)
   }
   for(let s of dirs)b(steel,0,1.327,s*.311,3.484,.064,.034).rotation.z=s*.631
   for(let j=0;j<4;j++){
     let h=.209+j*.649
     b(wood,0,h,0,2.791,.074,.707)
     b(patina,0,h,.363,2.859,.08,.056)
     for(let i=0;i<5;i++){
       if(rngW()<.317)continue
       let u=-1.117+i*.555,H=.183+.306*rngW()
       b((i+j+index)%3===0?steel:wood,u,h+.042+H/2,0,.497,H,.53)
       for(let q of dirs)b(oxide,u+.178*q,h+.042+H/2,.273,.026,H+.006,.014)
       if(rngW()<.69)b(cream,u,h+.034+H/2,.272,.187,.095,.01)
     }
   }
   g.updateWorldMatrix(true,true);for(let m of [...g.children])root.attach(m);g.removeFromParent()
   block(x,z,orientation===0?2.95:.841,orientation===0?.84:2.95,2.54)
   stainAt(x,z,orientation===0?4.413:1.751,orientation===0?1.514:4.415)
 }
 rack(3.326,4.21,0,0);rack(6.35,4.21,0,1);rack(9.972,5.607,-PI/2,2);rack(2.052,6.263,PI/2,3)
 rack(2.04,12.851,PI/2,4);rack(9.973,15.835,-PI/2,5)
 crate(4.217,0,14.611,false,true);crate(4.214,.651,14.612,false,true);crate(5.477,0,14.675,true,false)
 crate(8.055,0,13.741,false,false);crate(8.056,.651,13.749,true,true);crate(7.661,0,14.693)
 pallet(6.123,16.867,1.56,1.091);block(6.123,16.867,1.561,1.09,.49)
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)can(5.548+i*.212,.162,16.554+j*.209,j?7:6,false,rngW()*6.28,false)
 // Actual pickup chests use the same authoritative keyspace as the other floors.
 for(let [k,x,z,i,q] of [[30,5.527,5.426,1,1],[31,9.708,11.587,5,1],[32,3.017,16.949,2,1],[33,6.733,13.455,1,2]]){
   loot(uid+'-'+k,x,z,i,q);stainAt(x,z,1.987,1.399)
 }
 sign('ФИЛЬТРЫ   •   02',6,2.79,3.724,2.716,.449,0,'#ffdfac','#35423d')
 sign('СКЛАД   02',1.528,2.794,9.693,1.371,.361,PI/2,'#cfc3a2','#243f3e')
 // Mixed plaster fragments, wood splinters and corroded metal sheets.
 for(let [x,z] of [[4.277,9.881],[6.484,10.482],[7.234,11.181],[3.395,7.819],[8.106,7.318],[7.776,14.54],[4.127,13.113],[2.361,15.237],[5.393,5.683]]){
   for(let j=0;j<(hi?24:10);j++){
     let m=[moss,plaster,concrete,oxide,brick][Math.floor(rngW()*5)],R=.011+.048*rngW()**2
     let piece=mesh(new T.DodecahedronGeometry(R,0),m,x+rngW()*1.713-.857,.28*R,z+rngW()*1.334-.668)
     piece.scale.set(1,.27,.46+.361*rngW());piece.rotation.y=rngW()*6
   }
   for(let j=0;j<5;j++)B(j===2?rust:wood,x+rngW()-.4,.006+.002*j,z+rngW()-.5,.021+rngW()*.036,.011,.132+rngW()*.357).rotation.y=rngW()*5
 }
 for(let i=0;i<5;i++)B(i%2?rust:wood,5.388+.219*i,.006+i*.003,9.992+i*.098,.525,.014,.337).rotation.y=rngW()-.5
 flush()
}

function legacyBunker(id,menu=false){
 let type=(id-1)%6,r=rng(state.seed+id*997),m=type>=2&&type<=4?rust:steel
 room(18,24,type===3?road:concrete,concrete)
 for(let s of [-1,1]){
 for(let i=0;i<3;i++){let pos=-8+i*8;wall(concrete,s*2.55,1.5,pos-1.35,.24,3,5.3);wall(concrete,s*2.55,1.5,pos+3.5,.24,3,1)
 sign((s<0?['МЕДПУНКТ','СКЛАД','ЗАЛ']:['ФВУ','ДИЗЕЛЬ','РЕЗЕРВ'])[i],s*2.41,2,pos+.43,1.2,.32,-s*PI/2)
 if(i<2)wall(concrete,5.8*s,1.5,pos+4,6.4,3,.2)
 let X=s*6.4,Z=pos-1.7
 let index=Math.floor(r()*14);if(i===0&&s<0)index=id>25?4:Math.floor(r()*5)
 loot(id+'-'+(i*2+(s+1)/2),X+r()-.5,Z,index,Math.min(4,Math.floor(r()*2)+(type===5?0:Math.floor(type*.8))))
 if(s<0&&i!==1){for(let k=0;k<2;k++){let a=-5-k*2.3;for(let u of [-1,1])for(let v of [-1,1])cyl(m,a+u*.48,1,pos+1.47+v*1,.03,2);for(let h of [.48,1.45]){wall(steel,a,h,pos+1.47,1,.07,2);box(i?green:white,a,h+.09,pos+1.47,.93,.12,1.93)}}}
 else if(s<0){shelf(-6,2.5);for(let j=0;j<12;j++)model(j%4,-6.5+j%3*.53,.11+Math.floor(j/3)*.46,2.5)}
 else if(i===0)vent(5,-11.5)
 else for(let k=0;k<3;k++){let a=4.4+k*1.63;cyl(i===1?green:paint,a,1.19,pos+2,.6,2.38);for(let h of [.15,1.92,2.31])cyl(m,a,h,pos+2,.63,.09);wheel(a,1.4,pos+2.7,.21)}
 }
 for(let h of [.46,2.64]){cyl(m,s*2.19,h,0,.083,24,root,'z');for(let i=-11;i<12;i+=2)cyl(chrome,s*2.19,h,i,.11,.08,root,'z')}
 for(let i=-10;i<12;i+=8)box(paint,s*2.41,.66,i,.06,1.32,1.95)
 }
 for(let j of [-9,0,8])lamp(0,2.88,j,type===3?1:8,j===0?0x99ddee:0xffbd75)
 box(concrete,0,2.81,-7,5,.38,.3);for(let s of [-1,1]){wall(concrete,s*1.82,1.5,-7,1.45,3,.36);box(paint,s*1.82,.64,-6.8,1.42,1.28,.05)}

 hatch(0,-6.8,menu?null:id+'-8');sign('УБЕЖИЩЕ   № '+id,0,2.819,-6.59,2.02,.29)
 for(let i=0;i<3;i++){cyl(m,-1.94+i*.245,1.5,-6.53,.084,3);for(let h of [.42,1.98])cyl(chrome,-1.94+i*.245,h,-6.53,.112,.076)}
 wheel(-1.7,1.35,-6.27,.23)
 if(menu){vent(1.94,-6.13);table(-1.26,-4.66);model(1,-.85,.835,-4.55);model(0,-1.34,.835,-4.48);lamp(-1.74,2.77,-5.6,8)}
 if(type===4)box(water,0,.31,0,18,.015,24)
 sign('↑   НА ПОВЕРХНОСТЬ',0,1.8,11.86,2.5,.42,PI)
 act(0,11.55,'Вернуться на поверхность',back,3)
 act(0,-10.8,'Выход через тамбур',back,2)
}
const isResidential=()=>zone>=1000,onRoof=()=>isResidential()&&zone%20===0
const floorCount=a=>a.k==='home'?4:a.id
function residentialCode(a,n){return 1000+world.findIndex(q=>q.k===a.k&&q.X===a.X&&q.Z===a.Z)*20+n}
function residence(){return world[Math.floor((zone-1000)/20)]}
function eyeOffset(){
 if(zone===93)return roofHeight
 if(!onRoof())return 0
 let a=residence();return a.k==='home'?12.738:a.id*3.1+.397
}
function enterFloor(a,floor){go(residentialCode(a,clamp(floor,1,floorCount(a))),0,3,0)}
function enterRoof(a){go(residentialCode(a,0),a.X,a.Z+4.23,PI);pitch=-.036}
function streetReturn(a){go(1,a.X,a.Z+a.d/2+4,PI)}
function residentialRoof(){
 let a=residence(),{X,Z,w,d,k}=a,h=eyeOffset(),home=k==='home',halfDepth=home?1.54:2.205
 outside();coll=[];acts=[];scene.fog.density=Math.min(.0085,scene.fog.density)
 let zoneRoof=group(X,h,Z)
 function rect(u,v,W,D){coll.push([X+u-W/2,X+u+W/2,Z+v-D/2,Z+v+D/2,-.1,4])}
 function B(m,u,v,f,W,H,D){return box(m,u,v,f,W,H,D,zoneRoof)}
 function post(u,v,r,H){cyl(railDark,u,H*.5,v,r,H,zoneRoof)}
 rect(0,0,4.79,halfDepth*2+.1)
 B(blackTrim,0,.89,halfDepth+.063,1.25,1.786,.088)
 B(steel,0,.864,halfDepth+.118,1.121,1.729,.034)
 for(let s of [-1,1]){
 B(railGrey,s*.588,.881,halfDepth+.154,.074,1.751,.072)
 for(let j of [.32,1.427])cyl(rust,s*.556,j,halfDepth+.214,.038,.153,zoneRoof)
 for(let j of [1,2,3])B(blackTrim,0,.199+j*.055,halfDepth+.146,.664,.032,.022)
 rect(s*(w/2-.16),0,.18,d);rect(0,s*(d/2-.16),w,.18)
 B(concrete,s*(w/2-.16),.125,0,.233,.25,d)
 B(concrete,0,.125,s*(d/2-.16),w,.25,.233)
 for(let v of [.536,1.033]){
 cyl(railDark,0,v,s*(d/2-.16),.032,w-.17,zoneRoof,'x')
 cyl(railDark,s*(w/2-.16),v,0,.032,d-.26,zoneRoof,'z')
 }
 for(let j=0;j<=10;j++)post((w-.31)*(j/10-.5),s*(d/2-.16),.022,1.062)
 for(let j=1;j<8;j++)post(s*(w/2-.16),(d-.31)*(j/8-.5),.022,1.062)
 let u=home?s*4.53:s*w*.29,v=home?-1:s*d*.22
 rect(u,v,1.42,1.03)
 for(let j=0;j<5;j++)B(railDark,u,.71+j*.075,v+.401,.617,.042,.045)
 B(steel,u,.871,v+.418,.055,.447,.067)
 }
 B(chrome,.357,.926,halfDepth+.184,.241,.043,.086)
 sign('↓  В ПОДЪЕЗД',0,1.338,halfDepth+.15,.918,.237,0,'#f7f3d2','#2e4638',zoneRoof)
 act(X,Z+halfDepth+.3,'Вернуться в подъезд',()=>enterFloor(a,floorCount(a)),2.78)
 let angle=rng(651+X*31+Z)()*.44
 post(-2.92,-1.32,.037,3.124)
 for(let i=0;i<4;i++)B(railGrey,-2.92,2.91-i*.206,-1.32,1.772-i*.167,.029,.038).rotation.y=angle
 line3(blackTrim,[[-2.92,2.42,-1.33],[-2.81,1.037,-1.26],[-2.45,.068,-1.18],[-1.842,.136,-1.03]],.018,zoneRoof)
 batch(zoneRoof)
 sun.position.y+=h;sun.target.position.y=h
}
function blockEntrance(a){
 housing(a)
 act(a.X,a.Z+a.d/2+1.66,'Войти в подъезд · '+a.id+' эт.',()=>enterFloor(a,1),3.68)
}
function moscowTour(){
 city=1;plan()
 const list=world.filter(a=>a.k==='block'&&a.X<105&&a.Z<50&&a.id>=4)
 const score=a=>Math.hypot(a.X-62,a.Z+2)-a.id*.94
 let a=list.sort((a,b)=>score(a)-score(b))[0]
 enterRoof(a);yaw=Math.atan2(x-113,z-58);pitch=.33
}

function stairwell(a,floor){
 const levels=a.k==='home'?4:a.id,first=floor===1,top=floor===levels
 let r=rng(Math.abs(a.X*473+a.Z*19)+floor),rngWindow=rng(851+city*43)
 const [rail,iron,stone,redOx,enamel,maroon,lightSteel,doorBlue,brass,light]=stairwell.mats??=[
  mat(0x46312a,.23,.46),mat(0x3b4543,.41,.42),mat(0xafa69a),mat(0x65302a),mat(0x9ca996,.23,.48),mat(0x5a332a,.34,.5),mat(0xb8bbbb,.6,.32),mat(0x334e57,.42,.44),mat(0xb89655,.44,.32),new T.MeshBasicMaterial({color:0xd5f0ff})]
 const bottom=city?clinic:paint
 ambient.intensity=.91;scene.environmentIntensity=.146;scene.fog.density=.014*cfg.fog
 // Отделка подъезда и проёмы.
 box(floorMat,0,-.11,2.1,9,.22,5.6)
 box(plaster,0,3,2.1,9,.2,5.6)
 for(let i=0;i<8;i++)box(iron,0,.001,-.7+i*.796,9,.002,.009)
 for(let i=-5;i<6;i++)box(iron,i*.795,.001,2.1,.009,.002,5.57)
 function surface(u,z,w,d){
  wall(plaster,u,2.14,z,w,1.52,d)
  wall(bottom,u,.749,z,w,1.265,d)
  wall(redOx,u,.062,z,w,.124,d)
  box(iron,u,1.379,z,w+.007,.021,d+.007)
 }
 surface(0,4.97,9.24,.148)
 for(let s of [-1,1])surface(s*4.58,2.099,.156,5.6)
 surface(3.014,-.771,2.998,.142)
 surface(1.206,-.771,.715,.142);surface(-.692,-.771,.694,.142)
 wall(plaster,.263,2.586,-.765,1.216,.661,.127)
 coll.push([-4.53,1.39,-5.5,-.679,-4,7])
 // Рассеянный дневной свет и дальняя застройка в окне.
 let c=canvas(768,512),skyTone=c.createLinearGradient(0,0,0,520)
 skyTone.addColorStop(0,'#a9c6df');skyTone.addColorStop(.57,'#fbfff1');skyTone.addColorStop(1,'#b0b6aa')
 c.fillStyle=skyTone;c.fillRect(0,0,768,512)
 for(let i=0;i<6;i++){
  let u=-20+i*139,v=110+Math.floor(rngWindow()*5)*28+18*floor
  c.fillStyle=i%2?'#a5a7a3':'#acb6ba';c.fillRect(u,v,131,523)
  for(let j=0;j<15;j++)for(let k=0;k<5;k++){c.fillStyle=rngWindow()<.7?'#747f86':'#849296';c.fillRect(u+8+24*k,v+9+j*27,15,16)}
 }
 for(let i=0;i<150;i++){
  c.fillStyle=rngWindow()<.5?'#64714a78':'#9aaa6066';c.beginPath();c.arc(rngWindow()*740,410+floor*47+rngWindow()*84-126*Math.sin(i*.15),8+rngWindow()*27,0,PI*2);c.fill()
 }
 let tex=new T.CanvasTexture(c.canvas);tex.colorSpace=T.SRGBColorSpace
 let skyPane=new T.MeshBasicMaterial({map:tex,toneMapped:false})
 function panes(X,Y,Z,W,H,rot=0){
  let g=group(X,Y,Z);g.rotation.y=rot
  mesh(new T.PlaneGeometry(W,H),skyPane,0,0,.048,g).castShadow=false
  for(let i=-2;i<=2;i++)box(white,W*i/4,0,.079,i===0?.091:.054,H+.064,.091,g)
  for(let i of [-.5,.233,.5])box(white,0,H*i,.087,W+.091,.066,.092,g)
  box(plaster,0,-H/2-.083,.106,W+.251,.124,.339,g)
  for(let i of [-1,1])box(concrete,i*(W/2+.068),0,.024,.077,H+.162,.112,g)
  batch(g)
 }
 if(!first)panes(0,1.727,4.887,2.789,1.797,PI)
 box(concrete,-2.765,1.67,-4.973,3.55,9.68,.164)
 for(let side of [-1,1])box(flaky,-2.744+side*1.827,1.66,-2.823,.164,9.68,4.261)
 box(concrete,-2.74,6.034,-2.798,3.58,.196,4.24)
 for(let k of [-1,1]){
  let h=k*1.55
  if(k<0&&first)continue
  box(floorMat,-2.749,h-.105,-4.14,3.538,.21,1.497)
  panes(-2.758,h+1.711,-4.864,2.627,1.69)
  for(let i=0;i<13;i++)soft(white,-3.408+i*.108,h+.389,-4.66,.086,.568,.153,.022)
  for(let j of [.162,.606])cyl(iron,-2.798,h+j,-4.666,.026,3.28,root,'x')
 }
 function flight(X,level,dir){
  const ux=X>-2.7?X-.747:X+.747
  for(let j=0;j<9;j++){
   let v=level+dir*(j+.5)*1.55/9,d=-.7-.3*(j+.5)
   box(concrete,X,v-.139,d,1.667,.278,.306)
   box(iron,X,v-.012,d+.121,.001+1.654,.026,.041)
   for(let i=0;i<2;i++)cyl(iron,ux,v+.435,d+i*.15,.015,.901)
  }
  for(let hh of [.179,.903])line3(hh>.8?rail:iron,[[ux,level+hh,-.633],[ux,level+hh+dir*1.55,-3.428]],hh>.8?.042:.021)
  box(plaster,X,level+dir*.775-.2,-2.05,1.65,.169,3.125).rotation.x=Math.atan(dir*1.55/2.7)
 }
 flight(-1.862,0,1);flight(-3.627,3.1,-1)
 if(!first){flight(-3.627,0,-1);flight(-1.862,-3.1,1)}
 else{
  box(concrete,-3.641,-.109,-2.828,1.684,.216,4.25)
  box(bottom,-3.642,1.26,-2.028,1.683,2.521,.122)
  box(steel,-3.643,1.002,-1.924,1.062,1.997,.085)
  sign('ТЕХНИЧЕСКАЯ',-3.638,1.514,-1.871,.894,.199)
  for(let k=0;k<7;k++)box(iron,-3.644,.265+k*.049,-1.857,.581,.021,.041)
  cyl(chrome,-3.268,1.084,-1.84,.053,.087,root,'z')
  box(iron,-2.83,1.23,-1.369,.087,2.46,1.292)
 }
 // Продолжение видимых площадок над и под текущим пролётом.
 for(let dir of [-1,1]){
  if(dir<0&&first)continue
  let v=3.1*dir
  box(plaster,0,v+1.44,4.974,9.18,3.09,.166)
  box(bottom,0,v+.726,4.88,9,1.441,.055)
  box(redOx,0,v+.047,4.834,9,.093,.046)
  for(let side of [-1,1])box(plaster,side*4.574,v+1.44,2.1,.162,3.089,5.79)
  if(dir>0)box(plaster,0,v+2.984,2.1,9,.18,5.62)
  if(dir<0)box(floorMat,0,v-.11,2.1,9,.22,5.6)
  if(floor+dir===1){
   box(iron,0,v+1.111,4.822,1.878,2.22,.115)
   for(let side of [-1,1])box(light,side*.443,v+1.467,4.754,.614,.943,.034)
   sign('ВЫХОД',0,v+2.421,4.83,.89,.214,PI)
  }else{
   panes(0,v+1.727,4.821,2.789,1.797,PI)
  }
  for(let side of [-1,1]){
   box(wood,side*4.444,v+1.076,1.219,.082,2.159,1.17)
   box(iron,side*4.379,v+1.036,1.692,.073,.085,.23)
  }
  lamp(-1,v+2.783,1.124,0)
 }
 box(iron,-2.74,2.889,-.667,3.452,.252,.097)
 function door(X,Z,angle,num,m){
  let d=group(X,0,Z);d.rotation.y=angle
  box(iron,0,1.112,0,1.239,2.245,.097,d)
  box(m,0,1.079,.061,1.081,2.129,.071,d)
  for(let j of [.566,1.541]){
   box(iron,0,j,.108,.872,.847,.036,d)
   box(m,0,j,.123,.822,.804,.031,d)
  }
  for(let s of [-1,1]){
   cyl(chrome,-.527,1.137+s*.759,.121,.026,.171,d)
   cyl(brass,.398,1.074+s*.121,.158,.033,.06,d,'z')
  }
  cyl(chrome,.324,.96,.21,.022,.217,d,'x')
  cyl(brass,0,1.55,.156,.024,.031,d,'z')
  sign(String(num),0,1.853,.144,.258,.127,0,'#eedab3','#2b2720',d)
  box(iron,-.734,1.315,.041,.137,.189,.066,d)
  cyl(white,-.734,1.316,.079,.035,.033,d,'z')
  box(rubber,0,.013,.517,.936,.026,.532,d)
  for(let i=0;i<9;i++)box(rail,0,.027,.302+i*.053,.873,.004,.016,d)
  batch(d)
 }
 let n=3*(floor-1)+1
 door(2.861,-.641,0,n,wood)
 door(4.438,.993,-PI/2,n+1,floor%2?maroon:doorBlue)
 door(-4.435,1.627,PI/2,n+2,floor%3?doorBlue:wood)
 if(a.k==='home'&&first){
  sign('ВАША КВАРТИРА',2.863,2.428,-.687,1.194,.247)
  act(2.862,-.397,'Квартира 1 · домой',()=>go(0,0,2,0),2.465)
 }
 if(first){
  let d=group(0,0,4.838);d.rotation.y=PI
  box(iron,0,1.134,0,1.863,2.27,.122,d)
  for(let s of [-1,1]){
   let u=s*.43
   box(doorBlue,u,1.094,.07,.831,2.149,.092,d)
   box(light,u,1.464,.129,.594,1.071,.029,d)
   for(let k of [-1,0,1])box(iron,u+k*.186,1.466,.148,.021,1.087,.021,d)
   cyl(chrome,s*.121,1.019,.214,.022,.465,d)
   for(let h of [.825,1.218])cyl(chrome,s*.121,h,.169,.026,.104,d,'z')
  }
  sign('ВЫХОД',0,2.48,.023,1.021,.264,0,'#efffdd','#245446',d)
  batch(d)
  act(0,4.535,'Выйти на улицу',()=>streetReturn(a),2.31)
  // Индивидуальные ящики с наклонными козырьками и замками.
  let mail=group(4.388,0,3.207);mail.rotation.y=-PI/2
  let count=levels*3,cols=Math.ceil(count/6)
  box(iron,0,1.263,0,.289*cols+.059,1.297,.193,mail)
  for(let j=0;j<count;j++){
   let u=(Math.floor(j/6)-(cols-1)*.5)*.289,v=1.785-(j%6)*.208
   box(j%7===2?steel:enamel,u,v,.114,.28,.2,.042,mail)
   box(iron,u,v+.046,.14,.223,.023,.011,mail)
   box(enamel,u,v+.071,.157,.264,.029,.06,mail).rotation.x=-.252
   cyl(chrome,u+.084,v-.048,.148,.017,.021,mail,'z')
   sign(String(j+1),u-.065,v-.038,.141,.079,.049,0,'#1c2722','#d3d3b3',mail)
  }
  batch(mail)
  sign('ПОЧТА',4.457,2.029,3.207,.942,.208,-PI/2)
 }else{
  prop('potted_plant_02',-3.74,0,4.074,1.386+.46*r())
  coll.push([-4.08,-3.411,3.778,4.369,0,1])
  for(let i=0;i<14;i++)soft(enamel,-.694+i*.108,.423,4.68,.092,.6,.154,.02)
 }
 for(let s of [-1,1]){
  cyl(white,s*4.354,1.472,4.758,.057,2.944)
  for(let h of [.45,1.856,2.574])cyl(iron,s*4.354,h,4.758,.068,.071)
 }
 // Лифт с раздвижными дверями и работающей индикацией.
 const U=.247
 box(iron,U,1.122,-2.787,1.996,2.243,.133)
 box(floorMat,U,-.095,-1.789,2.02,.19,2.103)
 box(enamel,U,2.29,-1.765,2.028,.117,2.113)
 for(let s of [-1,1]){
  box(lightSteel,U+s*.906,1.133,-1.781,.069,2.308,2.028)
  box(steel,U+s*.651,1.145,-.636,.146,2.295,.153)
  box(lightSteel,U+s*.579,1.117,-.631,.027,2.228,.169)
  box(iron,U+s*.427,1.111,-2.682,.798,2.211,.049)
  box(enamel,U+s*.427,1.126,-2.646,.763,2.18,.039)
  cyl(chrome,U+s*.778,.996,-1.812,.028,1.373,root,'z')
 }

 box(steel,U,2.251,-.636,1.447,.149,.139)
 box(lightSteel,U,.011,-.689,1.155,.021,.212)
 box(glow,U,2.22,-1.783,.7,.021,.537)
 box(iron,U+.846,1.254,-.651,.151,.388,.123)
 for(let s of [-1,1]){
  cyl(chrome,U+.846,1.254+s*.083,-.576,.047,.031,root,'z')
  cyl(s>0?glow:light,U+.846,1.254+s*.083,-.556,.028,.011,root,'z')
 }
 box(iron,U+.551,1.27,-2.576,.277,.816,.081)
 for(let j=0;j<=levels;j++)cyl(j===floor-1?glow:chrome,U+.473+j%3*.079,1.018+Math.floor(j/3)*.103,-2.521,.027,.034,root,'z')
 box(iron,U,2.522,-.639,.721,.289,.101)
 sign('ЭТАЖ  '+floor,U,2.524,-.581,.626,.202,0,'#ffe7ad','#191f21')
 sign('ЛИФТ',U+.847,1.652,-.678,.417,.139)
 let dial=sign('ЭТАЖ  '+floor,U-.21,1.724,-2.618,.691,.229,0,'#ffbb72','#131512')
 let doors=[-1,1].map(s=>{
  let g=group(U+s*.28,0,-.821)
  box(enamel,0,1.091,0,.556,2.176,.064,g)
  for(let v of [.339,1.428])box(iron,0,v,.034,.436,v<1?.444:1.416,.019,g)
  for(let v of [.339,1.428])box(enamel,0,v,.045,.414,v<1?.422:1.392,.016,g)
  box(iron,-s*.269,1.083,0,.017,2.166,.081,g);batch(g);return g
 })
 const align=f=>{for(let i=0;i<2;i++)doors[i].position.x=U+(2*i-1)*(.28+f*.57)}
 function startTrip(){
  play();$('touch').hidden=$('hud').hidden=true
  return [cam.position.clone(),cam.quaternion.clone()]
 }
 function elevator(num){
  let [start,qa]=startTrip(),t=0,old=floor
  let duration=Math.min(2.25,.39+Math.abs(num-floor)*.257),end=2.449+duration
  let smooth=T.MathUtils.smootherstep
  tone(610,.208)
  descent=dt=>{
   t+=dt
   let bias=smooth(t,0,.66),step=smooth(t,.668,1.61),v=smooth(t,2.05,end-.31)
   align(smooth(t,.13,.89)-smooth(t,1.44,2.023))
   cam.position.lerpVectors(start,new V(U,1.608,-.046),bias)
   cam.position.z-=step*1.623
   cam.position.y+=.025*Math.sin(PI*step*5)-.029*Math.sin(PI*v*2)
   cam.quaternion.copy(qa).slerp(new T.Quaternion(),bias)
   let n=Math.round(floor+v*(num-floor))
   if(old!==n){
    old=n;tone(113,.109)
    let c=dial.material.map.image.getContext('2d');c.fillStyle='#131512';c.fillRect(0,0,512,128);c.fillStyle='#ffbb72';c.font='bold 72px Arial';c.textAlign='center';c.fillText(n>levels?'КРЫША':'ЭТАЖ  '+n,256,88);dial.material.map.needsUpdate=true
   }
   if(t>end){descent=null;tone(806,.296);num>levels?enterRoof(a):enterFloor(a,num)}
  }
 }
 function floors(){
  panel('Лифт · этаж '+floor,Array.from({length:levels},(_,j)=>btn(String(j+1),'lv'+(j+1),floor===j+1)).join('')+'<br>'+btn('Крыша','roof'))
  for(let j=1;j<=levels;j++)handlers['lv'+j]=()=>elevator(j)
  handlers.roof=()=>elevator(levels+1)
 }
 act(U,-.456,'Лифт · этажи и крыша',floors,2.47)
 // Оба марша проходятся последовательно с разворотом на площадке.
 function climb(dir){
  let [start,q]=startTrip(),elapsed=0,step=-1
  let smooth=T.MathUtils.smootherstep
  descent=dt=>{
   elapsed+=dt
   let f=smooth(elapsed,0,.528),k=clamp((elapsed-.497)/1.51,0,1),sw=smooth(elapsed,1.974,2.861),h=clamp((elapsed-2.836)/1.52,0,1)
   let xx=-2.745+dir*.877*Math.cos(sw*PI),zz=-.658-(k-h)*2.743-Math.sin(sw*PI)*.948
   let yy=1.562+dir*(k+h)*1.55+.029*Math.sin(18*PI*(k+h))
   cam.position.lerpVectors(start,new V(xx,yy,zz),f)
   cam.rotation.set(dir>0?-.109:-.539,PI*sw*dir,0,'YXZ')
   if(f<1)cam.quaternion.copy(q.clone().slerp(cam.quaternion,f))
   let n=Math.floor((k+h)*9)
   if(n!==step){step=n;tone(88,.142,.111*cfg.steps)}
   if(elapsed>=4.329){
    descent=null
    if(top&&dir>0)enterRoof(a);else enterFloor(a,floor+dir)
   }
  }
 }
 act(-1.861,-.615,top?'Лестница · крыша':'Лестница ↑ · этаж '+(floor+1),()=>climb(1),2.265)
 if(!first)act(-3.624,-.615,'Лестница ↓ · этаж '+(floor-1),()=>climb(-1),2.26)
 sign(top?'↑   КРЫША':'↑   '+(floor+1)+' ЭТАЖ',-1.765,2.867,-.596,1.331,.21)
 if(!first)sign('↓   '+(floor-1)+' ЭТАЖ',-3.558,2.867,-.596,1.347,.21)
 lamp(0,2.788,1.342,12,0xffdbb4)
 let skyLight=new T.PointLight(0xcfe9ff,15.72,10);skyLight.position.set(-2.615,2.55,-2.955);root.add(skyLight)
 let cabinLight=new T.PointLight(0xffe3af,2.636,2.746);cabinLight.position.set(U,1.969,-1.68);root.add(cabinLight)
}




// Fictional Moscow City quarter. Existing park and residential parcels stay open.
const moscowDistrict=[
 [82.5,28,18.4,18.4,83,'Эволюция'],
 [100.1,18.15,13.4,14.5,118,'Восток'],
 [101.4,36.3,13.8,14.9,89,'Запад'],
 [119.1,58.2,16.1,18.6,103,'Меркурий'],
 [136.4,64.2,13.6,14.4,86,'Город столиц'],
 [133.5,16.5,16.1,11.6,65,'Империя']
]
function moscowMap(){
 if(!city||world.some(a=>a.k==='tower'))return
 for(let [i,[X,Z,w,d,h,title]] of moscowDistrict.entries())
   world.push({X,Z,w,d,k:'tower',id:540+i,label:i===2?'Москва-Сити':''})
}
function moscowSkyline(){
 if(!city)return
 moscowMap()
 if(Math.hypot(x-107,z-37)>351)return
 const g=group(),r=rng(19547),tau=2*PI
 // Matching architectural mullion maps in a small repeated atlas.
 function curtainWall(){
   let c=canvas(1024,1024)
   for(let i=0;i<16;i++)for(let j=0;j<8;j++){
     let x=i*64,y=j*128,light=.68+.32*r(),v=Math.floor(226*light)
     c.fillStyle='rgb('+v+','+Math.min(255,v+5)+','+Math.min(255,v+9)+')'
     c.fillRect(x,y,64,128)
     if(r()<.36){c.fillStyle='#ffeac944';c.fillRect(x,y,64,15+77*r())}
     if(r()<.16){c.fillStyle='#17273833';c.fillRect(x+12,y+10,34,87)}
     c.fillStyle='#1a283b77';c.fillRect(x,y+101,64,26)
     c.fillStyle='#141e25cc';c.fillRect(x,y,1.9,128);c.fillRect(x,y,64,5)
     c.fillStyle='#d9f1ff';c.fillRect(x+2,y,1.31,128);c.fillRect(x,y+5,64,1.8)
     c.fillStyle='#dce8ef55';c.fillRect(x,y+98,64,3)
     if(r()<.265){c.fillStyle='#f3f4e888';c.fillRect(x+9,y+14,43,2.5)}
   }
   let map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
   return map
 }
 function highRise(){
   const map=curtainWall()
   let surfaces=[0x6ab0cc,0x548ab0,0x6fa6bc,0xeb9152,0x567a96,0x477c89,0xd7e3ec,0x35424c,0xc1ae93,0xffad6a,0x162633].map((col,i)=>{
     let m=mat(col,i===3?.49:i<6?.6:.31,i<6?.16:.38)
     if(i<6){m.map=map;m.envMapIntensity=2.61;m.emissive.setHex(col);m.emissiveIntensity=.104}
     if(i===9){m.emissive.setHex(0xff6132);m.emissiveIntensity=1.7}
     // Retain the distant silhouette above the low river haze.
     m.onBeforeCompile=shader=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
       #ifdef USE_FOG
       float distanceMist = 1.0 - exp(-0.000014 * vFogDepth * vFogDepth);
       gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,distanceMist);
       #endif`)
     }
     return m
   })
   return surfaces
 }
 const M=moscowSkyline.skin??=highRise(),[,,aqua,,blue,,alloy,iron,champagne,lens,lobby]=M
 const B=(m,...args)=>box(m,...args,g),P=(m,X,Y,Z,R,L,ax='y',r2=R)=>cyl(m,X,Y,Z,R,L,g,ax,r2)
 function beam(m,A,B,w,d=w){
   const start=new V(...A),end=new V(...B),C=end.clone().lerp(start,.5),delta=end.clone().sub(start)
   let a=box(m,C.x,C.y,C.z,w,d,delta.length(),g)
   a.quaternion.setFromUnitVectors(new V(0,0,1),delta.normalize())
   return a
 }
 function beacon(X,Y,Z,scale=1){
   P(iron,X,Y+1.4*scale,Z,.185,2.8*scale)
   P(alloy,X,Y+3.18*scale,Z,.092,4*scale,'y',.121)
   P(lens,X,Y+5.22*scale,Z,.097,.17)
 }
 // Lofts wrap around a closed ring. Repeated cross-section vertices retain sharp edges on flat façades.
 function towerSkin(m,rows,modules,cap=iron,belt=0){
   let positions=[],uv=[],indices=[]
   const N=rows[0].length
   for(let i=0;i<N;i++){
     let j=(i+1)%N,k=positions.length/3
     for(let l=0;l<rows.length;l++){
       let a=rows[l][i],b=rows[l][j],base=positions.length/3
       positions.push(...a,...b)
       uv.push(i*modules/N/16,(a[1]-5)/19.2,(i+1)*modules/N/16,(b[1]-5)/19.2)
       if(l>0)indices.push(base-2,base,base-1,base,base+1,base-1)
       if(belt&&l&&l%belt===0)beam(iron,a,b,.112,.133)
     }
   }
   let geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geom.setIndex(indices);geom.computeVertexNormals();mesh(geom,m,0,0,0,g)
   let last=rows.at(-1),C=new V();last.forEach(v=>C.add(new V(...v)));C.divideScalar(N)
   let cover=[],tc=[],ix=[]
   for(let i=0;i<N;i++){
     cover.push(C.x,C.y,C.z,...last[i],...last[(i+1)%N]);ix.push(i*3,i*3+1,i*3+2);tc.push(.5,.5,0,0,1,1)
   }
   let roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(cover,3));roof.setAttribute('uv',new T.Float32BufferAttribute(tc,2));roof.setIndex(ix);roof.computeVertexNormals()
   mesh(roof,cap,0,0,0,g)
 }
 for(let [idx,[X,Z,w,d,h,title]] of moscowDistrict.entries()){
   coll.push([X-w/2,X+w/2,Z-d/2,Z+d/2,0,h])
   const near=Math.hypot(X-x,Z-z)<106,outer=Math.hypot(X-x,Z-z)
   const ring=(y,width,depth,angle=0,dx=0,dz=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
     X+dx+Math.cos(angle)*u*width*.5-Math.sin(angle)*v*depth*.5,y,
     Z+dz+Math.cos(angle)*v*depth*.5+Math.sin(angle)*u*width*.5])
   const roof=(y,width,depth)=>{B(iron,X,y+.732,Z,width,1.464,depth);B(alloy,X,y+1.498,Z,width+.17,.119,depth+.17)}
   if(idx===0){
     // A 145 degree twist rises continuously between structural corner ribbons.
     let rows=[]
     const n=42
     for(let i=0;i<=n;i++){
       let t=i/n,ang=-.14+t*2.525
       let row=ring(5+(h-5)*t,12.32,12.46,ang)
       rows.push(row)
       if(i)for(let j=0;j<4;j++){
         let A=rows[i-1][j],B=row[j]
         beam(alloy,A,B,.634,.609)
         let K=rows[i-1][(j+1)%4],J=row[(j+1)%4]
         for(let f of [.061,.939])beam(alloy,A.map((v,l)=>v*(1-f)+K[l]*f),B.map((v,l)=>v*(1-f)+J[l]*f),.207)
       }
     }
     towerSkin(M[0],rows,44,alloy)
     let top=rows.at(-1)
     for(let i=0;i<4;i++){
       let a=top[i],b=top[(i+1)%4]
       beam(alloy,a,b,.284,.341)
       if(i%2===0)continue
       let last=a
       for(let j=1;j<=10;j++){
         let t=j/10,point=[a[0]*(1-t)+b[0]*t,h+3.7*Math.sin(PI*t),a[2]*(1-t)+b[2]*t]
         beam(alloy,last,point,.352);last=point
       }
     }
     roof(h,4.4,4.9)
   }else if(idx===1||idx===2){
     // Curved, tapering glass sails face one another across a shared plaza.
     let rows=[],s=idx===1?1:-1
     for(let t of [0,.32,.6,.84,.934,.977,1]){
       let r=[]
       for(let i=0;i<24;i++){
         let a=i*tau/24+PI*.5
         let radius=1+.143*s*Math.sin(3*a),shrink=1-.17*t-.124*t**8
         let x=6.68*radius*Math.cos(a)*shrink
         let z=6.72*radius*Math.sin(a)*shrink
         r.push([X+x+.73*t*t,5+(h-5)*t+(s*z*.74+.31*x)*t**12,Z+z])
       }
       rows.push(r)
     }
     towerSkin(M[idx],rows,36,alloy)
     for(let i=0;i<24;i++){
       beam(alloy,rows.at(-1)[i],rows.at(-1)[(i+1)%24],.197)
       if(i%4)continue
       for(let j=1;j<rows.length;j++)beam(i%8?iron:alloy,rows[j-1][i],rows[j][i],.111)
     }
     P(iron,X,h+1.13,Z,.83,2.36)
     beacon(X,h+2.18,Z,idx===1?2.68:1.37)
     if(idx===1){
       B(iron,100.6,4.621,26.937,7.468,.679,9.34)
       B(lobby,100.6,6.396,26.937,5.853,2.961,9.34)
       B(alloy,100.6,7.93,26.937,6.16,.249,9.72)
       for(let j=0;j<7;j++)B(champagne,100.6,6.496,23.1+j*1.27,6.07,3.156,.086)
     }
   }else if(idx===3){
     let rows=[]
     for(let [y,front,back,offset] of [[5,-8.596,8.59,0],[64,-8.596,8.59,0],[73,-5.26,8.59,.18],[81,-5.26,8.59,.18],[89,-1.21,8.59,.51],[96,-1.21,8.59,.51],[h,4.58,8.59,.81]]){
       let a=7.26-offset
       rows.push([[-a,front+2.52],[-a+2.52,front],[a-1.12,front],[a,front+1.12],[a,back-1.33],[a-1.33,back],[-a+1.11,back],[-a,back-1.11]].map(([u,v])=>[X+u,y,Z+v]))
     }
     towerSkin(M[3],rows,56,champagne)
     for(let i=1;i<rows.length;i++)for(let j=0;j<8;j++)beam(j<4?champagne:iron,rows[i-1][j],rows[i][j],.192)
     for(let j of [0,1,2]){
       let a=rows[0][j],b=rows[0][j+1]
       for(let i=1;i<24;i++)beam(iron,[a[0],5+i*2.4,a[2]],[b[0],5+i*2.4,b[2]],.107)
     }
     beacon(X+3,h,Z+6.8,1.34)
   }else if(idx===4){
     for(let j=0;j<5;j++){
       let a=(h-5)/5,y=5+j*a,u=j%2?1.266:-.789,v=j%3===0?.91:-.95
       let A=ring(y,10.68,11.13,0,u,v),C=ring(y+a,10.68,11.13,0,u,v)
       towerSkin(blue,[A,C],40)
       B(alloy,X+u,y+.19,Z+v,10.839,.331,11.289)
       for(let i=0;i<4;i++)beam(champagne,A[i],C[i],.173)
     }
     roof(h,6.7,7.2);beacon(X,h+1.558,Z)
   }else{
     let A=ring(5,15.006,10.88),C=ring(h,15.006,10.88)
     towerSkin(M[5],[A,C],48)
     for(let i=0;i<4;i++)beam(alloy,A[i],C[i],.366)
     for(let s of [-1,1]){
       let last=null
       for(let n=0;n<=44;n++){
         let t=n*tau/44,next=[X+6.1*Math.cos(t),35+26.32*Math.sin(t),Z+s*5.505]
         if(last)beam(alloy,last,next,.338,.375);last=next
       }
     }
     roof(h,12.21,7.4)
   }
   B(lobby,X,2.471,Z,w,4.941,d)
   B(iron,X,.265,Z,w+.151,.53,d+.153)
   B(alloy,X,4.921,Z,w+.37,.351,d+.381)
   if(outer>147)continue
   B(sidewalk,X,-.036,Z,w+2.51,.084,d+2.16)
   for(let side of [-1,1]){
     for(let j=0;j<=10;j++){
       B(iron,X+w*(j/10-.5),2.46,Z+side*d*.5,.118,4.796,.287)
       B(iron,X+side*w*.5,2.46,Z+d*(j/10-.5),.277,4.788,.12)
     }
     B(champagne,X,3.474,Z+side*d*.5,w+.09,.112,.146)
     B(champagne,X+side*w*.5,3.474,Z,.146,.112,d+.09)
   }
   if(!near)continue
   const f=Z-d*.5
   B(iron,X,3.309,f-.971,6.496,.136,2.169)
   B(alloy,X,3.354,f-2.037,6.542,.208,.127)
   for(let s of [-1,1]){
     B(metalGlass(),X+s*.64,1.64,f-.166,1.239,3.057,.136)
     B(champagne,X+s*.058,1.565,f-.255,.067,3.03,.076)
     P(chrome,X+s*.17,1.226,f-.341,.022,.798)
     beam(iron,[X+s*2.55,3.398,f-1.862],[X+s*2.55,4.729,f],.065)
   }
   sign(title.toUpperCase(),X,3.996,f-.183,3.894,.51,PI,'#f3e9cf','#24353d',g)
 }
 function metalGlass(){return glass}
 batch(g)
}


// Columns: call sign, half-width of distributor, six uses, six portals, west/east bay depths,
 // north/south cross-walls, surface family, lighting, and the central installation.
 // N narrow, D double, O open, B colonnade, A arch, S baffled, R railing.
 const profiles=[
 ['САНЧАСТЬ',3.13,[0,1,0,9,4,10],'NDOABN','071514',-3.7,4.4,0,0xc4ece7,'triage'],
 ['РЕМБАЗА',2.53,[6,1,2,6,3,7],'ANDSOD','316225',-4.1,4.1,1,0xffcf8b,'bench'],
 ['ФОНОТЕКА',2.91,[7,1,7,2,9,7],'DNBNAS','264511',-3.5,4.6,2,0xffad70,'reels'],
 ['ОБВАЛ',2.22,[4,1,3,6,5,2],'NAAOSB','313251',-4,3.7,3,0xff8b48,'collapse'],
 ['КОЛЛЕКТОР',2.76,[5,1,5,5,3,10],'DOADOB','344610',-4.21,4,4,0x89ccdc,'sluice'],
 ['КАРАУЛ',3.62,[2,1,4,7,3,0],'NNSSAN','213441',-3.4,4.9,5,0xf5a868,'checkpoint'],
 ['ТЕЛЕГРАФ',2.61,[7,1,9,2,4,3],'ONODBD','540522',-4,4.4,2,0xfce39f,'switchboard'],
 ['ЭНЕРГОБЛОК',3.28,[3,1,3,6,9,2],'ADBOAN','235613',-3.34,4.78,1,0xffc77f,'transformer'],
 ['КАРАНТИН',2.11,[0,1,8,0,10,7],'DNSNAS','361107',-4.1,3.98,0,0xb0ddcd,'screens'],
 ['ТОННЕЛЬ',2.06,[6,1,1,4,7,5],'ANARAA','651611',-3.67,4.04,3,0x95b6ce,'ribs'],
 ['ГИДРОПОСТ',3.68,[5,1,10,3,6,5],'NOOBRD','408502',-4.18,4.86,4,0x7db9c9,'bridge'],
 ['АРХИВ',2.84,[7,1,7,7,2,9],'NNDBNS','430268',-3.73,4.52,5,0xffba89,'records'],
 ['СТОЛОВАЯ',3.91,[4,1,5,10,4,0],'DAOBBO','325416',-4,3.98,0,0xffe6b2,'canteen'],
 ['МЕТЕО',2.69,[9,1,8,7,9,10],'NADDOS','532028',-3.34,4.07,2,0xc4d9ef,'aerial'],
 ['РЕЗЕРВ',2.45,[2,1,4,5,2,4],'DOSOBN','350507',-4.19,4.94,1,0xd8d69f,'pallets'],
 ['КОТЕЛЬНАЯ',3.54,[3,1,5,3,6,1],'NBRDOR','346505',-3.79,4.56,3,0xff9354,'boiler'],
 ['БАССЕЙН',3.77,[10,1,5,5,0,4],'ABOOBN','710265',-3.98,3.92,4,0x9ed9d5,'pool'],
 ['ДИСПЕТЧЕРСКАЯ',3.28,[9,1,7,8,4,2],'NNBDND','531562',-3.74,4.3,5,0xffd09b,'console'],
 ['УЧЕБНЫЙ ЦЕНТР',3.89,[7,1,9,4,2,0],'DOBOAN','318411',-3.84,4.17,2,0xffdea4,'classroom'],
 ['ПРАЧЕЧНАЯ',2.36,[10,1,10,5,4,2],'ODNAAB','623074',-4.26,3.85,0,0xa7d0df,'wash'],
 ['МАШЗАЛ',3.34,[6,1,3,3,6,7],'AOBORA','263805',-3.5,4.77,1,0xd9c799,'flywheel'],
 ['ЭВАКОПУНКТ',2.62,[4,1,0,4,0,2],'DSADOB','427530',-4.05,3.81,3,0xfba076,'stretchers'],
 ['ДОК',3.49,[5,1,3,6,1,7],'DONRBA','150728',-4.22,4.66,4,0x91bacc,'winch'],
 ['ПОСТ СВЯЗИ',2.28,[9,1,2,7,9,4],'NNDASD','715130',-3.43,4.37,5,0xfba798,'relay'],
 ['ХРАНИЛИЩЕ',3.72,[2,1,7,2,8,9],'DBOSBD','680343',-4.06,4.79,0,0xe8efd1,'capsule']
 ]
 
const siteNames=profiles.map(([n])=>n[0]+n.slice(1).toLowerCase())
function siteDirectory(startVisit,backTo,region=0){
 let list=siteNames.map((n,i)=>i<13===!region?'<button data-a="visit'+(i+1)+'"><b>'+String(i+1).padStart(2,'0')+'</b> '+n+'</button>':'').join('')
 panel('Убежища', '<div class="places"><nav>'+['Сарытау　13','Москва　12'].map((n,i)=>'<button data-a="region'+i+'" class="'+(region===i?'active':'')+'">'+n+'</button>').join('')+'</nav><div>'+list+'</div></div>')
 handlers.close=backTo
 for(let i=0;i<2;i++)handlers['region'+i]=()=>siteDirectory(startVisit,backTo,i)
 for(let i=1;i<=25;i++)handlers['visit'+i]=()=>{
   if(startVisit)startVisit()
   city=Number(i>13);plan();torch=!!p.lamp
   go(i+3,0,9.92,0);pitch=-.043
 }
}
function plan(){
 world=[]
 let add=(X,Z,w,d,label,k,id=0)=>world.push({X,Z,w,d,label,k,id})
 add(0,-20,16,14,'Дом','home');add(0,20,17,14,'Строймаркет','shop');add(85,-22,22,18,'Вокзал','rail');add(-84,-26,46,24,'Неорганика','plant',26+city)
 for(let i=city?14:1;i<=(city?25:13);i++){
 let j=i-(city?14:1);add((j%5-2)*176+(city?26:20),[-333,-158,194][Math.floor(j/5)],14,7,'№ '+i+' · '+siteNames[i-1]+(i%6===0?' · Охрана':''),'site',i)}
 let r=rng(377+city)
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
 let X=i*88+36,Z=j*88+35;if(world.some(a=>Math.abs(a.X-X)<39&&Math.abs(a.Z-Z)<31))continue
 add(X,Z,24,17,'',r()<.31?'park':'block',Math.floor(r()*(city?13:5))+3)}
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
 let X=i*88+5,Z=j*88-29
 if(world.some(a=>Math.abs(a.X-X)<a.w/2+13&&Math.abs(a.Z-Z)<a.d/2+15))continue
 add(X,Z,21,17,'',r()<.16?'park':'block',Math.floor(r()*(city?9:4))+4)
 }
 if(city)moscowMap()
}
// Фасад вымышленного корпуса. За каждым простенком отдельные утопленные секции остекления.
const factoryMats=(()=>{
 const panes=[0x8a9ba4,0x939f9f,0x748795,0x9ca7aa,0x61737d].map(c=>{
  const a=mat(c,.39,.265);a.envMapIntensity=2.68;a.emissive.setHex(c);a.emissiveIntensity=.136;return a
 })
 let frame=mat(0x413930,.34,.66),deep=mat(0x101314),iron=rust.clone(),redwall=brick.clone()
 iron.color.setRGB(.3,.31,.32);redwall.color.setRGB(1.27,1.05,.977)
 return {panes,frame,deep,iron,redwall}
})()
const roofHeight=21.062,course=[[-84,-11.22,.28],[-81.62,-11.78,.71],[-79.28,-10.79,1.12],[-76.92,-11.78,1.54]]
let checkpoint=0,grounded=true,gateMoving=null
const edgeZ=-4.11
function trackHeight(Z){return Z>=edgeZ?0:-1.49}
function trainSpace(X,Z,F=rail.train.position.x){return X>F-60.08&&X<F+12.45&&Math.abs(Z+6.1)<2.115}
function stationBlocked(X,Z){
 if(Math.abs(X)>56.68||Z< -10.01||trainSpace(X,Z))return true
 if(z>=edgeZ&&Z<edgeZ&&grounded)return true
 if(z<edgeZ&&Z>=edgeZ&&y<-.02)return true
 return false
}
function trackGravity(dt){
 let level=trackHeight(z)
 vy-=11*dt;y+=vy*dt
 if(y<=level&&vy<=0){
  if(!grounded&&vy< -3)tone(78,.19,.17*cfg.steps)
  y=level;vy=0;grounded=true
 }else grounded=false
}
function stationExtras(){
 const fence=group()
 for(let j=-57;j<=57;j+=3){
  cyl(railGrey,j,-1.02,-10.28,.039,1.76,fence)
  for(let h of [-.28,-.82])box(railDark,j,h,-10.28,3,.047,.046,fence)
 }
 for(let j=-134;j<70;j+=26)coll.push([j-.09,j+.09,-8.82,-8.64,-2,6])
 for(let j of [-53,32,49]){
  sign('↑   ПЛАТФОРМА',j,-.58,-4.126,2.12,.32,PI,'#fff5cb','#1b3e58')
  for(let i of [-1,1])box(gold,j+1.19*i,-.608,-4.141,.085,1.11,.042,fence)
 }
 batch(fence)
 rail.safeTime=1.1
}
function maskedByCar(m,X,Y,Z){
 // Clip the sightline against the moving train body.
 let lo=0,hi=.998,F=rail.train.position.x
 for(let [u,v,min,max] of [[m.position.x,X,F-59.8,F+11.74],[m.position.z,Z,-7.77,-4.43],[1.62,Y,-1.22,2.84]]){
  let d=v-u
  if(Math.abs(d)<.0001){if(u<min||u>max)return false;continue}
  let a=(min-u)/d,b=(max-u)/d
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
  if(hi<=lo)return false
 }
 return true
}
function platformStatus(dt){
 if(z>=edgeZ){
   rail.safeTime=1.1
   for(let q of rail.crew)q.watch=0
   return besideTrain()?'Путь 01 · электричка рядом':(mobile?'↑':'Пробел')+' · прыжок на свободный путь'
 }
 rail.safeTime-=dt
 let hide=true,alert=0
 for(let q of rail.crew){
  let m=q.worker,u=x-m.position.x,v=z-m.position.z,d=Math.hypot(u,v)
  let covered=maskedByCar(m,x,y+height,z)
  if(!covered&&d<9.4)hide=false
  let seen=!covered&&d<9.4&&(Math.sin(m.rotation.y)*u+Math.cos(m.rotation.y)*v)>.605*d&&rail.safeTime<=0
  q.watch=covered?0:clamp(q.watch+dt*(seen?.42:-1.9),0,1)
  alert=Math.max(q.watch,alert)
  if(q.watch>=1){
    arrest={time:0,tracks:true,guard:m,start:m.position.clone(),eye:cam.position.clone(),fee:Math.min(p.cash,350),stop:false}
    tone(1080,.3,.12);$('touch').hidden=true;$('keys').hidden=true
    return 'Задержание'
  }
 }
 if(alert)return 'Вас видят · '+Math.ceil(100*alert)+'%'
 return (hide&&z< -7.76?'В укрытии':z< -7.76?'Дальняя сторона':'На путях')+' · '+(besideTrain()?'зацеп со стороны путей':(mobile?'↑':'Пробел')+' · прыжок на платформу')
}

function besideTrain(){
 if(zone!==90||!rail||rail.type>3||ride||arrest||activeTrip()||rail.train.position.x!==12)return false
 let dx=Math.max(0,x-24,-47.8-x)
 return Math.hypot(dx,Math.max(0,Math.abs(z+6.1)-1.76))<2.18
}
const woven=(()=>{
 let c=canvas(256);c.strokeStyle='#72807e';c.lineWidth=5
 for(let i=-8;i<=8;i++)for(let s of [-1,1]){
 c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+s*256,256);c.stroke()}
 let a=new T.CanvasTexture(c.canvas);a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;a.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map:a,color:0x848d85,transparent:true,side:T.DoubleSide,roughness:.66,metalness:.43,depthWrite:false})
})()
function factoryCourse(a){
 let X=a.X,Z=a.Z,entrance=Z+17.04,key=a.id+'-70'
 function fence(X,Z,w,A=0,parent=root){
 let g=group(X,0,Z,parent);g.rotation.y=A
 let n=Math.ceil(w/3.13)
 for(let j=0;j<=n;j++){
 let u=-w/2+w*j/n;cyl(steel,u,1.43,0,.055,2.92,g);cyl(rust,u,2.91,0,.067,.076,g)
 box(concrete,u,.17,0,.242,.34,.24,g)}
 for(let h of [.25,2.68])cyl(steel,0,h,0,.04,w,g,'x')
 let geo=new T.PlaneGeometry(w,2.4),uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*1.96,uv.getY(i)*4.71)
 mesh(geo,woven,0,1.46,0,g).castShadow=false;batch(g)
 }
 for(let s of [-1,1]){
 fence(X+12.45*s,entrance,22.5);fence(X+23.7*s,Z+1.75,30.58,PI/2*s)
 coll.push([X+12.45*s-11.3,X+12.45*s+11.3,entrance-.11,entrance+.11,0,2.85])
 coll.push([X+23.7*s-.09,X+23.7*s+.09,Z-13.5,entrance,0,2.85])}
 fence(X,Z-13.54,47.4);coll.push([X-23.74,X+23.74,Z-13.7,Z-13.32,0,2.9])
 let blocker=[X-1.25,X+1.25,entrance-.14,entrance+.14,0,2.95];coll.push(blocker)
 let gate=group(X,0,entrance+.11);fence(0,0,2.33,0,gate)
 box(steel,0,1.426,.068,2.32,.165,.087,gate)
 sign('ЭНПО   /   06',0,1.655,.108,1.43,.371,0,'#201908','#e3ad59',gate)
 sign('ИСПЫТАНИЕ',-2.07,1.557,entrance+.077,1.38,.42,0,'#fff0d1','#853d2c').position.x+=X
 gate.position.x+=state.open[key]?2.47:0
 anim.push(dt=>{if(state.open[key])gate.position.x=Math.min(X+2.47,gate.position.x+1.72*dt);if(gate.position.x>X+2.21)blocker[5]=-1})
 act(X,entrance+.3,()=>state.open[key]?'':'Ворота · испытание памяти',()=>factoryPuzzle(key),3.4)
 for(let [j,[u,v,h]] of course.entries()){
 let size=j===3?1.68:1.52
 box(steel,u,h-.065,v,size,.13,size)
 for(let i=-3;i<=3;i++)box(railGrey,u+i*.18,h+.008,v,.047,.01,size-.22)
 for(let s of [-1,1]){
 box(gold,u,h-.012,v+s*size/2,size,.11,.067);box(gold,u+s*size/2,h-.012,v,.067,.11,size)
 for(let q of [-1,1])cyl(steel,u+q*.61,h*.48,v+s*.61,.055,h*.96)}
 let plate=sign('0'+(j+1),u,h+.023,v,.54,.31,0,'#f5d18c','#101312');plate.rotation.order='YXZ';plate.rotation.x=-PI/2;plate.rotation.y=PI/2
 if(j>0)sign('0'+(j+1),u-size/2-.023,h-.195,v,.48,.287,-PI/2,'#1c2526','#ecaf50')
 ao(u,.016,v,2.52,2.52)
 }
 let U=course[3][0],W=-13.296
 for(let s of [-1,1]){
 cyl(gold,U+s*.45,11.936,W,.042,20.87)
 for(let j=0;j<10;j++)box(steel,U+s*.441,2.5+j*2,W-.3,.061,.083,.799)
 line3(gold,[[U+s*.45,21.81,W],[U+s*.45,22.44,W-.04],[U+s*.45,22.488,W-1.21],[U+s*.45,21.04,W-1.36]],.042)
 }
 for(let j=0;j<=54;j++)cyl(chrome,U,1.7+j*.354,W,.028,.902,root,'x')
 box(steel,U,1.455,-12.949,1.53,.154,1.04)
 sign('КРОВЛЯ   ↑',U-1.33,2.967,-13.7,1.421,.374)
 act(U,W,()=>checkpoint===4&&grounded&&y>1.39?'Подняться по лестнице':'',()=>climb(U,W),2.74)
 let H=roofHeight
 for(let s of [-1,1]){
 for(let j=0;j<=15;j++){let u=X-22.5+j*3;if(s===1&&Math.abs(u-U)<1.65)continue;cyl(railDark,u,H+.503,Z+s*11.68,.033,1.09)}
 for(let h of [.52,1.02]){
 if(s===1){cyl(railDark,X-8.38,H+h,Z+11.68,.034,28.6,root,'x');cyl(railDark,X+15.4,H+h,Z+11.68,.034,14.3,root,'x')}
 else cyl(railDark,X,H+h,Z-11.68,.034,45,root,'x')
 cyl(railDark,X+s*22.54,H+h,Z,.039,23.47,root,'z')
 }
 for(let j=0;j<=8;j++)cyl(railDark,X+s*22.54,H+.53,Z-11.66+j*2.92,.032,1.134)
 }
 box(brick,X-3,H+1.51,Z-4.5,6.15,3.09,5.3);box(road,X-3,H+3.095,Z-4.5,6.51,.21,5.6)
 box(steel,X-3,H+1.187,Z-1.792,1.714,2.385,.154);box(rust,X-3,H+1.217,Z-1.697,1.473,2.193,.057)
 cyl(chrome,X-2.469,H+1.025,Z-1.607,.025,.447)
 sign('↓  АРХИВ   /   06',X-3,H+2.695,Z-1.68,2.19,.36,0,'#fff3cf','#274943')
 for(let q of [-1,1])for(let i=0;i<3;i++){let u=X+q*13,v=Z-9+i*3;cyl(steel,u,H+.694,v,.484,1.44);cyl(rust,u,H+1.415,v,.764,.25,root,'y',.862);for(let j=0;j<4;j++)cyl(railDark,u,H+.845+j*.112,v,.521,.039)}
}
function factoryPuzzle(key){
 if(!p.tool)return msg('Нужен инструмент','Загляните в строительный магазин.')
 let symbols=['◆','●','▲','■'],sequence=Array.from({length:5},()=>Math.floor(Math.random()*4)),index=0
 panel('Ворота · память','<p>Запомните пять знаков. Нажмите «Повторить», затем введите их в том же порядке.</p><h2 id=pattern>'+sequence.map(i=>symbols[i]).join('　')+'</h2><div id=answers>'+btn('Повторить','begin')+'</div>')
 handlers.begin=()=>{$('pattern').textContent='·　·　·　·　·';$('answers').innerHTML=symbols.map((s,i)=>btn(s,'pat'+i)).join('')}
 symbols.forEach((s,i)=>handlers['pat'+i]=()=>{
 if(sequence[index]!==i){tone(80,.29);factoryPuzzle(key);$('pattern').insertAdjacentHTML('beforebegin','<p>Ошибка. Новый ряд</p>');return}
 tone(290+i*123,.15);index++;$('pattern').textContent=sequence.map((n,k)=>k<index?symbols[n]:'·').join('　')
 if(index===5){event('open',key);play()}
 })
}
function climb(U,W){
 let start=cam.position.clone(),e=0,step=-1
 $('touch').hidden=true;$('keys').hidden=true;$('prompt').textContent=''
 descent=dt=>{
 e+=dt;let f=clamp((e-.53)/7.22,0,1),end=T.MathUtils.smootherstep(e,7.41,8.93)
 let Y=3.16+19.67*f+.046*Math.sin(f*PI*52)
 let pos=new V(U+.062*Math.sin(f*PI*27),Y+.427*Math.sin(end*PI)-.15*end,W+.55-end*2.67)
 cam.position.lerpVectors(start,pos,T.MathUtils.smoothstep(e,0,.59))
 cam.rotation.set(.73-.85*end,-.58*end,.018*Math.sin(e*11),'YXZ')
 x=cam.position.x;y=cam.position.y-1.62;z=cam.position.z
 if(step!==Math.floor(24*f)){step=Math.floor(24*f);tone(step%2?211:287,.187)}
 $('info').innerHTML='<b>НЕОРГАНИКА</b>　Подъём · '+Math.round(f*100)+'%'
 if(e>8.93){checkpoint=0;go(93,U,-15.6,.68)}
 }
}
function plantFloor(dt){
 let before=y;vy-=11*dt;y+=vy*dt
 let spot=zone===1?course.findIndex(([u,v,h],i)=>Math.abs(x-u)<(i===3?.89:.804)&&Math.abs(z-v)<(i===3?.91:.809)):-1
 if(spot>=0&&vy<=0&&(before>=course[spot][2]-.031||spot===0)&&y<=course[spot][2]&&spot<=checkpoint&&state.open[(26+city)+'-70']){
 y=course[spot][2];vy=0;grounded=true
 if(spot+1>checkpoint){checkpoint++;tone(327+spot*85,.161)}
 }else if(y<=0){vy=y=checkpoint=0;grounded=true}
 else grounded=false
}
function roofWorld(){
 outside();coll=[];acts=[]
 function block(X,Z,w,d){coll.push([X-w/2,X+w/2,Z-d/2,Z+d/2,-1,4])}
 block(-87,-30.5,6.34,5.61)
 block(-67,-18.85,12.39,10.05)
 for(let s of [-1,1]){
 block(-84+s*22.63,-26,.27,24.4);block(-84,-26+s*11.71,46.2,.28)
 for(let i=0;i<3;i++)block(-84+s*13,-35+i*3,1.42,1.42)
 }
 act(-87,-27.59,'Войти через крышу · этаж 6',()=>go(529+city,0,9.72,0),3.29)
 act(-76.92,-14.5,'Вернуться на улицу',()=>go(1,-84,-6.47,0),1.85)
}
function plantHint(){
 if(zone===93)return 'Найдите дверь с табличкой «Архив»'
 if(!state.open[(26+city)+'-70'])return 'Неорганика · подойдите к сетчатым воротам'
 if(checkpoint===4)return 'Лестница · повернитесь к фасаду и нажмите '+(mobile?'Е':cfg.use.replace('Key',''))
 if(!checkpoint)return 'Войдите в ворота · встаньте на площадку 01'
 return 'Прыжки по площадкам · '+checkpoint+' / 4　'+(mobile?'↑':'Пробел')
}

function buildPlant(a){
 const {X,Z}=a,site=group(X,0,Z),r=rng(250081),near=Math.hypot(X-x,Z-z)<82
 const {panes,frame,deep,iron,redwall}=factoryMats
 const h=3.46,H=6*h
 const block=(m,u,v,w,b,d,l)=>box(m,u,v,w,b,d,l,site)
 const pole=(m,u,v,w,b,l,axis='y')=>cyl(m,u,v,w,b,l,site,axis)
 const draw=(pts,m,R)=>line3(m,pts,R,site)
 const plaque=(str,u,v,w,b,d,ink='#ebe3c7',bg='#263535')=>sign(str,u,v,w,b,d,0,ink,bg,site)
 coll.push([X-23,X+23,Z-12,Z+12.18,-.12,H])
 // Глубина за проёмами отделена от плоскости фасада.
 block(deep,0,H/2,0,45.36,H,23.03)
 block(road,0,H+.224,0,46.16,.145,24.12)
 block(moss,0,.315,0,46.04,.696,24.07)
 block(redwall,17,H*.5+.605,7.15,12,H+1.21,9.84)
 block(road,17,H+1.239,7.15,12.184,.133,10.024)
 block(moss,17,.307,7.148,12.065,.651,9.893)
 const frames=[],paneLocs=panes.map(()=>[])
 function relay(u,v,d,b,l,w,theta=0){frames.push([u,v,d,theta,b,l,w])}
 // Два ряда окон. Поперечные связи выступают перед стеклом.
 function strip(ox,oz,ang,L,N,main){
  let sin=Math.sin(ang),cos=Math.cos(ang)
  const local=(u,d)=>[ox+u*cos+d*sin,oz-u*sin+d*cos]
  function slab(m,u,v,d,b,height,w){
   let [xx,zz]=local(u,d),node=block(m,xx,v,zz,b,height,w);node.rotation.y=ang;return node
  }
  function member(u,v,d,b,height,w){
   let [xx,zz]=local(u,d);relay(xx,v,zz,b,height,w,ang)
  }
  let step=L/N
  for(let floor=0;floor<6;floor++){
   let base=h*floor,center=base+1.821
   let concreteBand=main&&!floor?redwall:plaster
   let segments=main?7:Math.ceil(L/5.5)
   for(let k=0;k<segments;k++){
    let u=-L/2+(k+.5)*L/segments
    slab(concreteBand,u,base+.477,-.14,L/segments-.014,.932,.282)
    slab(concreteBand,u,base+3.08,-.14,L/segments-.014,.754,.282)
   }
   if(main&&!floor){slab(redwall,0,1.47,-.115,L,.997,.236)}
   for(let y of [center-.87,center,center+.869])member(0,y,-.019,L,.072,.103)
   if(near)slab(iron,0,center-.878,.019,L,.027,.163)
   for(let i=0;i<=N;i++){
    let u=-L*.5+i*step
    member(u,center,-.046,i%5?.042:.072,1.74,.083)
    if(i===N)continue
    for(let row=main&&!floor?1:0;row<2;row++){
     let cy=center-.426+row*.852,cx=u+step*.5
     if(main&&!floor&&Math.abs(cx-6)<1.45)continue
     let broken=floor>0&&r()<.064
     if(broken){
      if(!near||r()<.33)continue
      let b=(step-.043)*.5,v=.407,shape=new T.Shape()
      shape.moveTo(-b,v);shape.lineTo(b,v);shape.lineTo(b,-v*.27);shape.lineTo(b*.53,.217);shape.lineTo(b*.31,.175);shape.lineTo(-.025,.314);shape.lineTo(-b*.19,.183);shape.lineTo(-b*.53,.136);shape.lineTo(-b*.762,-.044);shape.lineTo(-b,-.211);shape.closePath()
      let [xx,zz]=local(cx,-.08)
      let shard=mesh(new T.ShapeGeometry(shape),panes[1],xx,cy,zz,site)
      shard.rotation.y=ang;if(r()>.5)shard.rotateZ(PI)
     }else{
      let [xx,zz]=local(cx,-.082)
      paneLocs[floor?Math.floor(r()*panes.length):4].push([xx,cy,zz,ang,step-.036,.824,.021])
     }
    }
    if(near&&!floor&&main&&Math.abs(u-6)>1.53)for(let k=1;k<4;k++)member(u+step*k/4,center+.427,.022,.012,.811,.015)
   }
   if(near&&!floor&&main)for(let j=1;j<5;j++)member(0,center+.173*j,.027,L,.014,.019)
  }
  slab(plaster,0,H+.06,-.14,L,.258,.29)
 }
 strip(-6,12,0,34,47,true)
 strip(0,-12,PI,46,54,false)
 strip(-23,0,-PI*.5,24,27,false)
 strip(23,-4.89,PI*.5,14.22,16,false)
 // Более высокая кирпичная секция с железобетонными перемычками.
 function windowAt(u,v,d,theta){
  let s=Math.sin(theta),c=Math.cos(theta)
  function layer(m,xx,yy,zz,w,h,b){
   let g=block(m,u+c*xx+s*zz,v+yy,d-s*xx+c*zz,w,h,b);g.rotation.y=theta
  }
  layer(deep,0,0,.017,1.271,1.269,.032)
  for(let q of [-1,1])layer(panes[Math.floor(r()*panes.length)],q*.281,0,.049,.518,1.074,.022)
  layer(frame,0,0,.064,.053,1.178,.051)
  layer(concrete,0,.674,.08,1.462,.151,.263)
  layer(iron,0,-.631,.073,1.34,.049,.221)
 }
 for(let i=1;i<6;i++){
  for(let j=0;j<(i===5?1:3);j++)windowAt(12.834+2.729*j,i*h+1.768,12.075,0)
  windowAt(23.003,i*h+1.748,7.834,PI*.5)
 }
 for(let u of [-22.72,10.928]){
  pole(iron,u,H/2,12.165,.087,H)
  for(let j=0;j<14;j++)pole(steel,u,.744+1.479*j,12.165,.103,.057)
 }
 for(let j=0;j<panes.length;j++)repeated(new T.BoxGeometry(1,1,1),panes[j],paneLocs[j],false,site)
 repeated(new T.BoxGeometry(1,1,1),frame,frames,false,site)
 // Навес на треугольных консолях и вход с инвентарной табличкой.
 block(deep,0,1.333,12.082,2.713,2.786,.172)
 for(let side of [-1,1]){
  let u=.623*side
  block(steel,u,1.313,12.17,1.218,2.47,.082)
  block(iron,u,1.313,12.218,1.062,2.26,.043)
  for(let j=0;j<3;j++){
   block(steel,u,.493+j*.804,12.251,.976,.706,.038)
   pole(iron,side*1.196,.443+j*.801,12.231,.042,.159)
  }
  pole(chrome,side*.172,1.175,12.346,.024,.392)
  for(let v of [1.012,1.332])pole(chrome,side*.172,v,12.302,.027,.129,'z')
 }
 block(steel,0,3.121,12.936,4.881,.088,2.057).rotation.x=.054
 for(let i=-11;i<=11;i++)block(iron,i*.208,3.178,12.946,.037,.049,2.043).rotation.x=.054
 for(let u of [-2.172,2.172]){
  draw([[u,2.34,12.09],[u,3.012,13.737]],iron,.061)
  block(iron,u,3.036,12.928,.143,.093,1.899)
 }
 block(iron,0,3.063,13.975,4.953,.213,.107)
 plaque('ЭНПО   «НЕОРГАНИКА»',0,3.061,14.043,4.32,.422)
 plaque('ЗАКРЫТО',1.753,1.726,12.085,.663,.259,'#24251f','#e5b95a')
 block(sidewalk,0,.017,13.036,3.643,.116,2.14)
 block(floorMat,0,-.017,15.659,3.422,.066,3.198)
 if(near){
  prop('industrial_caged_sconce',-1.674,1.97,12.074,.53,0,site)
  for(let k=0;k<8;k++){
   let u=11.816+1.068*k
   block(iron,u,3.305,12.73,.084,.083,1.218)
   if(k!==3&&k!==6)block(rust,u+.419,3.351,12.728,1.025,.044,1.217).rotation.z=.146*(r()-.5)
   draw([[u,2.72,12.073],[u,3.32,13.212]],iron,.039)
  }
  block(steel,13.12,1.286,12.139,2.058,2.606,.117)
  block(moss,17.2,1.465,12.131,1.12,2.201,.151)
  for(let j=0;j<8;j++){
   let u=-21.68+j*2.415
   block(moss,u,.691,12.037,2.359,1.27,.093)
  }
  let bushes=[];for(let k=0;k<15;k++){
   let u=-21.25+3.064*k+r()*.614
   if(u> -3&&u<10.63)continue
   let f=13.38+r()*.932
   prop('shrub_02',u,-.042,f,.975+r()*1.828,r()*6,site)
   ao(u,.006,f,3.573,3.411,site)
   for(let j=0;j<8;j++){let q=j*2.4,hh=.719+r()*(k%3?.99:1.93);bushes.push([u+.621*Math.sin(q),hh*.391,f+.492*Math.cos(q),q,hh*1.3,hh,1])}
  }
  repeated(new T.PlaneGeometry(1,1),foliage,bushes,false,site)
  grove([[-18,-.03,15,.73,1.176],[-11,-.03,15.9,.181,.771],[21.81,-.03,14.7,2.34,.723]].map(([u,v,w,...others])=>[X+u,v,Z+w,...others]))
 }
 batch(site)
 factoryCourse(a)
}


function publicFront(a){
 const {X,Z,w,d,k,label}=a,home=k==='home',shop=k==='shop',rail=k==='rail',s=shop?-1:1,F=Z+s*d/2,H=home?12.53:shop?4.36:7.2
 const g=group(X,0,F),r=rng(2384),dirs=[-1,1],near=Math.hypot(x-X,z-F)<78
 g.rotation.y=shop?PI:0
 const [metal,frame,ink,ochre,teal,pane,mirror,warm,lite,tint]=publicFront.mats??=[mat(0x354044,.41,.42),mat(0xbab8aa,.12,.7),mat(0x20282b),mat(0xca8441,.28,.53),mat(0x285555,.31,.41),mat(0x21323d,.65,.16),mat(0x46525c,.67,.19),mat(0x685744,.42,.24),new T.MeshStandardMaterial({color:0xffe4b1,emissive:0xffdba2,emissiveIntensity:.9}),new T.MeshStandardMaterial({color:0x7296aa,roughness:.11,metalness:.53,transparent:true,opacity:.41,depthWrite:false})]
 const B=(m,u,h,f,W,Y,D)=>box(m,u,h,f,W,Y,D,g),P=(m,u,h,f,R,Y,ax='y',r=R)=>cyl(m,u,h,f,R,Y,g,ax,r)
 function block(u,f,W,D,Y){coll.push([X+s*u-W/2,X+s*u+W/2,F+s*f-D/2,F+s*f+D/2,0,Y])}
 block(0,-d/2,w,d+.45,H)
 act(X,F+s*.62,label,()=>{if(rail)station();else if(home)enterFloor(a,1);else{p.stage=Math.max(2,p.stage);go(2,0,2.5,0)}},3.5)
 function board(u,h,f,W,Y,bg,lines,border=false){
   let pw=Math.min(2048,Math.max(320,Math.round(W*192))),ph=Math.round(pw*Y/W),c=canvas(pw,ph)
   c.fillStyle=bg;c.fillRect(0,0,pw,ph)
   c.textAlign='center';c.textBaseline='middle'
   if(border){c.strokeStyle='#ded6bc';c.lineWidth=ph*.027;c.strokeRect(ph*.071,ph*.071,pw-ph*.142,ph*.858)}
   for(let [txt,size,y,fg,x=.5,limit=.944] of lines){
     c.font='900 '+Math.round(ph*size)+'px Arial';c.fillStyle='#0005';c.fillText(txt,pw*x+2,ph*y+3,limit*pw);c.fillStyle=fg;c.fillText(txt,pw*x,ph*y,limit*pw)
   }
   for(let i=0;i<ph*pw*.019;i++){c.fillStyle=i%2?'#0002':'#fff1';c.fillRect(r()*pw,r()*ph,1.6,1.6)}
   let grad=c.createLinearGradient(0,0,0,ph);grad.addColorStop(0,'#130d0844');grad.addColorStop(.44,'#fff1');grad.addColorStop(1,'#131e2144');c.fillStyle=grad;c.fillRect(0,0,pw,ph)
   let map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   let m=mesh(new T.PlaneGeometry(W,Y),new T.MeshBasicMaterial({map}),u,h,f,g);m.castShadow=false
 }
 function win(u,h,f,W,Y,n,fr=frame,tall=false){
   let v=r()
   B(ink,u,h,f,W+.124,Y+.124,.086);B(tall?pane:v<.13?warm:v<.47?mirror:pane,u,h,f+.05,W,Y,.045)
   for(let q of dirs){B(fr,u,h+q*Y/2,f+.097,W+.066,.056,.098);B(fr,u+q*W/2,h,f+.095,.065,Y,.09)}
   for(let j=1;j<n;j++)B(fr,u-W/2+W*j/n,h,f+.099,.058,Y,.085)
   if(tall||v<.48)B(fr,u,h+Y*.231,f+.099,W,.05,.082)
   if(tall)B(fr,u,h-Y*.22,f+.099,W,.041,.082)
   B(fr,u,h-Y/2-.051,f+.152,W+.199,.055,.331)
   if(near&&!tall&&v<.36)for(let j=0;j<5;j++)B(frame,u-W/2+W/n*.5,h+Y/2-.081-j*.06,f+.08,W/n-.061,.025,.012)
 }
 function tube(u,h,f,L){B(metal,u,h,f,L+.177,.094,.216);B(lite,u,h-.054,f,L,.039,.153)}
 function door(u,f,fr){
   B(ink,u,1.271,f,2.341,2.536,.19)
   for(let q of dirs){
     let x=u+q*.541
     B(fr,x,1.238,f+.125,1.06,2.428,.095);B(ink,x,1.367,f+.177,.893,1.751,.023);B(pane,x,1.367,f+.191,.843,1.701,.021)
     B(fr,x,1.126,f+.209,.929,.059,.057);B(chrome,x,.226,f+.178,.947,.212,.022)
     P(ochre,x,1.481,f+.206,.095,.012,'z');P(chrome,u+.151*q,1.146,f+.317,.024,.586)
     for(let y of [.93,1.365])P(chrome,u+.151*q,y,f+.256,.021,.133,'z')
   }
 }
 let off=shop?1.723:.329
 B(home?facade:shop?brick:plaster,0,H/2,-(d+off)/2,w,H,d-off)
 B(moss,0,.246,-d/2,w+.064,.496,d+.112)
 B(floorMat,0,H+.074,-d/2,w+.31,.158,d+.34);B(metal,0,H+.17,-d/2,w+.39,.068,d+.423)
 B(sidewalk,0,-.036,-d/2,w+3,.082,d+3.6);B(floorMat,0,.009,3.5,rail?9.3:3.7,.014,7.112)
 B(sidewalk,0,.052,.48,rail?7.4:3.22,.091,1.23);ao(0,.017,.426,w*1.67,3.6,g)
 for(let q of dirs){
   let u=q*(w/2-.284)
   P(steel,u,H/2+.157,.191,.072,H-.293)
   for(let y=.76;y<H;y+=2.7){P(metal,u,y,.191,.088,.053);B(metal,u,y,.081,.058,.047,.189)}
   line3(steel,[[u,.492,.191],[u,.236,.206],[u,.155,.424]],.071,g)
   line3(steel,[[u,H-.181,.191],[u,H+.037,.269],[u,H+.161,.226]],.071,g)
 }
 function ac(u,h,f){
   B(frame,u,h,f,.893,.559,.379);P(ink,u-.16,h,f+.195,.223,.021,'z')
   if(near)for(let i=-4;i<=4;i++)B(chrome,u-.16,h+.047*i,f+.211,2*Math.sqrt(.048-.047**2*i*i),.013,.021)
   B(teal,u+.234,h+.098,f+.201,.173,.055,.018)
   for(let s of dirs)B(steel,u+s*.289,h-.307,f-.064,.051,.061,.509)
 }
 if(home){
   for(let j=0;j<4;j++){
     let y=3.1*j
     for(let q of dirs){
       for(let i=0;i<2;i++){
         let u=q*(3.003+i*3.33)
         B(j?facade:plaster,u,y+1.539,-.142,3.309,3.074,.344)
         B(ink,u,y+3.087,-.039,3.335,.036,.069)
         win(u,y+1.715,.056,i?2.398:1.891,1.535,i?3:2,(i+j+q)%4?frame:metal)
         if(j&&i){
           B(concrete,u,y+.08,.741,3.112,.181,1.523)
           B(j===1?paint:steel,u,y+.641,1.466,3.035,.94,.094)
           for(let e of dirs){B(paint,u+e*1.484,y+.632,.742,.078,.929,1.405);B(metal,u+e*1.492,y+1.125,.752,.068,.075,1.48)}
           if(near)for(let l=-11;l<=11;l++)B(j===1?frame:metal,u+.128*l,y+.651,1.523,.022,.909,.036)
           B(frame,u,y+1.147,1.483,3.082,.06,.13)
           if((j+q)%3===0){
             win(u,y+1.988,1.38,2.948,1.562,5,frame,true)
             B(concrete,u,y+2.863,.738,3.1,.143,1.555)
             for(let e of dirs)B(pane,u+e*1.478,y+1.985,.741,.062,1.624,1.433)
           }
         }
       }
       if(near&&j===(q===1?2:1))ac(4.594*q,y+.59,.274)
     }
     B(brick,0,y+1.547,-.111,2.67,3.092,.395)
     if(j)win(0,y+1.341,.127,1.441,1.961,2,frame,true)
   }
   B(concrete,0,12.422,-.122,w,.266,.421)
   B(moss,0,.299,.074,w,.591,.168)
   for(let q of dirs){
     B(concrete,1.33*q,1.303,.312,.276,2.61,.776);B(paint,1.33*q,.516,.343,.29,1.027,.738)
     B(plaster,q*1.332,7.576,.094,.121,9.79,.112)
     for(let u of [3.1,6.24]){B(ink,q*u,.331,.171,.613,.269,.024);for(let i=0;i<4;i++)B(metal,q*u,.244+i*.058,.194,.588,.022,.014)}
     B(brick,4.53*q,H+.78,-8,.919,1.19,.79);B(concrete,4.53*q,H+1.422,-8,1.134,.142,.924)
   }
   B(ink,0,1.277,.172,2.315,2.54,.133);B(steel,0,1.247,.236,2.192,2.475,.074)
   B(ink,.288,1.243,.281,.022,2.453,.018);B(pane,-.381,1.722,.286,.687,.448,.025)
   for(let i=-2;i<=2;i++)B(steel,-.381+i*.121,1.722,.321,.022,.453,.027)
   P(chrome,.126,1.147,.385,.023,.471)
   for(let y of [.941,1.354])P(chrome,.126,y,.332,.022,.122,'z')
   B(ink,.574,1.343,.309,.189,.339,.076);B(chrome,.574,1.343,.352,.164,.311,.022)
   for(let i=0;i<12;i++)B(metal,.538+i%3*.036,1.353-Math.floor(i/3)*.034,.369,.023,.02,.013)
   board(.644,1.817,.281,.49,.235,'#20303b',[['1 — 16',.49,.516,'#f7efd1']],true)
   board(-1.967,2.31,.219,.591,.504,'#16314a',[['17',.75,.55,'#fffbe8']],true)
   board(-2.909,2.31,.21,1.192,.377,'#16314a',[['УЛ. МИРА',.526,.55,'#fffbe8']],true)
   B(concrete,0,2.674,.837,3.743,.209,1.94);B(metal,0,2.814,.861,3.83,.071,1.976);tube(0,2.511,.738,.658)
   B(brick,0,H+.989,-7,4.53,1.726,3.08);B(metal,0,H+1.911,-7,4.817,.138,3.456)
   if(near){
     line3(black,[[-7.81,4.538,.278],[-4.561,3.254,.364],[-1.741,3.105,.191],[1.44,3.582,.181],[3.84,3.207,.245],[7.863,4.165,.245]],.017,g)
     prop('street_lamp_01',X+7,.013,F+2.11,5.63)
     prop('industrial_caged_sconce',X+1.947,1.741,F+.2,.5)
   }
 }

 if(shop){
   B(brick,0,3.756,-.739,w,1.22,2.03)
   B(metal,0,3.663,.338,w+.09,1.183,.21)
   B(ochre,0,4.311,.334,w+.13,.098,.251)
   board(0,3.696,.449,15.97,1.063,'#25353a',[['СТРОЙ',.82,.54,'#ffb333',.381,.247],['МАРКЕТ',.82,.54,'#fff4d3',.635,.248],['ИНСТРУМЕНТЫ',.245,.53,'#d2c7b3',.133,.228],['МАТЕРИАЛЫ',.245,.53,'#d2c7b3',.868,.214]])
   B(brick,0,1.656,-.911,3.47,3.25,2.138)
   door(0,.204,metal)
   B(metal,0,2.91,.844,4.055,.19,1.917)
   B(ochre,0,2.929,1.817,4.1,.211,.104);tube(0,2.76,.817,1.66)
   board(.546,1.786,.431,.543,.252,'#275249',[['ОТКРЫТО',.49,.53,'#fffadb']],true)
   for(let q of dirs){
     let u=q*4.661
     B(brick,q*8.002,1.632,-.842,.99,3.251,2.032)
     B(plaster,u,.377,-.724,5.896,.762,1.762)
     B(concrete,u,.774,.033,5.947,.117,.496)
     B(ink,u,1.874,-1.56,5.864,2.51,.176)
     for(let i=0;i<=6;i++){let x=u-2.887+i*.96
       B(metal,x,1.948,.053,.078,2.292,.146)
       if(i===6||!near)continue
       B(frame,x,1.901,-.868,.055,2.172,.881)
       for(let j=0;j<3;j++){
         let y=.899+j*.479
         B(wood,x+.48,y,-.818,.96,.064,.813)
         for(let k=0;k<3;k++){
           let m=[ochre,teal,red,frame][Math.floor(r()*4)],a=x+.168+k*.292
           if(q>0){P(m,a,y+.206,-.648,.124,.346);P(frame,a,y+.388,-.648,.129,.027);P(white,a,y+.208,-.648,.126,.097)}
           else{B(m,a,y+.19,-.63,.271,.315,.361);B(frame,a,y+.219,-.441,.161,.094,.023)}
         }
       }
     }
     for(let h of [.879,2.492,3.021])B(metal,u,h,.081,5.884,.079,.171)
     B(tint,u,1.952,.018,5.793,2.194,.035)
     tube(u,2.747,-.544,4.72)
     board(u,2.75,.167,5.621,.408,'#c2893a',[[q>0?'ЛАКИ    /    КРАСКИ':'КРЕПЁЖ    /    ОСНАСТКА',.654,.554,'#24272a']])
     B(metal,5.31*q,H+.249,-1,.831,.091,.331);ac(5.31*q,H+.56,-1)
     line3(metal,[[q*1.723,3.117,.401],[q*1.723,3.064,.76],[q*1.723,2.994,1.66]],.028,g)
   }
 }
 if(rail){
   B(facade,0,3.6,-.153,w,7.2,.418)
   for(let q of dirs){
     for(let j=0;j<2;j++){
       let u=q*(5.673+j*3.294)
       win(u,3.61,.152,2.649,4.981,3,metal,true)
       for(let h of [1.635,3.799,5.383])B(chrome,u,h,.32,2.699,.048,.069)
     }
     for(let j=0;j<3;j++){
       let u=q*(4.015+j*3.314)
       B(plaster,u,3.564,.42,.486,6.977,.972)
       B(moss,u,.412,.475,.618,.814,1.097)
       B(concrete,u,6.717,.462,.777,.391,1.149)
       block(u,.566,.522,.711,7)
     }
     door(q*2.432,.213,metal)
     B(plaster,q*3.768,4.838,.143,.65,9.646,.75)
     B(ochre,q*3.768,5.483,.552,.121,7.828,.042)
   }
   door(0,.213,metal)
   B(metal,0,6.467,-.975,7.239,6.173,3.011)
   win(0,5.571,.578,6.703,3.662,9,chrome,true)
   B(concrete,0,3.303,1.17,8.282,.469,2.69);B(teal,0,3.241,2.53,8.412,.619,.116)
   board(0,3.243,2.602,8.122,.593,'#224744',[['ВОКЗАЛ      •      БИЛЕТЫ      •      ПЛАТФОРМЫ',.574,.543,'#fff1bf']])
   for(let i=-1;i<=1;i++)tube(i*2.518,3.035,1.145,1.389)
   B(plaster,0,8.666,.093,7.712,2.347,1.237)
   B(concrete,0,9.799,-.783,8.456,.299,3.659)
   board(0,8.603,.733,7.372,1.425,'#213e3e',[[city?'М О С К В А':'С А Р Ы Т А У',.756,.554,'#ffd697']])
   P(ochre,0,5.788,.839,1.141,.33,'z');P(metal,0,5.788,1.021,1.067,.107,'z')
   for(let j=0;j<60;j++){let a=2*PI*j/60
     B(j%5?chrome:lite,.932*Math.sin(a),5.788+.932*Math.cos(a),1.091,j%5?.022:.056,j%5?.067:.167,.046).rotation.z=-a}
   let tm=new Date()
   for(let [a,L] of [[tm.getMinutes()*PI/30,.852],[(tm.getHours()+tm.getMinutes()/60)*PI/6,.621]])B(lite,L/2*Math.sin(a),5.788+L/2*Math.cos(a),1.154,.063,L,.05).rotation.z=-a
   P(ochre,0,5.788,1.195,.085,.09,'z')
 }
 for(let side of [-1,0,1]){
   let idx=g.children.length,extent=side?d:w
   for(let j=0;j<(home?4:shop?1:2);j++)for(let i=-1;i<=1;i++){
     let u=i*(extent-4.9)/3
     win(u,1.813+j*3.1,.041,shop?1.431:1.94,shop?.88:1.507,2,frame)
   }
   let facadeSet=group(side*w/2,0,side?-d/2:-d,g)
   facadeSet.rotation.y=side?side*PI/2:PI
   for(let b of g.children.slice(idx,-1))facadeSet.add(b)
   facadeSet.updateMatrix(); for(let m of [...facadeSet.children]){m.applyMatrix4(facadeSet.matrix);g.add(m)}g.remove(facadeSet)
 }
 batch(g)
}


function housing(a){
 // A single sheet serves all four elevations in the residential district.
 // Glazed recesses, blinds, air conditioners and noticeboards share one draw call.
 if(!housing.palette){
  const N=mobile?192:320,C=6,R=4
  const d=canvas(N*C,N*R),rand=rng(1724903)
  const fill=(c,x,y,w,h)=>{d.fillStyle=c;d.fillRect(x,y,w,h)}
  const stroke=(c,x,y,w,h,n=2)=>{d.strokeStyle=c;d.lineWidth=n;d.strokeRect(x,y,w,h)}
  const gradient=(c1,c2,y1=0,y2=320)=>{
   let g=d.createLinearGradient(0,y1,0,y2);g.addColorStop(0,c1);g.addColorStop(1,c2);return g
  }
  function grain(amount,k){
   for(let j=0;j<amount;j++)fill(rand()>.5?'#11150e18':'#fff4d91a',rand()*320,rand()*320,rand()*2,rand()*k)
  }
  for(let t=0;t<C*R;t++){
   d.save();d.translate(t%C*N,Math.floor(t/C)*N);d.scale(N/320,N/320);d.beginPath();d.rect(0,0,320,320);d.clip()
   if(t<18){
    const newBuild=t>=12,brass=t===9||t===16,shutter=t===2||t===7||t===13
    const sash=newBuild?'#3c4a50':t%5===0?'#81644c':t%4===1?'#918e81':'#cdc9b7'
    fill(gradient(newBuild?'#68889a':'#48565b',newBuild?'#1d303e':'#182126'),0,0,320,320)
    if(brass)fill(gradient('#a48759','#3d3226'),0,0,320,320)
    if(!shutter&&t%4!==3){
     for(let k=0;k<2;k++){
      const width=32+rand()*(newBuild?54:104)
      d.save();if(k){d.translate(320,0);d.scale(-1,1)}
      for(let x=0;x<width;x++){
       const a=.12+(.32+.23*Math.cos(x*.273))*(newBuild?.63:1)
       d.strokeStyle='rgba(211,204,178,'+a+')';d.lineWidth=1.3
       d.beginPath();d.moveTo(x,0);d.quadraticCurveTo(x*(t%3===1?.1:1.3),230,x*.98,320);d.stroke()
      }
      d.restore()
     }
    }
    if(shutter){
     const H=105+Math.floor(rand()*180)
     fill('#acae9b',5,11,310,H)
     for(let i=0;i<H;i+=8){
      fill('#4c504b',5,12+i,310,2);fill('#dedcc9',5,14+i,310,1)
     }
     fill('#5d5d53',5,H+11,310,6)
    }
    // Muted reflection of a distant skyline, crossed with the interior.
    fill(gradient('#91a9b864','#c4d7e34c',0,240),0,0,320,320)
    for(let u=-5;u<321;u+=31){
     let h=83+rand()*50+Math.cos(t+u*.033)*39
     fill('#14262f48',u,320-h,31,h)
     for(let y=334-h;y<315;y+=20)for(let v of [4,17])fill(rand()>.14?'#121e252c':'#c7c4ad35',u+v,y,8,10)
    }
    if(t%3===1&&!newBuild){
     // Sill plants.
     for(let j=0;j<2;j++){
      const u=38+rand()*229
      fill('#4b372c',u-13,277,26,29);fill('#554338',u-15,275,30,7)
      for(let k=0;k<17;k++){
       d.beginPath();d.ellipse(u+rand()*31-15,230+rand()*45,5,18,rand()*2-1,0,Math.PI*2);d.fillStyle='#273327';d.fill()
      }
     }
    }
    const frame=(x,y,w,h)=>{
     fill('#151a19a9',x-3,y-3,w+6,h+7);fill(sash,x,y,w,h)
     fill('#ffeec72e',x,y,w>h?w:2,w>h?2:h)
     fill('#09120e54',x+w-2,y,2,h)
    }
    const m=t%3===0?108:t%3===1?160:208
    frame(m-5,0,10,320)
    if(newBuild||t%2===0)frame(0,73,320,9)
    if(!newBuild&&t%3===0)frame(208,0,10,320)
    if(newBuild)frame(0,250,320,8)
    stroke('#141b1b',0,0,320,320,33);stroke(sash,0,0,320,320,25);stroke('#706f65',0,0,320,320,5)
    fill(gradient('#0c100e82','#121c1900',0,49),0,0,320,54);grain(2900,6)
   }else if(t===18){
    fill(gradient('#d0ceba','#a59e8d'),0,0,320,320)
    for(let x=12;x<194;x+=5)fill('#333936',x,31,3,258)
    d.save();d.translate(110,160);d.scale(1,1.275)
    function disc(radius,c){d.beginPath();d.arc(0,0,radius,0,2*PI);d.fillStyle=c;d.fill()}
    disc(99,'#777e74');disc(92,'#232c29')
    for(let i=0;i<5;i++){
     d.rotate(2*PI/5);d.fillStyle='#545c52';d.beginPath();d.ellipse(0,41,21,48,.33,0,2*PI);d.fill()
    }
    disc(20,'#75766e')
    d.strokeStyle='#b8bbae';d.lineWidth=2
    for(let radius=11;radius<97;radius+=7){d.beginPath();d.arc(0,0,radius,0,PI*2);d.stroke()}
    for(let k=0;k<6;k++){d.rotate(PI/3);fill('#c5c7bb',-1,0,2,93)}
    d.restore();fill('#848983',218,0,3,320);fill('#436c7d',231,32,72,20);fill('#b03929',231,55,72,7)
    for(let j=0;j<7;j++)fill('#575e5c',232,223+j*8,65,4)
    grain(3200,4)
   }else if(t===19){
    fill('#44524f',0,0,320,320)
    for(let j=0;j<13;j++){
     let w=55+rand()*67,h=90+rand()*51
     d.save();d.translate(rand()*(300-w),rand()*(303-h));d.rotate((rand()-.5)*.103)
     fill('#141b196e',4,4,w,h);fill(['#bfc1b1','#d1c49a','#a1b0ac','#e9e4d5'][j%4],0,0,w,h)
     fill(j%3?'#151e1d':'#961f16',7,10,w-14,7)
     for(let k=26;k<h-11;k+=7)fill('#5a5149',7,k,(w-12)*(.7+rand()*.3),1.8)
     d.restore()
    }
    stroke('#9b998a',0,0,320,320,21);grain(1200,4)
   }else if(t===20){
    fill('#232d2e',0,0,320,320)
    for(let k=13;k<307;k+=24){fill('#46504d',6,k,308,13);fill('#696b5e',6,k,308,4)}
    stroke('#747570',0,0,320,320,18)
   }else{
    fill(['#7d8c8b','#7f7667','#bdbeb0'][t-21],0,0,320,320)
    for(let j=0;j<320;j+=18){fill('#13171665',j,0,4,320);fill('#fffff651',j+4,0,3,320)}
    for(let j=0;j<260;j++)fill('#44291814',rand()*320,rand()*19,rand()*2,rand()**4*287)
    grain(4711,5);stroke('#4e5856',0,0,320,320,12)
   }
   d.restore()
  }
  const sheet=new T.CanvasTexture(d.canvas);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=mobile?2:8
  const atlas=mat(0xffffff,.09,.49);atlas.map=sheet
  const lustre=mat(0xd7e1e8,.29,.213);lustre.map=sheet
  const chalk=mat(0xb7b3a4,.04,.79),iron=mat(0x444e4b,.41,.4),trim=mat(0x555e68,.26,.39)
  const tint=(m,c)=>{let a=m.clone();a.color.setHex(c);return a}
  const panels=[facade,brick,plaster,tint(plaster,0xdbc4a1),tint(facade,0xc7cece)]
  const stains=canvas(512,256)
  for(let k=0;k<4;k++){
   stains.save();stains.translate(k*128,0)
   const b=stains.createLinearGradient(0,0,0,234)
   b.addColorStop(0,'#1b130dc4');b.addColorStop(.16,'#291e168c');b.addColorStop(1,'#140d0900')
   for(let j=0;j<82;j++){
    let u=8+rand()*105
    stains.fillStyle=b;stains.globalAlpha=.065+rand()*.23
    for(let n=0;n<6;n++)stains.fillRect(u+rand()*4,0,2+rand()*3,rand()**3*238)
   }
   stains.restore()
  }
  const patina=new T.CanvasTexture(stains.canvas);patina.colorSpace=T.SRGBColorSpace
  const drip=mat(0x39342b);drip.map=patina;drip.transparent=true;drip.opacity=.61;drip.depthWrite=false
  housing.palette={atlas,lustre,panels,iron,chalk,trim,drip,N}
 }
 const {atlas,lustre,panels,iron,chalk,trim,drip,N}=housing.palette
 const {X,Z,w,d,id:levels}=a,H=levels*3.1
 const seed=Math.abs((X*2467+Z*6299+levels*407013)|0),r=rng(seed)
 const dist=Math.hypot(X-x,Z-z)
 const detail=dist<(mobile?54:cfg.quality>=3?89:67),medium=dist<(mobile?90:138)
 const tower=city===1&&levels>=10,style=seed%panels.length
 const base=tower?panels[4]:panels[style],stripe=tower?trim:[paint,plaster,brick,steel,concrete][style],sides=[-1,1]
 // Direct indexed geometry buffers keep geometry creation independent of window count.
 const bundles=new Map()
 let ux=1,uz=0,nx=0,nz=1,ox=X,oz=Z
 function frame(a,b,c,e,X0,Z0){ux=a;uz=b;nx=c;nz=e;ox=X0;oz=Z0}
 function quad(m,U,V,D,a,b,c,e,f,g,u=0,v=0,p=1,q=1){
  let list=bundles.get(m)
  if(!list){list={p:[],n:[],uv:[],idx:[]};bundles.set(m,list)}
  let offset=list.p.length/3
  const x0=ox+U*ux+D*nx,z0=oz+U*uz+D*nz,ax=a*ux+c*nx,az=a*uz+c*nz,bx=e*ux+g*nx,bz=e*uz+g*nz
  const i=b*bz-az*f,j=az*bx-ax*bz,k=ax*f-b*bx,scale=1/Math.hypot(i,j,k)
  list.p.push(x0,V,z0,x0+ax,V+b,z0+az,x0+ax+bx,V+b+f,z0+az+bz,x0+bx,V+f,z0+bz)
  for(let j0=0;j0<4;j0++)list.n.push(i*scale,j*scale,k*scale)
  list.uv.push(u,v,p,v,p,q,u,q);list.idx.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 function plane(m,U,V,D,A,B){
  let l=U-A/2,h=V-B/2
  quad(m,l,h,D,A,0,0,0,B,0,l/2.6,h/2.6,(l+A)/2.6,(h+B)/2.6)
 }
 function part(m,U,V,D,A,B,C,back=true){
  let l=U-A/2,h=V-B/2,k=D-C/2
  plane(m,U,V,k+C,A,B)
  if(back)quad(m,l+A,h,k,-A,0,0,0,B,0,0,h/2.6,A/2.6,(h+B)/2.6)
  quad(m,l,h,k,0,0,C,0,B,0,0,h/2.6,C/2.6,(h+B)/2.6)
  quad(m,l+A,h,k+C,0,0,-C,0,B,0,0,h/2.6,C/2.6,(h+B)/2.6)
  quad(m,l,h+B,k+C,A,0,0,0,0,-C,l/2.6,0,(l+A)/2.6,C/2.6)
  quad(m,l,h,k,A,0,0,0,0,C,l/2.6,0,(l+A)/2.6,C/2.6)
 }
 function pane(tile,U,V,D,A,B){
  let b=tile%6,c=3-Math.floor(tile/6),m=tile<18?lustre:atlas,g=1.76/N
  quad(m,U-A/2,V-B/2,D,A,0,0,0,B,0,(b+g)/6,(c+g)/4,(b+1-g)/6,(c+1-g)/4)
 }
 function collar(m,U,V,D,R,L){
  let c=1,s=0,n=detail?9:6
  for(let j=1;j<=n;j++){
   let a=2*PI*j/n,b=Math.cos(a),k=Math.sin(a)
   quad(m,U+b*R,V-L/2,D+k*R,(c-b)*R,0,(s-k)*R,0,L,0,(j-1)/n,0,j/n,L/2.6)
   c=b;s=k
  }
 }
 function collider(U,D,A,C,h){
  let xx=ox+ux*U+nx*D,zz=oz+uz*U+nz*D
  let wx=Math.abs(ux*A+nx*C)/2,wz=Math.abs(uz*A+nz*C)/2
  coll.push([xx-wx,xx+wx,zz-wz,zz+wz,0,h])
 }
 collider(0,0,w,d,H)
 part(sidewalk,0,-.097,0,w+4,.204,d+5.34)
 part(tower?trim:concrete,0,H+.143,0,w+.48,.286,d+.48)
 part(road,0,H+.327,0,w+.09,.138,d+.09)
 if(medium){
  part(base,0,H+1.311,0,4.65,1.88,4.41)
  part(road,0,H+2.287,0,5.019,.162,4.72)
  for(let s of sides){
   part(tower?trim:brick,s*w*.29,H+.993,s*d*.22,1.324,1.796,.788)
   part(road,s*w*.29,H+1.932,s*d*.22,1.583,.108,1.055)
   if(detail){
    collar(iron,s*2.504,H+2.369,-1,.032,4.391)
    for(let j=0;j<3;j++)part(iron,s*2.504,H+4.096-j*.38,-1,1.68-j*.283,.036,.041)
   }
  }
 }
 for(let face=0;face<4;face++){
  const broad=face%2===0,s=face<2?1:-1,L=broad?w:d
  if(broad)frame(s,0,0,s,X,Z+s*d/2)
  else frame(0,-s,s,0,X+s*w/2,Z)
  const count=broad?7:tower?5:3,span=L/count,mid=Math.floor(count/2)
  const W=tower?span-.423:broad?Math.min(2.074,span*.639):1.733,B=tower?2.491:1.628
  const balconyIndex=1+(seed+face)%2,first=face===0
  const setback=detail?.158:0
  plane(base,0,H/2,-setback,L,H)
  part(tower?trim:moss,0,.197,-.027,L,.398,.173,false)
  part(iron,0,.417,.03,L,.055,.121,false)
  if(!broad&&!tower){
   const edge=(span-W)/2
   plane(stripe,-L/2+edge*.375,H/2,.013,edge*.75,H)
   plane(stripe,L/2-edge*.375,H/2,.013,edge*.75,H)
  }
  if(medium&&broad){
   for(let s of sides){
    const u=(L/2-.314)*s
    collar(tower?trim:steel,u,detail?H/2+.37:H/2,.116,.097,detail?H-.74:H)
    for(let n=0;n<levels;n++)collar(iron,u,1.587+3.1*n,.116,.115,.093)
    if(detail){
     const path=[[u,.787,.116],[u,.407,.137],[u,.239,.407]].map(([a,b,c])=>[ox+ux*a+nx*c,b,oz+uz*a+nz*c])
     line3(steel,path,.093)
     part(iron,u,.059,.38,.441,.085,.783)
    }
   }
  }
  for(let j=0;j<levels;j++){
   let h=j*3.1,V=h+(tower?1.708:1.708),winBottom=V-B*.5
   if(detail){
    plane(base,0,h+(winBottom-h)*.5,0,L,winBottom-h)
    plane(base,0,(h+3.1+V+B*.5)/2,0,L,h+3.1-V-B*.5)
   }
   if(tower)part(trim,0,h+.116,.021,L,.232,.106,false)
   else if(medium&&style!==1)plane(iron,0,h+.028,.009,L,.034)
   if(!tower&&style===1&&j&&(j%3===0||j===levels-1))part(plaster,0,h+.134,.028,L,.147,.188,false)
   for(let k=0;k<count;k++){
    let U=(k-mid)*span
    let windowType=(seed+j*17+k*7+face*5+j*k*3)% (tower?6:12)
    const lobby=first&&k===mid,balcony=broad&&j>0&&Math.abs(k-mid)===balconyIndex&&!tower
    const WW=lobby&&!tower?1.4:W
    if(detail){
     for(let sign of sides){
      let sw=.5*(span-WW)
      plane(base,U+sign*(WW+sw)*.5,V,0,sw,B)
      quad(base,U+sign*WW*.5,winBottom,0,0,0,-sign*setback,0,B,0,0,winBottom/2.6,setback/2.6,(winBottom+B)/2.6)
     }
     quad(base,U-WW*.5,winBottom,0,WW,0,0,0,0,-setback,0,0,WW/2.6,setback/2.6)
     quad(base,U-WW*.5,winBottom+B,-setback,WW,0,0,0,0,setback,0,0,WW/2.6,setback/2.6)
    }
    if(lobby&&!j)continue
    const tile=lobby?14:windowType+(tower?12:0)
    pane(tile,U,V,detail?-setback+.012:medium?.041:.086,WW,B)
    if(detail){
     const m=tile>=12?trim:tile%5===0?wood:chalk
     for(let n of sides)part(m,U+n*(WW/2-.032),V,-setback+.041,.065,B,.058,false)
     part(m,U+WW*(tile%3===0?-52:tile%3===1?0:48)/320,V,-setback+.03,.049,B,.05,false)
     if(tile>=12||tile%2===0)part(m,U,V+B*.257,-setback+.034,WW,.042,.047,false)
     if(tile%3===0&&!tower)part(m,U+WW*.166,V,-setback+.03,.052,B,.051,false)
     part(tower?trim:concrete,U,winBottom-.032,-.014,WW+.163,.08,.303,false)
     if(!tower&&(k+j+face)%3){
      let n=(seed+k+j)%4
      quad(drip,U-WW*.55,winBottom-.796,.009,WW*1.1,0,0,0,.745,0,n*.25,0,n*.25+.25,1)
     }
    }
    if(medium&&!tower&&style!==1&&j>=0&&k!==count-1)
      plane(iron,U+span*.5,V,.011,.028,3.085)
    if(tower){
     if(j===0)part(trim,U+span*.5-.098,H*.5,.049,.193,H,.139,false)
     continue
    }
    if(balcony){
     const BW=span*.899,level=h+.064,variant=(seed+face*2+j*3+k)%7
     part(concrete,U,level,.615,BW,.164,1.327)
     if(medium){
      part(variant===3?steel:stripe,U,level+.603,1.229,BW,1.017,.092)
      for(let n of sides)part(variant===2?iron:stripe,U+n*(BW/2-.044),level+.607,.611,.088,1.029,1.226)
      pane(21+variant%3,U,level+.613,1.284,BW-.054,.935)
      part(iron,U,level+1.166,1.258,BW+.022,.079,.113)
      if(variant===1||variant===4||variant===5){
       pane((k*j)%12,U,level+2.106,1.232,BW,1.847)
       for(let n of sides)part(glass,U+n*(BW/2-.061),level+2.109,.607,.059,1.863,1.217)
       for(let n=-2;n<=2;n++)part(chalk,U+n*(BW-.062)/4,level+2.106,1.257,.053,1.85,.085)
       if(j===levels-1)part(concrete,U,level+3.071,.603,BW+.146,.124,1.413)
      }else if(detail){
       for(let n of sides){
        part(iron,U+n*BW*.478,level+1.163,.596,.055,.055,1.281)
        part(iron,U+n*BW*.479,level+.626,1.284,.037,1.067,.049)
       }
       if(variant===0){
        part(wood,U-.309,level+1.27,1.229,1.397,.225,.287)
        for(let q=-3;q<=3;q++)part(green,U-.309+q*.164,level+1.44,1.235,.141,.116+(q%3)*.052,.122)
       }
      }
     }else plane(stripe,U,level+.644,1.253,BW,1.147)
     continue
    }
    if(detail&&j>0&&((k*79+j*31+seed+face)%8===1)){
     const a=U+.314
     part(chalk,a,h+.443,.219,.909,.604,.423)
     pane(18,a,h+.443,.435,.885,.589)
     for(let s of sides)part(iron,a+s*.316,h+.113,.223,.056,.047,.493)
     const path=[[a+.441,h+.412,.21],[a+.592,h+.397,.137],[a+.731,h+.656,.093],[a+.788,h+.736,-.019]].map(([a,b,c])=>[ox+ux*a+nx*c,b,oz+uz*a+nz*c])
     line3(black,path,.024)
    }
    if(j===0&&medium&&!tower)pane(20,U,.213,.069,.691,.242)
   }
  }

  if(tower){
   const accent=seed%2?chalk:trim
   for(let s of sides){
    const u=s*(L/2-.201)
    part(accent,u,H*.5+.35,.117,.387,H+.7,.318,false)
    const v=s*(span*1.5-.074)
    part(accent,v,H*.5+.36,.132,.293,H+.75,.287,false)
   }
   part(accent,0,H+.586,.177,L+.162,.316,.651)
   for(let f=4;f<levels;f+=4)part(accent,0,f*3.1+.13,.139,L,.177,.373,false)
  }
  if(!first)continue
  part(tower?trim:concrete,0,1.491,.027,3.028,2.982,.438)
  part(iron,0,1.507,.267,1.942,2.402,.128,false)
  part(tower?trim:concrete,0,2.954,.926,3.936,.223,2.198)
  part(road,0,3.097,.934,4.128,.064,2.328)
  for(let n=0;n<3;n++)part(sidewalk,0,.055+n*.102,1.216-n*.174,3.211,.112,2.521-n*.348)
  collider(0,1.293,3.245,2.39,.366)
  for(let s of sides){
   part(tower?trim:steel,s*.468,1.511,.348,.912,2.364,.113,false)
   if(medium){
    pane(14,s*.459,1.933,.414,.674,1.137)
    part(iron,s*.477,.784,.428,.741,.602,.051,false)
    collar(iron,s*1.5,1.567,1.618,.059,2.559)
    part(iron,s*1.503,.913,1.054,.052,.056,1.608)
    collar(iron,s*1.503,.568,1.83,.032,.672)
    collar(iron,s*1.503,.579,.712,.032,.695)
   }
   if(detail){
    collar(chrome,s*.137,1.498,.49,.027,.538)
    for(let y of [1.256,1.736])part(iron,s*.137,y,.446,.096,.068,.113)
    for(let j=0;j<5;j++)part(iron,s*.476,.619+j*.073,.463,.427,.021,.019)
   }
  }
  if(detail){
   pane(19,-1.184,1.838,.259,.45,.628)
   part(iron,1.147,1.599,.261,.173,.364,.064)
   for(let i=0;i<4;i++)for(let k=0;k<3;k++)part(chrome,1.103+k*.043,1.548+i*.042,.302,.024,.022,.019,false)
   part(glass,1.145,1.714,.303,.131,.05,.019,false)
   part(iron,0,2.733,.422,.777,.119,.244)
   part(white,0,2.683,.533,.522,.093,.074)
   sign('ДОМ  '+(seed%76+3),X+1.193,2.36,Z+.266+d/2,.593,.234,0,'#d8dacf','#2f414f')
  }
 }
 for(let [m,b] of bundles){
  if(!b.idx.length)continue
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  g.setIndex(b.idx)
  const obj=mesh(g,m,0,0,0)
  obj.castShadow=m!==drip
 }
}

function building(a){
 if(a.k==='tower')return;if(a.k==='block')return blockEntrance(a)
 if(["home","rail","shop"].includes(a.k))return publicFront(a)
 if(a.k==="plant")return buildPlant(a)
 let {X,Z,w,d,k,id,label}=a,S=Z+d/2,side=k==='shop'?-1:1,H=k==='block'?id:k==='home'?4:k==='plant'?6:k==='rail'?2:1
 if(k==='park')return;if(k==='site')return buildSite(a)
 let h=H*3.1
 wall(k==='plant'||k==='shop'||(k==='block'&&id%3===1)?brick:k==='rail'?concrete:facade,X,h/2,Z,w,h,d);box(road,X,h+.1,Z,w+.48,.2,d+.48)
 for(let s of [-1,1]){
 let f=Z+s*(d/2+.06)
 for(let j=0;j<H;j++){
 box(j===0?paint:road,X,.31+j*3.1,f,w,.35,.1)
 for(let b=-w/2+2;b<w/2-1;b+=3.2){if(!j&&Math.abs(b)<2.4&&k!=='block')continue
 box(glass,X+b,1.77+j*3.1,f,1.92,1.59,.15)
 if(k!=='block'||Math.hypot(X-x,Z-z)<85){box(white,X+b,1.77+j*3.1,f+s*.09,.055,1.6,.04);box(white,X+b,.94+j*3.1,f,2,.09,.34)}
 }}
 }
 if(k==='block'){
 if(Math.hypot(x-X,z-Z)<100){box(railDark,X,1.266,S+.19,1.92,2.53,.26);box(railGrey,X,2.76,S+.69,3.83,.16,1.6);for(let s of [-1,1])box(glass,X+s*.409,1.621,S+.342,.64,1.22,.057);sign(String(2+Math.floor(Math.abs(X)/7)),X+1.48,2,S+.192,.52,.43)}
 return}
 let f=Z+side*d/2
 box(steel,X,1.26,f,2.46,2.52,.38);box(black,X,1.29,f+side*.21,.06,2.5,.07);box(road,X,2.93,f+side*.72,5,.2,1.69);sign(label.toUpperCase(),X,2.85,f+side*1.6,4.5,.62,side<0?PI:0)
 act(X,f+side*.62,label,()=>{if(k==='plant')enter(a,0);else if(k==='rail')station();else if(k==='home')go(0,0,2,0);else{p.stage=Math.max(2,p.stage);go(2,0,2.5,0)}},3.5)
}
const lensRed=new T.MeshStandardMaterial({color:0xa61008,emissive:0xff1405}),lensGreen=new T.MeshStandardMaterial({color:0x136134,emissive:0x25ff89})
const marking=mat(0xd9d7c3,.04,.94)
function streetDetail(){
 let posts=[],lightBoxes=[],grates=[],rv=rng(934)
 let bars=[],dark=[],stripes=[],cracks=[]
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
 let X=i*88-25,Z=j*88,d=Math.hypot(X-x,Z-z)
 if(d>cfg.range+63)continue
 for(let s of [-1,1]){
 let U=X+7*s,W=Z-7*s
 posts.push([U,1.818,W]);lightBoxes.push([U,3.161,W])
 if(d<84){
 for(let a of [-1,1]){for(let h=0;h<3;h++)cyl([lensRed,gold,lensGreen][h],U,3.466-h*.307,W+.198*a,.111,.067,root,'z')
 sign('↑',U,2.25,W+.112*s,.39,.419,s===1?0:PI,'#fbfdf2','#244778')}
 for(let h of [0,1,2])cyl(railDark,U,.18+h*.159,W,.131,.115)
 }
 for(let k=-5;k<=5;k++)stripes.push([X+9*s,.021,Z+k,0,2.86,.009,.51])
 for(let k=0;k<4;k++){
 let m=X+13.2+k*18.17
 grates.push([m,.014,Z+s*5.48])
 for(let v=-3;v<=3;v++)bars.push([m+v*.089,.034,Z+s*5.48])
 }
 dark.push([X+43.9,.024,Z+s*5.76,0,75.4,.023,.056])
 for(let k=-1;k<=1;k++)if(k!==0)dark.push([X+44,.016,Z+s*3+k*.722,0,75,.009,.106])
 }
 for(let s of [-1,1])for(let k=2;k<9;k++)stripes.push([X,.01,Z+s*k*4.4,0,.105,.01,2])
 }
 repeated(new T.CylinderGeometry(.063,.077,3.65,9),steel,posts)
 repeated(new T.BoxGeometry(.431,1.07,.375),blackTrim,lightBoxes)
 repeated(new T.BoxGeometry(.825,.023,.556),blackTrim,grates,false)
 repeated(new T.BoxGeometry(.027,.029,.46),railGrey,bars,false)
 repeated(new T.BoxGeometry(1,1,1),marking,stripes,false)
 repeated(new T.BoxGeometry(1,1,1),treads,dark,false)
 anim.push(()=>{let stop=(t%14)>8;lensRed.emissiveIntensity=stop?2.13:.01;lensGreen.emissiveIntensity=stop?.01:2.12})
 if(city)moscowSkyline()
}
const treads=new T.MeshBasicMaterial({color:0x221f1a,transparent:true,opacity:.13,depthWrite:false})
const towerA=mat(0x304c60,.44,.246),towerB=mat(0x4e7178,.39,.19)
function skyline(){
 let rng2=rng(842)
 for(let j=0;j<9;j++){
 let X=117+j*39,Z=-525+rng2()*22,h=77+rng2()*136
 if(Math.hypot(x-X,z-Z)>400)continue
 let a=group(X,0,Z);a.rotation.y=rng2()*.39+.12
 let skin=j%2?towerA:towerB
 if(j===4)for(let k=0;k<Math.floor(h/3);k++){let r=k*.029;box(skin,0,k*3+1.46,0,25,3,19,a).rotation.y=r;box(chrome,0,k*3+2.973,0,25.1,.137,19.1,a).rotation.y=r}
 else{soft(skin,0,h/2,0,23,h,25,1.32,a)
 for(let i=3;i<h;i+=3)box(steel,0,i,0,23.17,.118,25.16,a)
 for(let q of [-1,1])for(let u=-10;u<11;u+=2.47)box(railGrey,u,h*.5,12.56*q,.115,h,.1,a)
 box(railDark,0,h+2,0,14,4,16,a)}
 coll.push([X-15,X+15,Z-15,Z+15,0,h]);batch(a)
 }
}

function rescalePhotos(){
 for(let [name,tex] of wallDetail){
 let size=cfg.quality>=3?2048:cfg.quality>=2?1024:512
 if(tex.image?.width===size)continue
 new T.ImageLoader().load('assets/textures/'+name+'_diff'+(size===2048?'_2k':'')+'.jpg',img=>{
 if(size===512){let c=canvas(size);c.drawImage(img,0,0,size,size);img=c.canvas}
 tex.image=img;tex.needsUpdate=true})
 }
}

function outside(){
 plan();chunk=Math.round(x/64)+','+Math.round(z/64)
 box(grass,0,-.16,0,1300,.26,1300)
 for(let j=-6;j<=6;j++){
 let b=j*88;box(road,b-25,-.07,0,12,.14,1200);box(road,0,-.052,b,1200,.114,12)
 for(let l=-6;l<=6;l++){let u=l*88-25;if(Math.hypot(u-x,b-z)>cfg.range+85)continue
 for(let i=1;i<10;i++)box(white,u+i*8.8,.014,b,4,.012,.14)
 cyl(steel,u+8,3.32,b+8,.081,6.64);box(steel,u+8,6.62,b+7,.12,.1,2);box(glow,u+8,6.55,b+6,.42,.14,.76)
 }}
 for(let a of world)if(Math.hypot(a.X-x,a.Z-z)<cfg.range+62)building(a)
 landscaping();cityDetails();streetDetail();busStops()
 for(let i=0;i<8;i++){
 let s=i%2?1:-1,car=sedan(i,s);anim.push(()=>car.position.set(s*(((Math.floor(t/14)*88+Math.min(t%14,8)*11)+11+176*i+(s===1?-25:25)+880)%880-440),0,(Math.floor(i/2)-1)*88+s*3))}
}
function build(menu=false){
 descent=null;rail=null;for(let a of Object.values(peers))if(a.mesh)dispose(a.mesh);if(root)dispose(root)
 root=group(0,0,0,scene);coll=[];acts=[];anim=[];target=null
 let out=([1,90,91,93].includes(zone)||onRoof())&&!menu,dark=!out&&!isResidential()&&(zone>=3||menu)
 scene.background=new T.Color(out?0xa7b7ba:0x10191d);scene.fog=new T.FogExp2(out?0xa7b7ba:0x17262a,(out?2.05/cfg.range:dark?.048:.021)*cfg.fog)
 scene.environment=sky||null;scene.environmentIntensity=out?.31:dark?.065:.16;if(out&&sky){scene.background=sky;scene.backgroundIntensity=.71;scene.backgroundBlurriness=.006}
 ambient=new T.HemisphereLight(out?0xe5f4ff:0xd5edff,0x857465,out?1.12:dark?.31:1.02);root.add(ambient)
 if(out){sun=new T.DirectionalLight(0xffd7a5,2.44);sun.position.set(x-36,34,z+17);sun.target.position.set(x,0,z);root.add(sun,sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,far:140});sun.shadow.mapSize.setScalar(cfg.quality>=3?2048:1024);sun.shadow.bias=-.00025;sun.shadow.normalBias=.016;if(zone===1)outside();else if(onRoof())residentialRoof();else if(zone===93)roofWorld();else railWorld(zone===91)}
 else if(menu)bunker(3,true);else if(isResidential())stairwell(residence(),zone%20);else if(zone===0)apartment();else if(zone===2)shop();else if(zone!==92){let uid=(zone-3)%100;if(uid===26||uid===27)factoryLevel(uid);else bunker(uid)}
 if(!menu&&zone<3&&zone!==1)upgradeRooms()
 batch(root)
 if(!out){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2100},(_,i)=>i%3===1?Math.random()*3:Math.random()*20-10),3));dust=new T.Points(g,new T.PointsMaterial({size:.013,color:0xefe0b4,transparent:true,opacity:.38}));root.add(dust);anim.push(()=>dust.position.x=Math.sin(t*.22))}
 flash=new T.SpotLight(0xffebc5,0,27,.53,.72,1.46);flash.castShadow=true;flash.shadow.bias=-.001;root.add(flash,flash.target)
 for(let key in state.drops)spawnDrop(key)
 for(let a of Object.values(peers))a.mesh=null
}
function go(n,X,Z,A=0){transit=ride=null;checkpoint=0;grounded=true;zone=n;x=X;z=Z;vy=pitch=0;y=n===90?trackHeight(Z):0;yaw=A;travel=null;build();play();save()}
function back(){if([29,30].includes(zone))return go(1,-84,-6.94,PI);let a=world.find(a=>a.id===zone-3&&['site','plant'].includes(a.k));go(1,a.X,a.Z+a.d/2+3,PI)}
function enter(a,j){
 let id=a.id,key=id+'-'+(j+10)
 if(!p.tool)return msg('Нужен инструмент','Купите ключ или болторез в строймаркете.')
 if(j===2&&(!p.lamp||(!p.charge&&!p.cells)))return msg('Темно','Нужен фонарь.')
 if(j===2&&rng(state.seed+id*5011)()>.7)return msg('Клапан закрыт','Попробуйте другой вход.')
 function start(){if(j===2)torch=true;descend(a,j,()=>go(id+3,...[[0,-10,PI],[0,10,0],[5,-8,PI]][j]))}
 if(state.open[key])return start()
 let count=0
 panel(a.label,'<p>Совместите белую метку с янтарной зоной трижды.</p><div class=bar><div id=needle></div></div><br>'+btn('Зафиксировать','hit')+' <b id=score>0 / 3</b>')
 handlers.hit=()=>{if(Math.abs(Math.sin(t*2.2))<(p.gloves?.268:.2)){count++;tone(600,.1)}else count=0;$('score').textContent=count+' / 3';if(count===3){event('open',key);start()}}
}
// Rail fleet. Distances are in metres, x forward, y measured from the rail head.
function makeTrain(type=0,count=3){
 const train=new T.Group(), PI=Math.PI, dirs=[-1,1], engine=type>=4, freight=type===5, old=type>=2
 const id=['ЭВС · 025','ЭС2 · 059','ЭП2Д · 041','ЭД4М · 203','ЭП · 112','ВЛ · 288'][type]
 const ivory=0xe7e8df, ice=0xbec8cc, ash=0x89989e,ink=0x111821,seal=0x222932,steel=0x46545c,silver=0xc9d3d6,orange=0xe4a631,blue=0x193961,red=0xc3202a,cab=0x1a3544
 const base=[ivory,0xc4ced4,0xbac1c5,0x1e6252,0x24456a,0x256062][type], stripe=[red,red,red,0xf7cf71,0xf2c06b,0xf08244][type],lower=[blue,steel,0x384958,0x123f39,0x172b3f,0x13313b][type]
 // Mesh buffers carry per-vertex paint, allowing the entire consist to be rendered in a few passes.
 function finish(metalness,roughness,other={}){return new T.MeshStandardMaterial({metalness,roughness,side:T.DoubleSide,vertexColors:true,...other})}
 const paints=makeTrain.paints??=[finish(.15,.37),finish(.39,.61),finish(.07,.68),finish(.3,.16),finish(.16,.14,{transparent:true,opacity:.36,depthWrite:false}),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})]
 for(let j of [0,3,4])paints[j].onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 reflection=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float up=reflection.y;
     float rim=pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),3.2);
     vec3 horizon=mix(vec3(.044,.056,.059),vec3(.48,.64,.75),smoothstep(-.04,.15,up));
     horizon+=vec3(.21,.18,.15)*smoothstep(.0,.07,up)*(1.-smoothstep(.07,.5,up));
     outgoingLight+=horizon*(.09+rim*.55)*pow(1.-roughnessFactor,2.);
     #include <opaque_fragment>`)
 }
 function newSet(){return paints.map(()=>({p:[],n:[],c:[],i:[]}))}
 let hull=newSet(),buffers=hull,leaves=dirs.map(newSet),wheelSet=newSet(),colors=new Map(),tubeCache=new Map(),unit=new T.BoxGeometry(),axis=new T.Vector3(0,1,0),norm=new T.Vector3(),pt=new T.Vector3(),rot=new T.Quaternion(),path=new T.Vector3()
 const tint=c=>{if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
 function solid(g,k,c,x,y,z,w,h,d,q){
   const b=buffers[k],a=g.attributes,idx=b.p.length/3,color=tint(c)
   for(let i=0;i<a.position.count;i++){
     pt.fromBufferAttribute(a.position,i).set(pt.x*w,pt.y*h,pt.z*d)
     norm.fromBufferAttribute(a.normal,i)
     if(q){pt.applyQuaternion(q);norm.applyQuaternion(q)}
     b.p.push(pt.x+x,pt.y+y,pt.z+z); b.n.push(norm.x,norm.y,norm.z); b.c.push(color.r,color.g,color.b)
   }
   for(let j of g.index.array)b.i.push(idx+j)
 }
 function block(c,x,y,z,w,h,d,k=0,rz=0){solid(unit,k,c,x,y,z,w,h,d,rz?rot.setFromAxisAngle(norm.set(0,0,1),rz):null)}
 function rod(c,a,b,r,k=1,N=8){
   if(!tubeCache.has(N))tubeCache.set(N,new T.CylinderGeometry(1,1,1,N,1))
   path.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);let h=path.length();if(h<.00001)return
   solid(tubeCache.get(N),k,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,h,r,rot.setFromUnitVectors(axis,path.normalize()))
 }
 function axle(c,x,y,z,d,r,k=1,N=16){rod(c,[x,y,z-d/2],[x,y,z+d/2],r,k,N)}
 function patch(c,k,U,W,fn){
   const b=buffers[k],color=tint(c),j0=b.p.length/3
   for(let v=0;v<=W;v++)for(let u=0;u<=U;u++){
     const P=fn(u/U,v/W),i=b.p.length/3
     b.p.push(...P);b.n.push(0,0,0);b.c.push(color.r,color.g,color.b)
     if(u&&v){let h=i-U-1;b.i.push(h-1,h,i,h-1,i,i-1)}
   }
   // Local normal sums keep adjacent profile stations smooth.
   for(let v=0;v<=W;v++)for(let u=0;u<=U;u++){
     const a=(j0+v*(U+1)+u)*3,l=u?a-3:a,r=u<U?a+3:a,d=v?a-3*(U+1):a,t=v<W?a+3*(U+1):a
     pt.set(b.p[r]-b.p[l],b.p[r+1]-b.p[l+1],b.p[r+2]-b.p[l+2])
     norm.set(b.p[t]-b.p[d],b.p[t+1]-b.p[d+1],b.p[t+2]-b.p[d+2]);pt.cross(norm).normalize()
     b.n[a]=pt.x;b.n[a+1]=pt.y;b.n[a+2]=pt.z
   }
 }
 function assemble(set){
   const g=new T.Group()
   set.forEach(({p,n,c,i},k)=>{
     if(!i.length)return
     const geom=new T.BufferGeometry()
     geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('normal',new T.Float32BufferAttribute(n,3));geom.setAttribute('color',new T.Float32BufferAttribute(c,3));geom.setIndex(i)
     let m=new T.Mesh(geom,paints[k]);m.castShadow=k<4;m.receiveShadow=k<5;g.add(m)
     p.length=n.length=c.length=i.length=0
   })
   return g
 }
 // Rounded corner glazing, rubber gasket and aluminium lip follow one contour.
 function panel(c,k,x,y,z,w,h,r,inner=0){
   const b=buffers[k],col=tint(c),m=b.p.length/3
   for(let j=0;j<2;j++)for(let i=0;i<16;i++){
     let a=PI*.5*(Math.floor(i/4)+(i%4)/3),radius=j?r:Math.max(0,r-inner)
     let X=x+Math.cos(a)*radius+(i<4||i>=12?1:-1)*(w/2-r),Y=y+Math.sin(a)*radius+(i<8?1:-1)*(h/2-r)
     if(!j&&!inner){X=x;Y=y}
     b.p.push(X,Y,z);b.n.push(0,0,1);b.c.push(col.r,col.g,col.b)
     if(j){let l=m+i,h0=m+(i+1)%16;b.i.push(l,l+16,h0+16);if(inner)b.i.push(l,h0+16,h0)}
   }
 }
 function caption(str,x,y,z,w,h,q,fg='#edf3ed',bg='#1f2d39'){
   const ctx=document.createElement('canvas');ctx.width=512;ctx.height=96;const pen=ctx.getContext('2d')
   pen.fillStyle=bg;pen.fillRect(0,0,512,96);pen.font='bold 66px Arial';pen.textAlign='center';pen.fillStyle=fg;pen.fillText(str,256,71,485)
   const map=new T.CanvasTexture(ctx);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   let a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));a.position.set(x,y,z);a.rotation.y=q;train.add(a)
 }
 // Side silhouette defined by stations [x, lower edge, roof ridge, half width, roof roll].
 const stations=[
  [[4,.79,4.15,1.66,.6],[5,.78,4.1,1.66,.59],[6,.76,3.97,1.642,.6],[7,.75,3.71,1.60,.58],[8,.7,3.28,1.53,.52],[9,.63,2.79,1.45,.5],[10,.59,2.39,1.34,.45],[10.7,.6,2.15,1.17,.4],[11.22,.68,1.96,.95,.35],[11.57,.81,1.8,.69,.33],[11.75,.94,1.61,.39,.29]],
  [[7,.79,4.15,1.66,.6],[8,.75,4.14,1.66,.59],[9,.68,4.08,1.64,.57],[9.6,.62,3.92,1.62,.51],[10.2,.57,3.48,1.58,.47],[10.9,.54,2.68,1.52,.42],[11.35,.55,2.33,1.4,.38],[11.65,.61,2.13,1.18,.31],[11.75,.7,1.96,.94,.25]],
  [[8,.79,4.15,1.66,.6],[9.8,.76,4.15,1.66,.57],[10.5,.64,4.12,1.63,.52],[10.85,.5,4.04,1.61,.45],[11.39,.48,2.72,1.54,.38],[11.61,.5,2.27,1.4,.33],[11.75,.64,2.08,1.24,.28]],
  [[8,.79,4.15,1.66,.6],[10.8,.79,4.15,1.66,.6],[11.35,.73,4.13,1.64,.52],[11.5,.64,4.04,1.6,.44],[11.64,.63,3.87,1.55,.37],[11.72,.6,2.62,1.5,.29],[11.75,.65,2.39,1.42,.23]],
  [[8,.79,4.15,1.66,.6],[10,.78,4.18,1.66,.61],[10.7,.65,4.19,1.64,.56],[11.15,.54,4.08,1.6,.43],[11.55,.57,2.82,1.52,.34],[11.75,.67,2.31,1.43,.25]],
  [[8,.79,4.15,1.66,.6],[10.7,.76,4.15,1.66,.6],[11.25,.66,4.13,1.65,.51],[11.54,.62,3.98,1.59,.46],[11.69,.63,2.66,1.54,.32],[11.75,.65,2.34,1.42,.24]]
 ][type]
 function interp(a,b,q){return a*(1-q)+b*q}
 function sample(x){
   let i=0;while(i<stations.length-2&&x>stations[i+1][0])i++
   let a=stations[i],b=stations[i+1],t=(x-a[0])/(b[0]-a[0])
   return a.map((v,k)=>{
     if(!k)return x
     const slope=j=>(stations[j+1][k]-stations[j][k])/(stations[j+1][0]-stations[j][0])
     const tangent=j=>{
       if(j===0)return 0
       if(j===stations.length-1)return slope(j-1)
       let a=slope(j-1),b=slope(j)
       return a*b<=0?0:2*a*b/(a+b)
     }
     return interp(v,b[k],t*t*(3-2*t))+(tangent(i)*(1-t)-tangent(i+1)*t)*t*(1-t)*(b[0]-a[0])
   })
 }
 const crest=(x,z,dy=0)=>{let [,l,h,w,r]=sample(x);return [x,h-r*(.24*z*z+.76*z**8)+dy,z*w]}
 const flank=(x,s,u,d=0)=>{let [,l,h,w,r]=sample(x);return [x,interp(l,h-r,u),s*(w+d)]}
 const lead=stations[0][0]
 function nose(){
   let end=stations.at(-1)
   for(let i=1;i<stations.length;i++){
     let a=stations[i-1][0],b=stations[i][0]
     let paint=type===1||type===2?stripe:base
     patch(paint,0,4,28,(u,v)=>crest(interp(a,b,u),v*2-1))
     for(let s of dirs){
       for(let [lo,hi,c] of [[0,.17,lower],[.17,.21,ice],[.21,.30,stripe],[.30,1,paint]]){
         patch(c,0,4,1,(u,v)=>flank(interp(a,b,u),s,interp(lo,hi,v)))
       }
     }
     patch(ink,1,4,1,(u,v)=>{let [X,L,H,W]=sample(interp(a,b,u));return [X,L,W*(2*v-1)]})
   }
   let [noseX,floor,high,wide,dome]=end
   patch(type===1||type===2?stripe:base,0,24,1,(u,v)=>[noseX,interp(floor,crest(noseX,2*u-1)[1],v),wide*(2*u-1)])
   let [windStart,windEnd]=[[6.36,8.91],[9.58,10.97],[10.87,11.43],[11.655,11.724],[11.18,11.59],[11.56,11.7]][type]
   const screen=(u,v,d=0)=>{
     let z=u*interp(old?.895:.74,old?.92:.84,v),x=interp(windStart,windEnd,v)+(windEnd-windStart)*u*u*(old?-.025:-.117)
     x=Math.min(x,11.75)
     let a=crest(x,z,d*(type<2?.72:.15));a[0]+=d*(type<2?.7:1);return a
   }
   patch(ink,0,24,10,(u,v)=>screen(2*u-1,v,.018))
   for(let s of dirs){
     patch(cab,3,12,10,(u,v)=>screen(s*interp(old?.032:.009,.94,u),interp(.072,.91,v),.035))
     let w1=screen(s*.68,.89,.053),w3=screen(s*.08,.36,.058)
     let k0=w1,k1=w3
     for(let i=1;i<=5;i++){
       let u=i/5,b=screen(s*interp(.68,.365,u),interp(.89,.544,u),.052),c=screen(s*interp(.08,.69,u),interp(.36,.751,u),.058)
       rod(ink,k0,b,.017);rod(ink,k1,c,.021);k0=b;k1=c
     }
     let x0=lead+.35,x1=Math.min(windStart-.14,11.08)
     patch(ink,0,10,1,(u,v)=>flank(interp(x0,x1+.27*(1-v),u),s,interp(.56,.977,v),.013))
     patch(cab,3,10,1,(u,v)=>flank(interp(x0+.072,x1-.08+.25*(1-v),u),s,interp(.591,.94,v),.019))
     if(type<2){
       patch(ink,0,8,5,(u,v)=>crest(interp(type?11.02:9.18,type?11.49:10.8,u),s*(.69+v*.225-.26*u),.022))
       patch(0xfff3c1,5,8,3,(u,v)=>crest(interp(type?11.11:9.44,type?11.42:10.61,u),s*(.75+.062*v-.21*u),.042))
       patch(0xffe1ae,5,8,3,(u,v)=>crest(interp(type?11.12:9.69,type?11.38:10.47,u),s*(.83+.032*v-.20*u),.044))
     }else{
       let z=.97*s
       block(ink,11.768,1.83,z,.062,.36,.59,1)
       for(let j of dirs){
         let Z=z+j*.138
         rod(ash,[11.8,1.82,Z],[11.83,1.82,Z],.119,1,16)
         rod(s===j?0xff4534:0xfff1bb,[11.83,1.82,Z],[11.845,1.82,Z],.087,5,16)
       }
       block(stripe,11.761,1.45,s*.945,.025,.105,.84)
       rod(silver,[11.82,2.08,.48*s],[11.82,2.08,1.31*s],.018)
       for(let j=0;j<3;j++)block(ink,10.6,.72+j*.22,s*1.59,.64,.06,.22,1)
     }
   }
   if(old){
     block(lower,11.776,.77,0,.09,.51,2.647,1)
     block(ink,11.812,1.203,0,.061,.121,2.38,1)
     for(let s of dirs){
       rod(ash,[11.791,2.082,.48*s],[11.824,2.082,.48*s],.021)
       rod(ash,[11.791,2.082,1.31*s],[11.824,2.082,1.31*s],.021)
       for(let i=0;i<4;i++)block(steel,11.821,.643+i*.086,.898*s,.04,.035,.736,1)
       for(let i of dirs){
         let L=(.66+i*.123)*s
         rod(ink,[11.87,1.175,L],[12.015,.941,L],.043)
         rod(i===1?red:orange,[12.015,.941,L],[11.999,.86,L],.046)
       }
     }
     block(ink,11.82,.97,0,.2,.43,.72,1);block(steel,11.95,.98,0,.34,.23,.35,1)
     block(ink,12.098,.99,0,.12,.27,.45,1)
     caption(id,11.799,1.91,0,1.18,.23,PI/2)
     rod(ink,[10.75,4.074,0],[11.64,4.074,0],.185,1,20)
     rod(ash,[11.63,4.074,0],[11.65,4.074,0],.164,1,20)
     rod(0xffe4a3,[11.65,4.074,0],[11.66,4.074,0],.137,5,20)
   }else{
     block(ink,11.753,1.2,0,.024,.27,wide*1.64,1)
     block(lower,11.754,type===0?.994:.811,0,.037,type===0?.101:.214,wide*1.99)
     if(type===0)block(stripe,11.751,1.054,0,.022,.038,.776)
     for(let s of dirs){
       let Q=(a,u)=>flank(a,s,u,.009)
       let hingeX=type===0?10.627:11.212
       patch(type===0?ash:0x7d1821,1,2,1,(u,v)=>Q(hingeX+.012*u,.082+.91*v))
       patch(type===0?ash:0x7d1821,1,16,1,(u,v)=>crest(hingeX+.012*v,s*u,.008))
       for(let i=0;i<4;i++){
         let P=Q(hingeX-.038,i*.184+.315)
         axle(ash,...P,.019,.018,1,6)
       }
       for(let a=lead+.17;a<9.88;a+=1.63){
         patch(ash,1,1,1,(u,v)=>Q(a+.011*u,.03+.279*v))
       }
       for(let i=0;i<4;i++)patch(ink,1,5,1,(u,v)=>Q(interp(type===0?6.31:9.58,type===0?7.46:10.39,u),.047+.022*i+.012*v))
     }
     for(let j=-1;j<=1;j++)block(steel,11.772,1.2+j*.071,0,.021,.026,wide*1.51,1)
     if(type===1)caption(id,11.768,1.64,0,1.11,.185,PI/2)
   }
   for(let s of dirs){
     let x=lead+.083
     // the cab shell has its own expansion joint and side access panels.
     patch(steel,1,1,1,(u,v)=>flank(x+.017*u,s,v,.008))
     let p=lead+.554
     for(let i=0;i<3;i++){
       let x=p+i*.484
       patch(ash,1,2,1,(u,v)=>flank(x+u*.402,s,.411+.018*v,.016))
       for(let j=0;j<2;j++){
         let a=flank(x+.044+.298*j,s,.421,.02)
         axle(ink,...a,.034,.012,1,6)
       }
     }
     let hinge=flank(lead+.354,s,.72,.009),pivot=[hinge[0]+.131,hinge[1]-.082,hinge[2]+s*.28]
     rod(steel,hinge,pivot,.024)
     block(ink,pivot[0],pivot[1]+.106,pivot[2],.091,.282,.137,1)
     block(silver,pivot[0]-.048,pivot[1]+.115,pivot[2],.01,.233,.107,3)
   }
   block(0x8f969a,lead+.018,2.468,0,.072,2.474,3.16,1)
   block(cab,lead-.046,2.52,0,.09,2.5,1.07,0)
   block(ink,lead-.095,2.83,0,.024,.54,.59,3)
   block(silver,lead-.116,2.246,-.389,.04,.046,.187,1)
   for(let s of dirs)block(ash,lead-.109,2.411,.532*s,.042,2.347,.025,1)
   caption('ВАГОН   01',lead-.116,3.352,0,.92,.178,-PI/2,'#ffd371','#17252b')
 }

 // Underframes, brake cylinders, coil springs, gear boxes and axles
 const wheelSpots=[]
 function chassis(C){
   block(ink,C+(C?0:-1.092),1.076,0,C?23.17:20.986,.195,2.69,1)
   for(let s of dirs){
     let X=C+7.74*s
     block(ink,X,.76,0,3.74,.23,2.22,1)
     for(let t of dirs){
       block(steel,X,.64,t*1.01,3.68,.26,.18,1)
       block(ink,X,.54,t*1.07,3.27,.082,.18,1)
       axle(ink,X,.586,1.16*t,.26,.22)
       axle(ash,X,.586,1.295*t,.04,.14)
       for(let j of dirs){
         rod(ink,[X+j*.58,.62,t*1.095],[X+j*.58,.968,t*1.095],.173,1,10)
         for(let i=0;i<4;i++)rod(steel,[X+j*.58,.64+i*.08,t*1.095],[X+j*.58,.683+i*.08,t*1.095],.197,1,10)
         block(steel,X+j*1.24,.448,t, .581,.373,.21,1)
       }
       wheelSpots.push(X+t*1.24)
       axle(ink,X+t*1.24,.444,0,2.27,.116,1,10)
     }
     for(let j=-1;j<2;j++){
       let b=C+3.43*j
       block(steel,b,.816,s*.745,3.11,.6,1.079,1)
       block(ink,b,.806,s*1.289,2.89,.48,.024,1)
       for(let h=-2;h<3;h++)block(ash,b,.804+h*.085,s*1.313,2.77,.023,.033,1)
       for(let t of dirs)block(steel,b+t*1.1,.807,s*1.341,.074,.48,.042,1)
     }
   }
 }
 buffers=wheelSet
 for(let j of dirs){
   axle(ink,0,0,j*.699,.034,.466,1,20);axle(ash,0,0,j*.786,.145,.444,1,24)
   axle(ink,0,0,j*.861,.021,.391,1,20);axle(steel,0,0,j*.898,.053,.262,1,20)
   axle(steel,0,0,j*1.147,.16,.16,1,16);axle(ice,0,0,j*1.247,.032,.093,1,10)
   for(let k=0;k<5;k++)axle(ash,.123*Math.sin(k*2*PI/5),.123*Math.cos(k*2*PI/5),j*1.243,.025,.022,1,6)
 }
 buffers=hull
 function roof(X,L){
   let a=X-L*.5,b=X+L*.5
   patch(old?ash:ice,0,1,28,(u,v)=>[interp(a,b,u),4.15-.6*(.24*(v*2-1)**2+.76*(v*2-1)**8),1.66*(2*v-1)])
   block(0xd3d0c5,X,3.653,0,L,.1,3.206,2)
   for(let j=a+.667;j<b;j+=2.47){
     block(ash,j,3.593,0,.015,.035,1.915,1)
     if(j+.701<b){
       block(steel,j+.447,3.592,0,.424,.024,.423,1)
       for(let i=-2;i<=2;i++)block(ash,j+.447+.073*i,3.577,0,.038,.016,.359,1)
     }
   }
   for(let s of dirs){
     block(ash,X,3.65,s*1.526,L,.132,.137,1)
     block(0xb8b4a9,X,3.57,s*1.538,L,.184,.073,2)
     block(ice,X,3.51,s*1.31,L,.064,.473,1)
     block(steel,X,3.56,s*1.083,L,.093,.042,1)
     block(0xffedbe,X,3.59,s*.674,L-.39,.047,.098,5)
     for(let q=a+1.34;q<b-.04;q+=2.39) block(silver,q,3.542,s*1.34,.06,.215,.41,1)
   }
   // Raised air-conditioning housings with finned side intakes
   for(let q=a+3;q<b-1.9;q+=12.7){
     block(steel,q,4.145,0,3.84,.17,1.78,1)
     block(ash,q,4.26,0,3.71,.196,1.65,1)
     for(let s of dirs){
       block(ink,q,4.255,s*.83,3.33,.118,.03,1)
       for(let h=-5;h<=5;h++)block(ash,q+h*.29,4.26,s*.853,.049,.153,.027,1)
       rod(ink,[q+s*.91,4.34,0],[q+s*.91,4.389,0],.601,1,20)
       for(let j=-5;j<=5;j++)block(steel,q+s*.91+j*.1,4.394,0,.034,.019,2*Math.sqrt(.353-.01*j*j),1)
     }
   }
 }
 function collector(X){
   block(ink,X,4.154,0,3.36,.141,1.47,1)
   for(let s of dirs)for(let t of dirs){
     for(let j=0;j<4;j++)rod(0x742d1d,[X+s*1.32,4.21+j*.057,.556*t],[X+s*1.32,4.249+j*.057,.556*t],.132,1,9)
     block(ash,X,4.447,t*.557,2.88,.083,.089,1)
   }
   for(let s of dirs){
     rod(steel,[X+1.24,4.46,.551*s],[X-1.21,5.036,.36*s],.063)
     rod(ink,[X-1.21,5.036,.36*s],[X+.5,5.767,.271*s],.041)
     rod(steel,[X-1.115,5.08,.36*s],[X+.403,5.644,.272*s],.031)
     rod(ink,[X+.5,5.765,s*.26],[X+.5,5.839,s*.72],.034)
     for(let i of dirs)rod(steel,[X+.5+i*.113,5.867,s*.83],[X+.5+i*.113,5.689,s*1.064],.024)
     axle(ink,X+.5+s*.113,5.868,0,1.713,.029,1,8)
   }
   axle(steel,X-1.212,5.034,0,.859,.099,1,10)
   axle(steel,X+.5,5.767,0,1.66,.054,1,10)
 }
 function gangway(C){
   // flexible bellows straddle the 0.5 m gap
   block(steel,C,1.23,0,.71,.091,1.44,1)
   block(ink,C,3.562,0,.71,.163,1.526,1)
   for(let s of dirs){
     block(ink,C,2.39,s*.754,.61,2.34,.136,1)
     for(let j=-2;j<=2;j++)block(steel,C+.11*j,2.378,s*.829,.055,2.4,.078,1)
   }
   block(ink,C,.96,0,.73,.242,.428,1)
 }
 function endcap(X,closed){
   for(let s of dirs){
     block(ash,X,2.364,s*1.158,.096,2.427,.966,0)
     block(steel,X,2.337,s*.658,.12,2.292,.075,1)
   }
   block(ash,X,3.68,0,.105,.45,2.772,0)
   patch(ash,1,1,24,(u,v)=>[X-.053,interp(3.558,4.15-.6*(.24*(2*v-1)**2+.76*(2*v-1)**8),u),1.66*(2*v-1)])
   if(closed){
     block(steel,X,2.437,0,.126,2.23,1.342,0)
     block(cab,X,2.766,0,.138,.75,.65,3)
     for(let s of dirs)rod(0xff3631,[X-.083,1.813,s*1.23],[X-.04,1.813,s*1.23],.113,5,12)
   }
 }
 const doorXs=[]
 function entry(X){
   doorXs.push(X)
   for(let s of dirs){
     let z=s*1.623
     for(let t of dirs){
       block(ink,X+t*.785,2.371,z,.081,2.258,.196,1)
       block(ash,X+t*.795,2.364,s*1.54,.07,2.212,.105,1)
       rod(silver,[X+.91*t,1.284,s*1.19],[X+.91*t,3.62,s*1.19],.026)
       if(old)rod(silver,[X+.903*t,1.358,s*1.756],[X+.903*t,2.46,s*1.756],.022)
       let q=X+t*.365
       buffers=leaves[t>0?1:0]
       block(type===3?base:stripe,q,1.714,s*1.665,.727,.89,.091)
       block(type===3?base:stripe,q,3.245,s*1.665,.727,.413,.091)
       for(let u of dirs)block(type===3?base:stripe,q+u*.288,2.588,s*1.665,.151,.925,.091)
       block(ink,X+.018*t,2.357,s*1.658,.045,2.17,.123,1)
       panel(ink,1,q,2.592,s*1.718,.57,1.037,.128,.086)
       panel(0x31657f,4,q,2.592,s*1.656,.488,.943,.098)
       panel(silver,1,q,1.463,s*1.718,.587,.153,.039)
       panel(ink,1,q,1.861,s*1.722,.109,.108,.054)
       panel(0x88da9d,5,q,1.86,s*1.728,.063,.063,.031)
       buffers=hull
     }
     block(ink,X,3.481,z,1.638,.141,.206,1)
     block(steel,X,3.496,s*1.49,1.827,.191,.143,1)
     block(0xfaffdd,X,3.416,s*1.397,.683,.032,.079,5)
     for(let q of dirs){
       block(steel,X+.721*q,2.301,s*1.482,.046,2.112,.081,1)
       rod(orange,[X+.836*q,1.426,s*1.241],[X+.836*q,3.369,s*1.241],.026)
     }
     block(0xfdc46a,X,3.472,s*1.739,.35,.038,.026,5)
     for(let j=0;j<(old?3:1);j++){
       block(steel,X,1.221-j*.18,s*1.592,1.596,.094,.302,1)
       block(orange,X,1.238-j*.18,s*1.753,1.57,.03,.034,0)
     }
   }
 }
 function windows(A,B,s,hasGlass,coach){
   if(B-A<.03)return
   let w=B-A,X=(A+B)*.5,z=s*1.61
   const paint=coach&&type===4?ice:base
   block(paint,X,1.593,z,w,1.008,.104)
   block(paint,X,3.38,z,w,.357,.104)
   block(lower,X,1.008,z,w,.444,.107)
   block(stripe,X,1.494,s*1.669,w,.237,.023)
   block(old?stripe:lower,X,3.425,s*1.666,w,.083,.015)
   if(old)for(let i=0;i<4;i++)block(ice,X,1.74+i*.074,s*1.672,w,.024,.022)
   if(!hasGlass){block(paint,X,2.648,z,w,1.115,.104);return}
   const n=Math.max(1,Math.round(w/(type===1?2.087:1.722))),pitch=w/n
   for(let i=0;i<n;i++){
     let x=A+(i+.5)*pitch,dw=pitch-(old?.36:.23)
     for(let q of dirs){
       block(old?paint:ink,x+q*(dw+pitch)/4,2.65,z,(pitch-dw)/2,1.116,.109)
       block(old?paint:ink,x,2.65+q*.503,z,dw,.113,.109)
     }
     panel(ink,1,x,2.65,s*1.672,dw+.094,1.107,.147,.108)
     panel(old?silver:steel,1,x,2.65,s*1.677,dw+.052,1.066,.136,.025)
     panel(0x285373,4,x,2.65,s*1.612,dw+.03,1.059,.099)
     panel(steel,1,x,2.65,s*1.549,dw+.121,1.112,.135,.092)
     block(ash,x,2.085,s*1.494,dw+.078,.062,.201,1)
     block(0xd1cfbc,x,3.203,s*1.464,dw+.088,.086,.13,2)
     block(0x687984,x,3.098,s*1.498,dw-.02,.11,.032,2)
     if(type===3||type===4){
       block(ash,x,2.877,z,dw,.041,.125,1)
       block(ash,x,3.027,z,.043,.292,.124,1)
     }
     if(old||!(i%2))block(ash,x+pitch*.49,1.673,s*1.681,.012,.853,.016,1)
   }
 }
 // Aisle remains clear at |z| < .46. Upholstery is batched with the carriage.
 function seats(a,b){
   let n=Math.max(1,Math.floor((b-a)/1.064)),step=(b-a)/n
   for(let j=0;j<n;j++){
     let X=a+(j+.5)*step,dir=j<n*.5?1:-1
     for(let s of dirs){
       block(steel,X,1.479,s*.921,.205,.39,.401,1)
       block(ink,X,1.647,s*.971,.487,.063,.964,2)
       for(let u of dirs){
         let z=s*(.971+u*.241),cloth=[0x334b69,0x475673,0x245973,0x30594c,0x6f4042][type]
         block(cloth,X,1.723,z,.479,.124,.461,2)
         block(cloth,X-.248*dir,2.01,z,.136,.73,.459,2,.112*dir)
         block(cloth,X-.305*dir,2.397,z,.154,.182,.407,2,.111*dir)
         block(steel,X-.333*dir,2.065,z,.035,.351,.334,2,.111*dir)
         block(ash,X-.354*dir,2.035,z,.016,.263,.302,2,.111*dir)
         block(ink,X-.376*dir,2.218,z,.021,.041,.089,2)
         block(ice,X-.347*dir,1.907,z,.025,.028,.261,2,.111*dir)
         // Three sewn panels over the curved headrest bolster.
         let cover=type===3?ash:0xddd6bf
         let curve=(u,v,w)=>[X-dir*(.31+.084*Math.cos(PI*u)),2.463+.081*Math.sin(PI*u)+w,z+v*.168]
         patch(cover,2,6,1,(u,v)=>curve(u,v*2-1,0))
         for(let side of dirs){
           patch(cover,2,1,1,(u,v)=>curve(side===1?0:1,u*2-1,-.078*v))
           patch(cover,2,6,1,(u,v)=>[X-dir*(.31+.084*Math.cos(PI*u)),2.459+.081*Math.sin(PI*u)*(1-v),z+side*.168])
         }
       }
       block(steel,X,1.896,s*.502,.415,.06,.062,1)
       block(type===3?0x386255:0x4d6671,X-.248*dir,2.103,s*.539,.159,.593,.126,2,.111*dir)
     }
   }
 }
 function coach(C,front,rear){
   let A=C-11.75,B=front?lead:C+11.75,W=B-A,X=(A+B)/2
   block(steel,X,1.197,0,W,.166,3.246,2)
   block(0x49535d,X,1.282,0,W,.009,.95,2)
   for(let s of dirs)block(silver,X,1.286,.458*s,W,.007,.023,2)
   roof(X,W)
   let doors=front?[-9.3]:[C-9.3,C+9.3]
   for(let d of doors)entry(d)
   for(let s of dirs){
     windows(A,doors[0]-.8,s,false,!front)
     windows(doors[0]+.8,front?B:doors[1]-.8,s,true,!front)
     if(!front)windows(doors[1]+.8,B,s,false,true)
     caption((front?id:'0'+(Math.round(-C/24)+1)+'    /    025'),A+1.059,2.682,1.674*s,1.536,.309,s>0?0:PI,'#ffd07a','#111b22')
   }
   seats(doors[0]+1.26,front?B-.73:doors[1]-1.26)
   endcap(A+.05,rear)
   if(!front)endcap(B-.05,false)
   if(!rear)gangway(C-12)
 }

 function locomotive(){
   let A=-11.75,B=lead,X=(A+B)*.5,W=B-A
   roof(X,W)
   block(base,X,2.164,0,W,2.765,3.32)
   block(lower,X,1.024,0,W+.017,.506,3.355)
   block(stripe,X,1.496,0,W+.019,.247,3.357)
   for(let s of dirs){
     let z=1.683*s
     block(stripe,X,3.343,z,W,.102,.05)
     for(let j=-3;j<=3;j++){
       let xx=j*1.961-1.75
       panel(ink,1,xx,2.785,z,1.718,.738,.118)
       for(let l=-3;l<=3;l++)block(steel,xx,2.785+.088*l,z+.018*s,1.551,.048,.039,1)
       for(let l=-1;l<=1;l++)block(ash,xx+l*.65,2.785,z+.048*s,.031,.667,.047,1)
       for(let l=-2;l<=2;l++)block(ash,xx,1.976+.079*l,z,1.911,.023,.032,1)
     }
     for(let u of dirs){
       let D=X+u*(W/2-1.205)
       panel(ink,1,D,2.289,z,.983,2.353,.121)
       panel(stripe,0,D,2.289,z+s*.013,.917,2.299,.101)
       panel(ink,1,D,2.767,z+s*.022,.709,.917,.108)
       panel(cab,3,D,2.767,z+s*.028,.65,.847,.074)
       for(let i of dirs)rod(silver,[D+i*.592,.857,s*1.747],[D+i*.592,2.466,s*1.747],.028)
       for(let j=0;j<3;j++)block(steel,D,.666+.199*j,s*1.666,1.092,.078,.28,1)
     }
     caption(id,X,2.014,s*1.719,2.21,.477,s>0?0:PI)
   }
   endcap(-11.69,true)
   collector(5.25);collector(-4.43)
 }
 function freightCar(C,j){
   block(steel,C,1.173,0,23.51,.175,3.076,1)
   if(j%2){
     // Pair of short tank containers with rounded end shells.
     for(let q of dirs){
       let X=C+q*5.776
       let c=q===1?0xbab6a6:0x688686
       patch(c,0,32,24,(u,v)=>{
         let a=PI*(u-.5),theta=2*PI*v
         let R=1.372*(Math.abs(a)<1.06?1:Math.cos((Math.abs(a)-1.06)*PI/(PI-2.12)))
         return [X+5.51*Math.sin(a),2.745+R*Math.sin(theta),R*Math.cos(theta)]
       })
       for(let u of dirs){
         block(steel,X+3.41*u,1.483,0,.359,.387,2.44,1)
         rod(steel,[X+3.41*u-.084,2.745,0],[X+3.41*u+.084,2.745,0],1.386,1,28)
         block(ash,X,4.244,u*.594,2.52,.081,.049,1)
         for(let v of dirs)rod(ash,[X+v*1.238,3.853,.594*u],[X+v*1.238,4.232,.594*u],.033)
         for(let v of dirs)rod(ash,[X+.273*v,1.347,u*1.48],[X+.273*v,4.071,u*1.48],.028)
         for(let l=0;l<10;l++)rod(ash,[X-.267,1.413+l*.284,u*1.48],[X+.267,1.413+l*.284,u*1.48],.026)
         caption('72 '+(83122+j*12),X+1.861,2.744,u*1.384,1.736,.308,u>0?0:PI)
       }
       rod(steel,[X,4.074,0],[X,4.33,0],.371,1,20)
       rod(ash,[X,4.318,0],[X,4.421,0],.409,1,20)
     }
   }else{
     for(let q of dirs){
       let X=C+q*5.82,c=q===1?0x96412e:0x2c585f
       block(c,X,2.647,0,11.31,2.751,2.832)
       for(let s of dirs){
         for(let k=0;k<34;k++)block(c,X+(k-16.5)*.32,2.648,s*1.447,.153,2.587,.089)
         for(let h of [1.34,3.988])block(steel,X,h,s*1.448,11.368,.129,.136,1)
         for(let h of dirs)block(steel,X+h*5.584,2.657,s*1.438,.168,2.731,.172,1)
         caption('СТЕПЬ  /  025',X-2.056,3.266,s*1.496,3.7,.696,s>0?0:PI)
         for(let j of dirs)rod(ash,[X+5.685*s,1.428,j*1.003],[X+5.685*s,3.928,j*1.003],.038)
       }
     }
   }
 }
 nose()
 for(let j=0;j<count;j++){
   let X=-24*j
   chassis(X)
   if(!j&&engine)locomotive()
   else if(freight)freightCar(X,j)
   else coach(X,j===0,j===count-1)
   if(j!==count-1&&((engine&&!j)||freight))block(ink,X-12,1,0,1.031,.21,.433,1)
 }
 if(!engine)collector(-2.3)
 train.add(assemble(hull))
 const moving=leaves.map(set=>assemble(set));train.add(...moving)
 const wheelGeom=assemble(wheelSet).children[0].geometry
 const rollers=new T.InstancedMesh(wheelGeom,paints[1],wheelSpots.length)
 rollers.castShadow=true;rollers.receiveShadow=true;train.add(rollers)
 const transform=new T.Matrix4()
 train.userData.wheels=metres=>{
   transform.makeRotationZ(-metres/.444)
   wheelSpots.forEach((X,i)=>rollers.setMatrixAt(i,transform.setPosition(X,.444,0)))
   rollers.instanceMatrix.needsUpdate=true
 }
 train.userData.wheels(0)
 train.userData.doors=f=>{
   const amount=Math.max(0,Math.min(1,f))
   moving[0].position.x=-amount*.754;moving[1].position.x=amount*.754;moving[0].scale.z=moving[1].scale.z=1+.071*Math.min(1,amount*5)
 }
 train.userData.entrances=doorXs
 train.userData.seat=[engine&&count>1?-31.48:-7.48,2.574,1.16]
 train.userData.top=4.15
 train.name=id
 unit.dispose();tubeCache.forEach(g=>g.dispose())
 return train
}


let transit=null,bus=null,excursion=false
const routeZ=[-325,-147,-16,193],routeNames=['Северная роща','Энергетиков','Центральная','Промзона'],busRed=mat(0xbd4929,.2,.39),seatCloth=mat(0x26465b),busGlass=mat(0x61899a,.13,.22)
busGlass.transparent=true;busGlass.opacity=.28;busGlass.depthWrite=false
function shuttle(){
 let a=group(),o=group(0,0,0,a)
 const part=(m,X,Y,Z,w,h,d)=>box(m,X,Y,Z,w,h,d,a)
 soft(white,0,.81,0,2.54,.98,11.43,.125,a)
 part(black,0,.45,0,2.58,.19,11.29);part(road,0,1.314,0,2.49,.061,11.14)
 soft(white,0,3,0,2.57,.38,11.42,.14,a)
 soft(railGrey,.19,3.23,1.83,1.68,.252,3.5,.09,a)
 for(let j of [-1,1]){
 part(busRed,1.272*j,.83,0,.04,.37,11.29)
 part(blackTrim,j*1.26,2.056,.42,.06,1.56,.094)
 for(let k=0;k<9;k++){
 let n=-5.55+k*1.237
 part(railDark,j*1.23,2.04,n,.105,1.73,.089)
 if(j!==1||k!==0)part(busGlass,j*1.23,2.06,n+.62,.047,1.54,1.178)
 part(blackTrim,j*1.238,2.531,n+.6,.092,.05,1.205)
 }
 part(blackTrim,j*1.23,2.04,5.552,.101,1.73,.105)
 for(let k of [-1,1]){
 let z=k*3.45;cyl(blackTrim,j*1.133,.537,z,.538,.383,a,'x')
 cyl(railGrey,j*1.331,.537,z,.331,.037,a,'x');cyl(blackTrim,j*1.36,.537,z,.202,.042,a,'x')
 for(let l=0;l<8;l++)cyl(chrome,j*1.39,.537+.14*Math.sin(l*PI/4),z+.14*Math.cos(l*PI/4),.023,.042,a,'x')
 }
 part(glow,.91*j,.86,-5.712,.472,.16,.04)
 part(tail,.96*j,.922,5.709,.241,.432,.044)
 cyl(gold,j*.551,2.59,0,.027,10.6,a,'z')
 for(let k=0;k<7;k++){
 let z=-2.87+k*1.22
 soft(seatCloth,.837*j,1.697,z,.62,.12,.54,.059,a)
 soft(seatCloth,.837*j,2.016,z+.292,.62,.727,.108,.049,a)
 part(railGrey,j*.86,1.495,z,.14,.32,.22)
 if(k%3===0)cyl(gold,j*.481,2.046,z+.341,.026,1.43,a)
 }}
 for(let j of [-1,1]){part(busGlass,0,2.018,5.598*j,2.41,1.479,.077);part(blackTrim,0,2.721,5.662*j,2.44,.408,.087)}
 sign('25   ЦЕНТРАЛЬНАЯ',0,2.746,-5.722,2.11,.316,PI,'#ffb858','#111515',a)
 sign('25',0,2.746,5.722,.59,.32,0,'#ffb858','#111515',a)
 soft(black,-.7,1.49,-5.163,.968,.311,.77,.086,a);ring(railDark,-.65,1.69,-4.831,.22,.024,a).rotation.x=1.12
 part(glow,0,2.788,0,.23,.037,9.77)
 box(busGlass,1.245,2.087,0,.081,1.531,1.16,o)
 for(let s of [-1,1])box(railDark,1.249,2.087,s*.58,.09,1.577,.069,o)
 batch(a);ao(0,.021,0,3.9,13.6,a)
 a.userData.slide=o;return a
}
function busStops(){
 for(let j=0;j<routeZ.length;j++){
 let u=routeZ[j]
 if(Math.hypot(x+18,z-u)>cfg.range+40)continue
 for(let s of [-1,1]){
 box(railBlue,-16.78,1.48,u+s*2.36,.12,2.96,.12);box(railBlue,-19,1.48,u+s*2.36,.12,2.96,.12)
 box(busGlass,-17.87,1.38,u+s*2.36,2.11,2.65,.04)
 }
 box(busGlass,-16.8,1.396,u,.059,2.67,4.67);box(railGrey,-17.86,2.93,u,2.84,.145,5.38)
 box(gold,-19.23,2.83,u,.075,.21,5.35);box(floorMat,-17.9,.017,u,2.34,.045,5.45)
 prop('painted_wooden_bench',-17.31,.044,u,.88,-PI/2)
 sign('25  /  '+routeNames[j].toUpperCase(),-17.1,2.316,u,4.012,.53,-PI/2)
 sign('25',-17.84,2.396,u+2.448,.854,.5)
 coll.push([-17.47,-16.5,u-2.32,u+2.32,0,3])
 act(-18.85,u,'Автобус 25 · '+routeNames[j],()=>{panel('Маршрут 25　 ·　 30 ₸',routeNames.map((n,i)=>btn(n,'ride'+i,i===j||p.cash<30)).join(''));routeZ.forEach((q,i)=>handlers['ride'+i]=()=>{
 p.cash-=30;transit={time:0,from:u,to:q,index:i,duration:Math.abs(q-u)/17+4};play();yaw=-1.82;pitch=-.1;torch=false
 })},4.8)
 }
 bus=shuttle()
 anim.push(()=>{if(!transit){
 let n=t/17,j=Math.floor(n)%6,b=k=>routeZ[3-Math.abs(3-k%6)],u=clamp((n%1-.22)/.78,0,1)
 bus.position.set(-21.63,0,T.MathUtils.lerp(b(j),b(j+1),.5-.5*Math.cos(PI*u))+4.94)
 bus.rotation.y=j<3?PI:0;bus.userData.slide.position.z=-4.94+(u===0?1.11:0)
 }})
}
function busTravel(dt){
 let b=transit,u=b.time+=dt,n=clamp((u-2.1)/b.duration,0,1),d=Math.sign(b.to-b.from)
 let h=.5-.5*Math.cos(PI*n)
 x=-21.63-d*.81;z=b.from+h*(b.to-b.from)
 if(chunk!==Math.round(x/64)+','+Math.round(z/64))build()
 bus.position.set(-21.63,0,z);bus.rotation.y=d>0?PI:0
 bus.userData.slide.position.z=-4.94+1.11*clamp(Math.max(1.53-u,u-b.duration-2),0,1)
 cam.position.set(x,2.283+Math.sin(t*23)*.012*Math.sin(PI*n),z-.27*d);cam.rotation.set(pitch,yaw,0,'YXZ')
 $('prompt').textContent='';$('info').innerHTML='<b>25 · '+routeNames[b.index]+'</b>　'+Math.ceil(b.duration+3.3-u)+' с'
 if(u>b.duration+3.3){transit=null;go(1,-18.5,b.to,-PI/2)}
}

const curtain=mat(0x9c8664),denim=mat(0x30373b),leather=mat(0x271e17,.04,.44),fabric=mat(0x51584b),skin=mat(0xbf8765),tail=mat(0x731514,.09,.31),blackTrim=mat(0x1b2121,.1,.42)
const foliage=(()=>{
 let c=canvas(512),r=rng(387)
 function branch(X,Y,angle,h,level){
 let u=X+Math.cos(angle)*h,v=Y+Math.sin(angle)*h
 c.lineWidth=level*.8+1;c.strokeStyle='#483e2d';c.beginPath();c.moveTo(X,Y);c.lineTo(u,v);c.stroke()
 if(level>0)for(let j=-1;j<=1;j++)branch(u,v,angle+j*(.44+r()*.56),h*(.53+r()*.32),level-1)
 if(level<3)for(let j=0;j<14;j++){
 let a=r()*PI*2;c.fillStyle=['#3a4b25','#7d9241','#506626','#759145','#3a552e','#a0ab67'][Math.floor(r()*6)]
 c.beginPath();c.ellipse(u+Math.sin(a)*r()*37,v+Math.cos(a)*r()*33,5+r()*7,2.5+r()*4,a,0,PI*2);c.fill()}
 }
 for(let s of [-1,0,1])branch(256,454,-PI*.5+.429*s,124,4)
 c.globalCompositeOperation='destination-in'
 const grad=c.createRadialGradient(256,248,100,256,248,248);grad.addColorStop(.02,'white');grad.addColorStop(.78,'#ffffffbe');grad.addColorStop(.99,'#fff0')
 c.fillStyle=grad;c.fillRect(0,0,512,512);c.globalCompositeOperation='source-over'
 let map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.48})
})()
function grove(trees){
 let pieces=[],trunks=[],shadow=[],r=rng(179)
 for(let [X,Y,Z,A,k] of trees){
 let near=Math.hypot(X-x,Z-z)<56&&zone===1
 trunks.push([X,Y+2.2*k,Z,A,.208*k,4.5*k,.208*k])
 shadow.push([X,Y+.014,Z,A,7*k,1,7*k])
 for(let i=0;i<(near?38:15);i++){
 let a=i*2.4+A,h=(i%4)*.81+r()*.54,dx=Math.cos(a),dz=Math.sin(a),w=3.2-.53*h+r()*.7
 pieces.push([X+dx*(2.24-.51*h)*k,Y+(4.66+h)*k,Z+dz*(2.24-.51*h)*k,-a+PI/2+(r()-.5)*2.46,(near?3.66:4.6)*k,w*1.4*k,k])
 if(near&&i<10)line3(bark,[[X,Y+(1.5+h*.65)*k,Z],[X+dx*k,Y+(2.68+h*.76)*k,Z+dz*k],[X+dx*1.9*k,Y+(4+h*.64)*k,Z+dz*1.9*k]],.054*k)
 }
 }
 repeated(new T.CylinderGeometry(.49,1,1,9),bark,trunks)
 let leafRig=repeated(new T.PlaneGeometry(1,1),foliage,pieces,cfg.quality>=2)
 if(leafRig){let m=new T.Matrix4(),q=new T.Quaternion(),v=new V(),size=new V();for(let j=0;j<pieces.length;j++){leafRig.getMatrixAt(j,m);m.decompose(v,q,size);q.multiply(new T.Quaternion().setFromEuler(new T.Euler(-.25-r()*.61,0,(r()-.5)*1.74)));leafRig.setMatrixAt(j,m.compose(v,q,size))}}
 repeated(new T.PlaneGeometry(1,1).rotateX(-PI/2),aoMat,shadow,false)
}
function landscaping(){
 let trees=[],r=rng(3991),stems=[]
 for(let a of world){
 let {X,Z,k}=a,dist=Math.hypot(x-X,z-Z)
 if(dist>cfg.range+40)continue
 if(k==='park'||k==='site'){
 for(let j=0;j<(k==='site'?7:16);j++){
 let b=X-10+r()*21,f=Z+(k==='site'?-4+r()*2:r()*15-7)
 if(k==='site'&&b<X+1)continue;if(Math.abs(b+25-Math.round((b+25)/88)*88)<8||Math.abs(f-Math.round(f/88)*88)<8)continue
 trees.push([b,-.03,f,r()*6,.62+r()*.75])}
 if(k==='site'&&dist<74){
 for(let j=0;j<6;j++)trees.push([X-11+j*4,-.03,Z-4.13+r()*.3,r()*6,.84+r()*.517])
 for(let j=0;j<4;j++)prop('shrub_02',X-6.9+j*4.42,-.03,Z-2.8,1.06+r(),r()*6)
 for(let j=0;j<4;j++)prop('grass_medium_01',X-6.3+j*4.17,-.049,Z+3.31,.37+r()*.21,r()*5)
 ao(X-4,.017,Z+2.33,5,3);ao(X,.01,Z+1.61,3.3,3.2)
 for(let s of [-1,1]){prop('shrub_02',X+s*7,-.04,Z+1,1.27,s*1.33)
 prop('grass_medium_01',X+s*2.14,-.05,Z+2.3,.41,1.36*s)}
 for(let j=0;j<670;j++){
 let u=X+r()*19-9.5,v=Z+r()*12-4.4
 if(v>Z+2.3&&Math.abs((u-X)-Math.round((u-X)/4)*4)<.88)continue
 stems.push([u,-.042,v,r()*PI,.19+r()*.3,.073+r()*.31,.16])}
 }}
 if(k==='block'||k==='shop'||k==='home'){
 for(let s of [-1,1])trees.push([X+s*(a.w/2+3),-.03,Z+r()*5-2,r()*PI,.87+r()*.7])
 if(dist<70){prop('painted_wooden_bench',X-5,0,Z+(k==='shop'?-1:1)*(a.d/2+1.3),.83,k==='shop'?PI:0)
 prop('shrub_02',X+5,-.02,Z+(k==='shop'?-1:1)*(a.d/2+1.92),1.12,.26)}
 }
 }
 grove(trees)
 let g=new T.BufferGeometry(),arr=[]
 for(let j=0;j<9;j++){let X=r()-.5,S=r()-.5;arr.push(X,0,S,X+.062,0,S,X*1.8,.56+r()*.6,S*1.6)}
 g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals()
 repeated(g,green,stems,false)
}
function cityDetails(){
 for(let a of world){
 let {X,Z,w,d,k,id}=a,D=Math.hypot(X-x,Z-z)
 if(['home','rail','shop','block','tower'].includes(k)||k==='plant'||k==='site'||k==='park'||D>cfg.range+48)continue
 let h=k==='block'?id:k==='home'?4:k==='plant'?6:k==='rail'?2:1
 let side=k==='shop'?-1:1,f=Z+side*(d/2+.17)
 box(sidewalk,X,-.04,Z,w+3,.082,d+3.45)
 box(floorMat,X,.004,Z+side*(d/2+3),3.7,.014,6.04)
 if(k==='rail'||k==='home'||k==='plant'||k==='shop'){
 for(let s of [-1,1]){cyl(chrome,X+s*.147,1.21,f+.12*side,.027,.62);box(glass,X+s*.649,1.54,f+.054*side,.78,1.37,.04)}
 box(sidewalk,X,.05,f+side*.54,2.94,.094,1.1)
 prop('industrial_caged_sconce',X+2*side,1.78,f,.53,side===1?0:PI)
 if(k==='home'){sign('17',X-1.93,1.95,f, .53,.48);prop('street_lamp_01',X+7,.01,f+side*2.01,5.63)}
 if(k==='rail')for(let s of [-1,1])for(let i=0;i<3;i++){let u=X+s*(4.4+i*2.9);cyl(white,u,3,f+.5,.24,6);for(let y of [.42,5.63])cyl(concrete,u,y,f+.5,.37,.66)}
 if(k==='plant')for(let s of [-1,1]){cyl(brick,X+s*14,14,Z-6,1.92,31,root,'y',2.61);for(let i=0;i<4;i++)cyl(i%2?white:red,X+s*14,22+i*2,Z-6,2.12,2.01)}
 }
 if(k==='block')continue;if(k==='block'||k==='home'||k==='plant'){
 let a=k==='plant'?steel:white
 for(let s of [-1,1]){
 cyl(steel,X+s*(w/2-.43),h*1.55,f,.093,h*3.1)
 for(let j=0;j<h;j++){
 for(let q of [-1,1])box(glass,X+s*(w/2+.03),j*3.1+1.75,Z+q*3,.111,1.43,2.03)
 if(!j||D>112||k==='plant')continue
 let u=X+s*(w/2-3.25),y=j*3.1
 box(concrete,u,y,f+.67,3.34,.19,1.45)
 box(j%3?paint:steel,u,y+.56,f+1.34,3.26,1.02,.094)
 for(let q of [-1,1])box(railGrey,u+q*1.58,y+.56,f+.69,.076,1.024,1.33)
 cyl(chrome,u,y+1.11,f+1.34,.036,3.28,root,'x')
 if(j%4===1&&D<62){box(white,u-s*2.37,y+.92,f+.21,.89,.6,.39);cyl(black,u-s*2.37,y+.93,f+.432,.25,.041,root,'z')}
 }}
 box(road,X-2,h*3.1+.94,Z,4.2,1.84,3.17);cyl(chrome,X+1,h*3.1+2.21,Z,.038,4.5)
 }
 }
 for(let j=-6;j<=6;j++)for(let s of [-1,1]){
 let b=j*88;box(sidewalk,b-25+7.33*s,-.032,0,2.57,.067,1150);box(sidewalk,0,-.036,b+7.33*s,1150,.083,2.57)
 }
}
function sedan(i,s){
 let a=group(),body=[mat(0x8e9385,.41,.33),mat(0x944737,.2,.34),railBlue,white][i%4]
 soft(body,0,.62,0,4.54,.69,1.82,.18,a)
 soft(blackTrim,0,.37,0,4.55,.138,1.83,.044,a)
 let outline=new T.Shape();outline.moveTo(-1.76,.918);outline.lineTo(-1.085,1.55);outline.lineTo(.64,1.55);outline.lineTo(1.47,.918);outline.closePath()
 mesh(new T.ExtrudeGeometry(outline,{depth:1.586,bevelThickness:.028,bevelSize:.034,bevelSegments:2}),glass,0,0,-.793,a)
 soft(body,-.21,1.571,0,1.84,.089,1.65,.035,a)
 box(blackTrim,2.268,.64,0,.031,.291,.933,a)
 for(let j=0;j<4;j++)box(chrome,2.291,.542+j*.058,0,.036,.016,.902,a)
 for(let q of [-1,1]){
 soft(glow,2.219,.746,q*.641,.083,.186,.435,.046,a);soft(tail,-2.21,.713,q*.605,.135,.22,.506,.033,a)
 box(body,-.25,1.23,q*.837,.086,.64,.079,a)
 for(let l of [-1,1]){
 let X=l*1.452;cyl(blackTrim,X,.37,q*.825,.379,.228,a,'z');cyl(chrome,X,.37,q*.952,.24,.046,a,'z');cyl(rubber,X,.37,q*.982,.17,.024,a,'z')
 for(let j=0;j<4;j++)box(chrome,X,.37,q*1.001,.048,.423,.016,a).rotation.z=j*PI/4
 box(blackTrim,l*.65,.869,q*.925,.204,.038,.032,a)
 }
 box(body,-1.411,1.23,q*.826,.08,.977,.076,a).rotation.z=-.826
 box(body,1.07,1.229,q*.826,.092,1.07,.081,a).rotation.z=.919
 soft(body,.945,1.04,q*.946,.224,.155,.225,.067,a)
 }
 ao(0,.023,0,5.44,2.93,a);batch(a);a.rotation.y=s===1?0:PI;return a
}


// A single world seed drives each shelter, its room assignments and its objects.
function bunkerWatch(id,span){
 const guard=person(.146,-3.32,'watch')
 const pivot=group(-span+.562,2.38,5.064)
 box(steel,0,.097,0,.098,.51,.096,pivot)
 box(steel,0,2.67,5.064,2*span,.099,.229)
 box(black,0,-.012,.041,.254,.209,.412,pivot)
 box(railGrey,0,.107,.08,.296,.029,.531,pivot)
 cyl(railGrey,0,-.021,.268,.081,.142,pivot,'z')
 cyl(glass,0,-.021,.348,.061,.022,pivot,'z')
 cyl(red,.096,.012,.259,.017,.027,pivot,'z')
 const light=new T.PointLight(0xff2508,0,4.7)
 light.position.set(0,2.43,5.25);root.add(light)
 cyl(black,0,2.568,5.06,.12,.147)
 const cap=cyl(red,0,2.444,5.06,.091,.121,group())
 for(let s of [-1,1]){
   box(black,span*s*.59,2.547,5.062,.197,.171,.159)
   cyl(white,span*s*.59,2.461,5.062,.051,.081)
   sign('ОХРАНА   /   СЕКТОР  '+id,0,2.258,5.062+s*.026,1.667,.234,s>0?0:PI,'#ffe4b7','#782d1e')
   sign('ОХРАНА',1.48*s,1.78,-6.82+.268*s,.864,.249,s>0?0:PI,'#ffe4b7','#782d1e')
 }
 box(railGrey,0,2.253,5.062,1.72,.274,.047)
 let exposure=0,lastAlarm=-10,prevZ=z,previous=t,elapsed=0
 const visible=(u,v,h)=>{
   const n=Math.ceil(Math.hypot(x-u,z-v)*7)
   for(let step=1;step<n;step++){
    const rate=step/n,X=u+(x-u)*rate,Z=v+(z-v)*rate,Y=h+(height+y-h)*rate
    if(coll.some(([a,b,c,d,l,r])=>X>a&&X<b&&Z>c&&Z<d&&Y>l&&Y<r))return false
   }
   return true
 }
 const danger=(u,v,angle,distance,f,h)=>{
   let dx=x-u,dz=z-v,d=Math.hypot(dx,dz)
   return d<distance&&(d<.84||Math.sin(angle)*dx+Math.cos(angle)*dz>f*d)&&visible(u,v,h)
 }
 anim.push(dt=>{
   if(paused||arrest||descent)return
   elapsed+=dt
   const clock=online?(Date.now()+offset)/1000:elapsed,phase=clock*.61+id
   let u=1.48*Math.sin(phase),v=-3.32
   guard.position.x=u;guard.rotation.y=1.18*Math.cos(phase)
   guard.userData.walk(clock*6.8,.81*Math.abs(Math.cos(phase)))
   pivot.rotation.y=2.56+Math.sin(clock*.89)*.87;pivot.rotation.x=.258
   let sight=danger(u,v,guard.rotation.y,6.1,.56,1.58)
   let video=danger(pivot.position.x,5.064,pivot.rotation.y,6.72,.823,2.37)
   if((z-5.064)*(prevZ-5.064)<=0&&Math.abs(x)<span&&Math.abs(z-prevZ)>.001&&t-previous>1.2){exposure+=.23;previous=t}
   prevZ=z
   if(sight)guard.rotation.y=Math.atan2(x-u,z-v)
   exposure=clamp(exposure+dt*(sight?.51:video?.29:-.327),0,1)
   if(exposure>.015){
    const blink=Math.sin(elapsed*12)>0
    light.intensity=blink?exposure*9:.01;cap.material=blink?glow:red
    if(t-lastAlarm>.76){lastAlarm=t;tone(exposure>.64?906:672,.141,.077*cfg.ambient)}
    $('info').innerHTML+='<br><b style="color:#ff9a72">◉ '+(sight?'Охрана':video?'Камера':'Датчик')+'　'+Math.round(exposure*100)+'%</b>'
   }else{light.intensity=0;cap.material=red}
   if(exposure>=1){
     arrest={time:0,guard,site:id,start:guard.position.clone(),eye:cam.position.clone(),fee:Math.min(p.cash,250)}
     tone(844,.38,.136);tone(938,.44,.08)
     $('touch').hidden=true;$('keys').hidden=true;$('prompt').textContent='Сработала сигнализация'
     $('info').innerHTML='<b>ОХРАНА　 /　 № '+id+'</b>'
   }
 })
}


function bunker(id,menu=false){
 if(menu)return legacyBunker(id,true)
 const factory=false,level=0,uid=id
 const kind=(id-1)%6,wear=[0,1,2,4,3,0][kind],flooded=kind===4
 const r=rng(9173+uid*877),random=rng(state.seed+uid*997),detail=cfg.quality>1
 const [title,center,namesBySlot,portals,depths,north,south,palette,tint,theme]=profiles[id-1]
 const metal=wear>1?rust:steel,panelMat=[chipped,brick,plaster,flaky,concrete,facade][palette]
 const trim=[clinic,steel,wood,paint,moss,steel][palette]
 const stripe=[white,gold,green,rust,chrome,red][palette]
 const floorSkin=[floorMat,concrete,parquet,floorMat,concrete,road][palette]
 const sides=[-1,1],frameWidth=2.05,doorZ=-6.82
 const westEnd=-(12+(id*13%5)*.77),eastEnd=12+(id*7%6)*.737
 const crossS=(id%4)-1.5
 const wings=[0,1,2,3,4,5].map(k=>{
  let side=k%2*2-1,j=Math.floor(k/2)
  const A=j===0?westEnd:j===1?north+side*.084*crossS:south+side*.176*crossS
  const B=j===2?eastEnd:j===1?south+side*.176*crossS:north+side*.084*crossS
  const radius=center+6.74+Number(depths[k])*.461
  const D=portals[k],Z=(A+B)/2
  let door=j===0?-9.197+((id*17+k)%5)*.187:Z+(((id*11+k*7)%9)-4)*.396
  const width=D==='O'||D==='B'?(B-A)/2-.36:D==='A'?1.344:D==='R'?1.757:D==='D'?1.148:.783
  if(D==='O'||D==='B')door=Z
  return {side,j,A,B,radius,D,Z,door,width}
 })
 const limit=Math.max(...wings.map(a=>a.radius))
 const inset=(X,Z,w,d,top)=>coll.push([X-w*.5,X+w*.5,Z-d*.5,Z+d*.5,0,top])
 // Bake stationary subassemblies to world space for the shared scene batcher.
 function bake(g){
  g.updateWorldMatrix(true,true)
  for(const m of [...g.children])if(m.isMesh){
   root.attach(m)
  }
  if(!g.children.length)g.removeFromParent()
 }
 function cable(m,path,radius,parent=root){
  const crv=new T.CatmullRomCurve3(path.map(p=>new V(...p)))
  return mesh(new T.TubeGeometry(crv,detail?20:11,radius,detail?10:6,false),m,0,0,0,parent)
 }
 function gauge(X,Y,Z,R,parent=root){
  cyl(black,X,Y,Z,R,.083,parent,'z')
  cyl(white,X,Y,Z+.045,R*.87,.012,parent,'z')
  ring(chrome,X,Y,Z+.051,R*.94,.009,parent)
  for(let k=0;k<=8;k++){let a=(k-4)*.55;box(k===8?red:black,X+Math.sin(a)*R*.73,Y+Math.cos(a)*R*.73,Z+.053,R*.045,R*.16,.004,parent).rotation.z=-a}
  let angle=(r()-.5)*2.6
  box(red,X+Math.sin(angle)*R*.33,Y+Math.cos(angle)*R*.33,Z+.057,.009,R*.66,.005,parent).rotation.z=-angle
  cyl(black,X,Y,Z+.061,R*.1,.008,parent,'z')
 }
 function hazard(X,Y,Z,w,rot=0){
  const g=group(X,Y,Z);g.rotation.y=rot
  box(black,0,0,0,w,.088,.018,g)
  for(let i=-w*.5+.08;i<w*.5-.032;i+=.148)box(gold,i,0,.012,.067,.096,.008,g).rotation.z=-.59
  bake(g)
 }
 // Contact darkening under machinery, structural steel and crates.
 const ao=canvas(128),ramp=ao.createRadialGradient(64,64,8,64,64,64)
 ramp.addColorStop(0,'rgba(3,7,7,.94)');ramp.addColorStop(.7,'rgba(1,3,3,.67)');ramp.addColorStop(1,'rgba(0,0,0,0)')
 ao.fillStyle=ramp;ao.fillRect(0,0,128,128)
 const shadows=[]
 function shade(X,Z,w,d){
  shadows.push(new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(X,.007,Z))
 }
 function crate(key,X,Z,i,q){
  const Y=flooded?.25:.06
  inset(X,Z,1.26,.79,Y+.67);shade(X,Z,2.18,1.5)
  for(let s of sides){
   box(wood,X+.4*s,Y*.5,Z,.16,Y,.72)
   box(wood,X+s*.595,Y+.294,Z,.074,.59,.75)
   for(let j=0;j<4;j++)box(wood,X,Y+.08+j*.144,Z+s*.345,1.17,.135,.071)
   box(steel,X,Y+.26,Z+s*.34,1.18,.498,.035)
   for(let k of sides){
    box(metal,X+.475*s,Y+.305,Z+.386*k,.076,.61,.022)
    for(let h of [.04,.49])cyl(chrome,X+.475*s,Y+h,Z+.403*k,.017,.021,root,'z')
   }
   box(steel,X+.475*s,Y+.524,Z+.416,.11,.15,.04)
   cyl(chrome,X+.475*s,Y+.544,Z+.45,.019,.124,root,'x')
   for(let k of sides)cyl(chrome,X+.665*s,Y+.43,Z+.132*k,.019,.104,root,'x')
   cyl(metal,X+.711*s,Y+.43,Z,.022,.29,root,'z')
  }
  box(wood,X,Y+.055,Z,1.18,.11,.68)
  sign('№ '+String(uid).padStart(3,'0')+'  /  '+(8+i),X,Y+.284,Z+.387,.54,.139,0,'#332b1f','#c6a573')
  const lid=group(X,Y+.614,Z-.382)
  for(let j=0;j<4;j++)box(wood,0,0,.097+j*.19,1.26,.077,.186,lid)
  for(let s of sides){
   box(metal,.475*s,.039,.382,.082,.027,.776,lid)
   box(wood,.53*s,-.031,.382,.108,.037,.676,lid)
   box(steel,.475*s,-.044,.775,.083,.135,.02,lid)
   cyl(metal,.475*s,0,0,.044,.192,lid,'x')
  }
  batch(lid)
  lid.rotation.x=state.open[key]?-1.89:0
  const item=state.taken[key]?null:model(i,X,Y+.113,Z)
  anim.push(dt=>{
   if(state.open[key])lid.rotation.x=Math.max(-1.89,lid.rotation.x-2.4*dt)
   if(item)item.visible=!state.taken[key]
  })
  act(X,Z,()=>state.taken[key]?'':!state.open[key]?'Открыть ящик':lid.rotation.x<-1?'Взять · '+names[i]:'',()=>{
   if(!state.open[key])event('open',key)
   else if(lid.rotation.x<-1)take(key,[i,q])
  },1.95,Y+.56)
 }
 function vault(){
  const key=uid+'-8',w=center-frameWidth/2
  for(let s of sides){
   wall(concrete,(center-w/2)*s,1.5,doorZ,w,3,.41)
   for(let j of sides)box(trim,(center-w/2)*s,.643,doorZ+.22*j,w,1.286,.056)
   box(metal,s*1.081,1.255,doorZ,.2,2.51,.54)
   for(let j=0;j<3;j++)cyl(metal,s*1.02,.34+j*.92,doorZ+.299,.082,.235)
   for(let k of sides){
    cyl(metal,s*(center-.27),1.51,doorZ+k*.397,.12,3.02)
    for(let h of [.46,2.33])cyl(chrome,s*(center-.27),h,doorZ+k*.397,.15,.065)
   }
  }
  // Flow meters and return loops on both sides of the blast door.
  for(let j of sides){
   const u=center-.27,g=group(0,0,doorZ)
   if(j<0)g.rotation.y=PI
   for(let s of sides){
    cyl(metal,s*u,1.024,.551,.083,.336,g,'z')
    if(s<0){
     wheel(s*u,1.024,.754,.216,g)
     gauge(s*u,1.618,.562,.129,g)
    }else{
     box(steel,s*u,1.471,.545,.381,.683,.143,g)
     gauge(s*u,1.573,.673,.133,g)
     for(let k of sides)cyl(k<0?green:red,s*u+k*.089,1.279,.643,.036,.064,g,'z')
     cable(black,[[s*u,1.133,.63],[s*u-.091,.726,.717],[s*u+.113,.487,.601],[s*u+.166,.881,.393]],.019,g)
    }
   }
   bake(g)
  }
  box(concrete,0,2.716,doorZ,frameWidth,.58,.43)
  box(steel,0,2.432,doorZ,2.28,.204,.57)
  const g=group(-.97,0,doorZ),doorBounds=[-.97,.97,doorZ-.36,doorZ+.36,0,2.3]
  coll.push(doorBounds);box(black,.97,1.177,0,1.95,2.354,.22,g)
  const hubs=[]
  for(let j of sides){
   hazard(0,2.44,doorZ+j*.307,1.87,j===1?0:PI)
   sign(factory?'ЭТАЖ '+(level+1)+' • ЦЕХ':(String(id).padStart(2,'0')+' • '+title),0,2.745,doorZ+j*.232,1.952,.315,j===1?0:PI,'#efe3c1',['#2e5251','#62452d','#364755','#4b3124','#29464a','#6d2b20'][palette])
   const face=group(.97,0,0,g);face.rotation.y=j===-1?PI:0
   box(metal,0,1.173,.101,1.92,2.302,.125,face)
   box(trim,0,1.17,.162,1.66,2.029,.068,face)
   for(let s of sides){
    for(let k=0;k<9;k++)cyl(chrome,.89*s,.136+k*.257,.173,.026,.033,face,'z')
    cyl(metal,.614*s,1.17,.234,.039,1.895,face)
    for(let h of [.355,1.998]){
     box(steel,0,h,.203,1.61,.076,.091,face)
     box(chrome,.614*s,h,.261,.14,.173,.055,face)
    }
    box(metal,s*.355,1.106,.258,.691,.072,.072,face)
    cyl(rubber,.702*s,1.106,.272,.081,.063,face,'z')
   }
   cyl(steel,0,1.106,.272,.193,.144,face,'z')
   let hub=group(0,1.106,.391,face);wheel(0,0,0,.328,hub);batch(hub);hubs.push(hub)
   sign('ГО   •   '+String(uid).padStart(3,'0'),0,1.687,.204,.54,.146,0,'#291c12','#cb933c',face)
   batch(face)
  }
  const ph=state.open[key]?1:0
  let fraction=ph
  anim.push(dt=>{
   fraction=Math.min(1,fraction+(state.open[key]?dt*.69:0))
   hubs.forEach(h=>h.rotation.z=-Math.min(fraction/.32,1)*PI*1.61)
   const a=clamp((fraction-.26)/.74,0,1)
   g.rotation.y=-a*a*(3-2*a)*1.56
   doorBounds[5]=a>.84?-1:2.37
  })
  act(0,doorZ,()=>state.open[key]?'':'Открыть гермодверь',()=>event('open',key),3.26)
 }
 function fluorescent(X,Z,power,tint){
  box(metal,X,2.932,Z,1.15,.154,.32)
  for(let s of sides){
   cyl(power||!mobile&&kind!==3?glow:rubber,X,2.823,Z+.065*s,.034,1.04,root,'x')
   box(steel,X+.53*s,2.85,Z,.067,.117,.28)
  }
  if(!power)return
  const light=new T.PointLight(tint,power,9,1.82)
  light.position.set(X,2.617,Z);root.add(light);return light
 }
 function makeFan(g,X,Y,Z){
  cyl(black,X,Y,Z,.604,.096,g,'z');ring(metal,X,Y,Z+.064,.605,.059,g)
  for(let j=0;j<8;j++){
   let angle=j*PI/4
   const blade=ball(steel,X+.322*Math.cos(angle),Y+.322*Math.sin(angle),Z+.063,.254,.102,.03,g)
   blade.rotation.z=angle+.35
  }
  for(let i=1;i<=5;i++)ring(chrome,X,Y,Z+.125,.11*i,.008,g)
  for(let i=0;i<4;i++)box(chrome,X,Y,Z+.115,1.21,.016,.025,g).rotation.z=i*PI/4
  cyl(metal,X,Y,Z+.145,.131,.064,g,'z')
 }
 function filter(g){
  for(let s of sides){
   box(steel,1.655*s,1,0,.09,2,.775,g)
   box(metal,0,s>0?2:.085,0,3.4,.135,.828,g)
  }
  box(trim,-.792,.994,0,1.55,1.805,.724,g)
  makeFan(g,-.792,1.024,.391)
  for(let i=0;i<2;i++){
   let u=.419+.741*i
   cyl(green,u,.974,0,.309,1.59,g)
   for(let j=0;j<7;j++){
    let h=.255+j*.24
    cyl(metal,u,h,0,.333,.05,g)
    if(j%3===0)box(chrome,u,h,.348,.079,.084,.048,g)
   }
   gauge(u,1.134,.35,.13,g)
   cyl(metal,u,2.39,0,.137,1.262,g)
  }
  cyl(metal,-.792,2.5,0,.42,1,g)
  for(let h of [2.17,2.68,2.91])cyl(chrome,-.792,h,0,.449,.05,g)
  cable(black,[[-1.48,1.6,.39],[-1.69,.41,.62],[-.7,.31,.56],[.38,.61,.34]],.019,g)
 }
 function lathe(g){
  box(metal,0,.105,0,3.57,.21,1.26,g)
  for(let j of sides){
   box(paint,j*1.17,.572,0,.768,.821,1.033,g)
   box(steel,0,.923,.326*j,3.54,.121,.164,g)
  }
  box(paint,-1.323,1.318,0,.885,.766,.893,g)
  cyl(metal,-.739,1.343,0,.315,.316,g,'x')
  cyl(chrome,.033,1.343,0,.091,1.33,g,'x')
  for(let j=0;j<3;j++){
   let a=j*PI*2/3
   box(black,-.573,1.343+Math.sin(a)*.207,Math.cos(a)*.207,.145,.139,.217,g).rotation.x=-a
  }
  for(let i=0;i<3;i++)cyl(i===1?red:green,-1.564+i*.23,1.278,.476,.052,.058,g,'z')
  box(green,.113,1.037,0,.49,.223,1.16,g);box(steel,.113,1.187,.271,.17,.18,.32,g)
  wheel(.114,.864,.708,.174,g);box(paint,.931,1.134,0,.44,.381,.52,g)
  cyl(metal,1.127,1.343,0,.16,1.078,g,'x')
  cable(black,[[1.58,.5,.367],[1.91,.07,.708],[1.41,.06,.923],[1.22,.387,.419]],.03,g)
 }
 function engine(g){
  box(metal,0,.203,0,3.81,.364,1.45,g)
  box(green,-.325,.913,0,2.872,1.03,1.082,g)
  for(let j=0;j<6;j++){
   const u=j*.386-1.529
   box(paint,u,1.467,0,.328,.293,1.047,g)
   cable(metal,[[u,1.49,.481],[u,1.446,.71],[u,1.14,.81],[u,.83,.69]],.067,g)
   cyl(chrome,u,1.656,.255,.04,.083,g)
  }
  cyl(steel,-.316,.818,.668,.116,2.984,g,'x')
  cyl(metal,1.32,1.03,0,.62,1.06,g,'x')
  for(let i=0;i<7;i++)cyl(chrome,.882+i*.143,1.03,0,.656,.044,g,'x')
  box(steel,1.343,1.772,0,.795,.519,.489,g)
  gauge(1.195,1.772,.262,.111,g);gauge(1.5,1.772,.262,.111,g)
  cyl(rust,-1.36,2.23,-.36,.148,1.547,g)
  for(let j=0;j<4;j++)cyl(metal,-1.36,1.783+j*.369,-.36,.202,.064,g)
 }
 function reserve(g){
  for(let u of [-1.412,0,1.412]){
   cyl(trim,u,1.274,0,.599,1.912,g)
   for(let j of sides)ball(trim,u,1.274+j*.956,0,.599,.263,.599,g)
   for(let h of [.3,.606,1.91,2.213])cyl(metal,u,h,0,.623,.065,g)
   for(let s of sides)box(steel,u+s*.326,.226,0,.101,.452,.652,g)
   cyl(metal,u,.917,.683,.086,.333,g,'z');wheel(u,.917,.89,.163,g)
   gauge(u,1.53,.623,.11,g);cyl(metal,u,2.571,0,.081,.578,g)
  }
  cyl(metal,0,2.813,0,.097,3.02,g,'x')
 }


 function bunks(g,med){
  for(let u of [-1.16,1.16]){
   for(let s of sides)for(let q of sides){
    cyl(metal,u+s*.47,med?.546:1.027,q*1.007,.027,med?1.093:2.055,g)
    cyl(rubber,u+s*.47,.049,q*1.007,.049,.096,g)
   }
   for(let h of med?[.573]:[.387,1.417]){
    box(steel,u,h,0,1,.089,2.057,g)
    box(white,u,h+.129,0,.94,.17,2.001,g)
    box(med?paint:green,u,h+.228,.279,.947,.058,1.283,g)
    box(med?white:rubber,u,h+.265,-.291,.962,.032,.246,g)
    for(let s of sides)cyl(metal,u,h+.503,s*1.007,.023,.939,g,'x')
    ball(white,u,h+.266,-.742,.397,.105,.235,g)
    for(let s of sides)for(let i=-2;i<=2;i++)cyl(metal,u+i*.153,h+.29,s*1.003,.012,.442,g)
   }
   if(!med){
    for(let s of sides)cyl(metal,u+.273*s,.971,1.041,.021,1.936,g)
    for(let h of [.243,.517,.791,1.065,1.339])cyl(metal,u,h,1.059,.018,.543,g,'x')
   }else{
    cyl(chrome,u+.61,1.026,-.46,.016,2.04,g)
    cyl(chrome,u+.61,.049,-.46,.146,.078,g)
    cyl(chrome,u+.61,2.02,-.46,.017,.236,g,'x')
    cyl(white,u+.51,1.842,-.46,.062,.279,g)
    cyl(steel,u+.51,1.686,-.46,.031,.053,g)
   }
  }
 }
 function archive(g,lab){
  let colors=[red,green,wood,white,steel]
  for(let u of [-1.298,0,1.298]){
   for(let s of sides)box(metal,u+s*.624,1.093,0,.043,2.186,.654,g)
   box(road,u,1.088,-.326,1.235,2.172,.041,g)
   for(let h of [.143,.64,1.137,1.634,2.133]){
    box(wood,u,h,0,1.261,.05,.648,g)
    if(h>1.7)continue
    if(lab){
     for(let i=-2;i<=2;i++)if(r()>.14){
      let a=u+i*.224,H=.096+r()*.145
      cyl(i%2?green:glass,a,h+.026+H*.5,0,.07,H,g)
      cyl(white,a,h+.026+H*.5,0,.071,H*.52,g)
      cyl(green,a,h+.051+H,0,.037,.053,g)
      cyl(rubber,a,h+.086+H,0,.041,.025,g)
     }
    }else{
     let n=5+Math.floor(r()*7)
     for(let j=0;j<n;j++){
      let a=u-.509+j*.089,H=.29+r()*.098
      box(colors[Math.floor(r()*5)],a,h+.025+H*.5,.087,.084,H,.337,g)
      box(white,a,h+.235,.257,.066,.106,.009,g)
      box(black,a,h+.119,.257,.029,.025,.011,g)
     }
    }
   }
  }
 }
 function labbench(g){prop('industrial_microscope',-.392,.868,.121,.525,-.58,g);
  for(let s of sides){
   box(steel,1.45*s,.404,0,.847,.807,.853,g)
   for(let k=0;k<3;k++){
    box(trim,1.45*s,.187+.239*k,.439,.795,.209,.033,g)
    box(chrome,1.45*s,.227+.239*k,.476,.209,.026,.047,g)
   }
  }
  box(wood,0,.829,0,3.951,.077,1.125,g)
  box(metal,-1.082,1.123,0,.96,.511,.761,g)
  box(black,-1.246,1.132,.399,.516,.386,.053,g)
  box(glass,-1.246,1.132,.429,.449,.314,.027,g)
  for(let k=0;k<3;k++)for(let j of sides)cyl(k===1?red:rubber,-.802+j*.082,.977+.143*k,.425,.042,.074,g,'z')
  box(white,.055,.876,.206,.542,.017,.437,g)
  for(let k=0;k<9;k++)box(steel,-.039,.886,.089+k*.026,.257,.003,.005,g)
  for(let s of sides)cyl(chrome,1.125+.496*s,1.335,-.18,.022,.932,g)
  cyl(chrome,1.125,1.731,-.18,.023,1.173,g,'x')
  for(let j=-1;j<=1;j++){
   let a=1.125+j*.289
   cyl(green,a,1.026,-.18,.063,.139,g,'y',.137)
   cyl(glass,a,1.229,-.18,.047,.296,g)
   cyl(steel,a,1.37,-.18,.057,.036,g)
   cyl(chrome,a,1.552,-.18,.017,.341,g)
   cyl(chrome,a,.924,-.18,.139,.11,g)
  }
  cable(black,[[-1.43,1.21,-.34],[-1.5,.11,-.66],[-.83,.05,-.764],[.14,.63,-.65],[.199,.943,-.406]],.013,g)
 }
 function washroom(g){
  for(let u of [-1.325,0,1.325]){
   cyl(white,u,.343,0,.125,.676,g)
   ball(white,u,.673,0,.519,.18,.368,g)
   ball(chrome,u,.78,0,.423,.091,.28,g)
   cable(chrome,[[u,.779,-.287],[u,1.023,-.275],[u,1.079,-.095],[u,.974,-.042]],.022,g)
   box(metal,u,1.526,-.407,.839,.816,.043,g)
   box(glass,u,1.526,-.371,.783,.765,.035,g)
   cyl(metal,u,.952,-.438,.026,1.88,g)
  }
  cyl(metal,0,1.88,-.438,.028,3.61,g,'x')
 }
 // A contact sheet of four hand-drawn notices and industrial stencils.
 function poster(X,Y,Z,rot,n){
  const ctx=canvas(384,516)
  ctx.fillStyle=['#c0b79b','#b7b5a0','#c3b699','#a7b1a6'][n];ctx.fillRect(0,0,384,516)
  ctx.strokeStyle='#37382e';ctx.lineWidth=5;ctx.strokeRect(12,12,360,492)
  ctx.fillStyle=n===3?'#2e4343':'#822c1f';ctx.fillRect(22,23,340,64)
  ctx.textAlign='center';ctx.fillStyle='#e8dec4';ctx.font='bold 33px Arial';ctx.fillText(['ВНИМАНИЕ','ЧИСТОТА','ГРАЖДАНСКАЯ','КОНТРОЛЬ'][n],192,67)
  ctx.fillStyle='#273638'
  if(n===0||n===2){
   ctx.beginPath();ctx.ellipse(192,226,88,120,0,0,PI*2);ctx.fill()
   for(let j of sides){ctx.strokeStyle='#b4b4a2';ctx.lineWidth=7;ctx.beginPath();ctx.arc(192+j*42,208,31,0,PI*2);ctx.stroke()}
   ctx.fillRect(147,295,90,65);ctx.fillStyle='#b4b4a2'
   for(let j=0;j<4;j++)ctx.fillRect(143,303+j*12,98,3)
  }else if(n===1){
   ctx.fillStyle='#993620';ctx.fillRect(153,131,78,206);ctx.fillRect(89,195,206,78)
  }else{
   for(let i=0;i<8;i++)for(let k=0;k<5;k++)ctx.strokeRect(47+i*36,132+k*41,31,36)
  }
  ctx.fillStyle='#383535';ctx.font='bold 31px Arial';ctx.fillText(['ПРОВЕРЬ МАСКУ','ЗАЛОГ ЗДОРОВЬЯ','ОБОРОНА','УЧЁТ ИЗДЕЛИЙ'][n],192,416,322)
  ctx.fillRect(36,444,312,4);ctx.font='bold 15px monospace';ctx.fillText('ПЛАСТ    ♦    19'+(71+uid%19)+'    ♦    ЛИСТ  0'+(n+1),192,476)
  for(let i=0;i<5800;i++){ctx.fillStyle=r()>.5?'#131b1e24':'#efe0b817';ctx.fillRect(r()*384,r()*516,1+r()*2,r()*6)}
  const tx=new T.CanvasTexture(ctx.canvas);tx.colorSpace=T.SRGBColorSpace
  const material=new T.MeshBasicMaterial({map:tx,color:0x9a9381})
  const a=mesh(new T.PlaneGeometry(.706,.947),material,X,Y,Z);a.rotation.y=rot;a.rotation.z=(r()-.5)*.061;a.castShadow=false
 }
 function locker(X,Z,key){
  inset(X,Z,1.1,.616,1.937)
  box(metal,X,.965,Z-.279,1.1,1.927,.049)
  for(let s of sides)box(metal,X+s*.528,.965,Z,.045,1.927,.616)
  for(let h of [.106,.558,1.011,1.463,1.91])box(steel,X,h,Z,1.055,.039,.589)
  for(let j=0;j<3;j++){
   let u=X-.323+j*.32
   for(let h of [.132,.583,1.488]){
    cyl(green,u,h+.142,Z,.12,.278)
    for(let v of [.037,.25])cyl(metal,u,h+v,Z,.129,.019)
    cyl(black,u,h+.299,Z,.059,.043)
   }
  }
  const i=factory?[1,2,3,4,1,4][level]:Math.floor(random()*5),item=state.taken[key]?null:model(i,X,1.037,Z)
  const doors=[]
  for(let s of sides){
   let g=group(X+.547*s,0,Z+.33)
   box(steel,-.268*s,.968,0,.533,1.918,.051,g)
   box(trim,-.268*s,.974,.024,.47,1.816,.02,g)
   for(let k=0;k<6;k++)for(let h of [.192,1.578])box(black,-.268*s,h+k*.04,.043,.303,.015,.024,g)
   box(metal,-.446*s,1,.073,.044,.192,.069,g)
   for(let h of [.192,1.727])cyl(chrome,0,h,.028,.023,.134,g)
   batch(g);doors.push([s,g])
  }
  let angle=state.open[key]?1.53:0
  anim.push(dt=>{
   if(state.open[key])angle=Math.min(1.53,angle+dt*2.273)
   for(let [s,g] of doors)g.rotation.y=s*angle
   if(item)item.visible=!state.taken[key]
  })
  act(X,Z+.396,()=>state.taken[key]?'':!state.open[key]?'Открыть шкаф':angle>1?'Взять · '+names[i]:'',()=>{
   if(!state.open[key])event('open',key)
   else if(angle>1)take(key,[i,Math.min(wear,3)])
  },1.89,1.15)
 }
 const L=eastEnd-westEnd,origin=(westEnd+eastEnd)/2
 box(floorSkin,0,-.11,origin,2*limit,.22,L)
 box(concrete,0,3.12,origin,2*limit,.24,L)
 for(let h of [westEnd,eastEnd])wall(panelMat,0,1.5,h,2*limit,3,.21)
 vault()
 function post(X,Z){
  wall(panelMat,X,1.5,Z,.422,3,.422)
  box(trim,X,.613,Z,.445,1.226,.445)
  for(let h of [.08,1.226,2.868])box(metal,X,h,Z,.48,.149,.48)
  shade(X,Z,1.189,1.216)
 }
 function balustrade(X,Z,len){
  inset(X,Z,.117,len,1.028)
  for(let h of [.469,1.061])cyl(metal,X,h,Z,.029,len,root,'z')
  for(let k=0;k<4;k++)cyl(metal,X,.539,Z+len*(k/3-.5),.031,1.078)
 }
 function serviceBox(s,j,fire){
   if(!fire){
    let u=s*(center-.259)
    box(metal,u,1.456,j,.213,.873,.744)
    box(trim,u-s*.115,1.456,j,.041,.749,.637)
    for(let k=0;k<5;k++)box(black,u-s*.141,1.681-.041*k,j,.021,.016,.478)
    for(let n of sides){
     cyl(black,u,2.142,j+.174*n,.023,.551)
     cyl(n===1?red:green,u-s*.158,1.265,j+n*.089,.047,.044,root,'x')
    }
    return
   }
   const g=group(s*(center-.163),0,j)
   g.rotation.y=-s*PI/2
   box(steel,0,1.065,.067,.363,.884,.113,g)
   cyl(red,0,.972,.213,.117,.606,g)
   for(let h of [.712,.964,1.193])cyl(h===.964?white:metal,0,h,.213,.122,.055,g)
   cyl(chrome,0,1.316,.213,.05,.131,g)
   box(black,.039,1.394,.213,.246,.031,.063,g)
   cable(rubber,[[-.028,1.365,.251],[-.151,1.317,.26],[-.157,1.08,.26],[-.125,.806,.263]],.016,g)
   sign('ПК • '+String(uid).padStart(2,'0'),0,1.728,.025,.446,.129,0,'#e8e3c9','#873023',g)
   bake(g)
 }
 const marks=[]
 function addStain(s,z,w){
  if(!wear)return
  let h=1.235+r()*1.725
  marks.push(new T.PlaneGeometry(w,h).rotateY(-s*PI/2).translate(s*(center-.159),2.975-h*.5,z))
 }
 const labels=['МЕДПУНКТ','ФВУ','СКЛАД','ДИЗЕЛЬНАЯ','ОБЩИЙ ЗАЛ','ЗАПАС ВОДЫ','ЦЕХ','АРХИВ','РЕАКТИВЫ','ЛАБОРАТОРИЯ','САНУЗЕЛ']
 const tray=[g=>bunks(g,true),filter,g=>archive(g,false),engine,g=>bunks(g,false),reserve,lathe,g=>archive(g,false),g=>archive(g,true),labbench,washroom]
 const sideCenters=[]
 for(let s of sides){
  for(let j=0;j<3;j++){
   const slot=j*2+(s+1)/2,roomID=namesBySlot[slot]
   const {A,B,radius,D:portal,Z:jz,door:dz,width:halfDoor}=wings[slot]
   const D=dz-halfDoor,E=dz+halfDoor
   wall(panelMat,s*radius,1.5,jz,.237,3,B-A)
   for(let [a,b] of [[A,D],[E,B]]){
    let len=b-a,zc=(b+a)*.5
    wall(panelMat,s*center,1.5,zc,.232,3,len)
    box(trim,s*(center-.127),.618,zc,.045,1.236,len)
    box(metal,s*(center-.139),1.246,zc,.038,.039,len)
    box(road,s*(center-.149),.071,zc,.048,.141,len)
    box(trim,s*(center+.13),.618,zc,.037,1.236,len)
   }
   const open=portal==='O'||portal==='B',H=open?2.686:2.293
   box(panelMat,center*s,(3+H)/2,dz,.232,3-H,halfDoor*2)
   for(let k of sides)box(metal,center*s,H*.5,dz+halfDoor*k,.359,H,.102)
   box(metal,center*s,H,dz,.38,.115,halfDoor*2+.16)
   sign(labels[roomID],s*(center-.125),open?2.862:2.607,dz,1.44,open?.214:.331,-s*PI/2)
   if(portal==='B')for(let q of sides)post(s*center,dz+q*1.692)
   if(portal==='S'){
    // A parallel wall leaves two offset passages past the entrance.
    let v=s*(center+1.689)
    wall(panelMat,v,1.49,dz,.196,2.98,2.032)
    box(trim,v,.659,dz,.218,1.318,2.031)
    hazard(v-s*.144,1.278,dz,1.778,-s*PI/2)
   }
   if(portal==='A'){
    for(let q of sides)for(let l=0;l<6;l++)
     box(metal,s*center,2.234-l*l*.0187,dz+q*(.53+l*.129),.331,.142,.171).rotation.x=q*l*.199
    box(metal,s*center,2.247,dz,.327,.118,1.218)
   }
   if(portal==='R')balustrade(center*s,dz+.871,1.685)
   if(E+1.138<B||D-1.138>A){
    const N=E+1.138<B?E+.615:D-.615
    serviceBox(s,N,r()>.51)
    addStain(s,N,.921)
   }
   const c=(radius+center)*.5
   // A stepped outside wall closes the extra-wide sectors.
   if(j<2){
    let next=wings[slot+2],end=Math.max(radius,next.radius)
    const passage=(uid+slot*3)%5<3&&Math.min(radius,next.radius)>center+7.63
    if(passage){
     let e=center+1.923
     wall(panelMat,(center+e)*.5*s,1.5,B,e-center,3,.175)
     wall(panelMat,(e+1.432+end)*.5*s,1.5,B,end-e-1.432,3,.175)
     box(metal,(e+.716)*s,2.659,B,1.436,.682,.185)
     hazard((e+.716)*s,2.347,B-.113,1.452,PI)
    }else wall(panelMat,(center+end)*.5*s,1.5,B,end-center,3,.175)
   }
   box(trim,s*(radius-.151),.637,jz,.072,1.274,B-A-.221)
   const U=(radius-3.262-r()*.33)*s,W=B-(roomID===4||roomID===0?1.612:1.289)
   const g=group(U,0,W);g.rotation.y=PI;tray[roomID](g);bake(g)
   if(roomID===4||roomID===0){
    for(let q of sides){inset(U+q*1.16,W,1.024,2.21,2);shade(U+q*1.16,W,1.984,3.47)}
   }else{inset(U,W,3.96,1.604,2.061);shade(U,W,5.82,2.38)}
   poster(s*(radius-.127),1.915,jz-.443,-s*PI/2,roomID===0?1:factory?3:Math.floor(r()*4))
   // Back-wall fittings and room-specific work lights.
   let RB=B-.132
   if(roomID===0||roomID===4){
    poster(U,1.801,B-.112,PI,roomID===0?1:2)
    if(roomID===0){
     const c=group(U,0,W+.16)
     box(steel,0,.783,0,.787,.052,.638,c)
     box(steel,0,.235,0,.779,.047,.636,c)
     for(let q of sides)for(let b of sides){
      cyl(metal,q*.361,.449,b*.276,.023,.774,c)
      cyl(rubber,q*.361,.083,b*.276,.079,.046,c,'x')
      cyl(chrome,q*.361,.083,b*.276,.038,.058,c,'x')
     }
     for(let q of sides){
      cyl(white,.197*q,.97,0,.108,.321,c)
      cyl(red,.197*q,1.144,0,.109,.029,c)
      box(red,.197*q,.975,-.108,.101,.027,.012,c)
      box(red,.197*q,.975,-.108,.027,.102,.012,c)
     }
     bake(c);inset(U,W+.16,.78,.64,1.14)
    }
   }else{
    for(let q of sides){
     cyl(metal,U+2.261*q,1.514,RB-.132,.062,3.025)
     for(let h of [.434,1.64,2.815])cyl(chrome,U+2.261*q,h,RB-.132,.084,.053)
    }
    cyl(metal,U,2.47,RB-.161,.068,4.53,root,'x')
    if(roomID===6||roomID===9){
     hazard(U,2.29,B-.162,2.93,PI)
     box(steel,U,2.656,B-.481,1.693,.148,.223)
     for(let q of sides)box(metal,U+.674*q,2.676,B-.314,.051,.062,.412)
     cyl(glow,U,2.578,B-.481,.041,1.568,root,'x')
    }
   }
   if([2,7,8].includes(roomID)){
    const tag=group(U,0,W);tag.rotation.y=PI
    box(wood,0,2.279,0,3.783,.289,.123,tag)
    sign(roomID===8?'СЕРИЯ    /    КР-02':('СЕКЦИЯ     '+(slot+1)+'   •   '+(level+1)),0,2.28,.067,1.249,.225,0,'#eee4c3','#3d4740',tag)
    bake(tag)
   }
   // Keep the vent arrival clear in the north east room.
   const cx=s*(center+3.61+.664*r()),cz=A+1.454+r()*.393,key=uid+'-'+slot
   const idx=slot===0?Math.floor(random()*5):Math.floor(random()*14)
   crate(key,cx,cz,idx,Math.min(4,Math.floor(random()*2)+Math.floor(wear*.81)))
   if(roomID===2||slot===1&&wear<2)locker((radius-.984)*s,A+.653,uid+'-9-'+slot)
   sideCenters.push([s*c,jz])
  }
  for(let u of [-3.36,3.895,9.703]){
   for(let j=0;j<2;j++)box(gold,.168*s,.011,u+.274*j,.387,.007,.064).rotation.y=s*.491
  }
  // Overhead steam lines, cable bundles and expansion couplings.
  for(let n=0;n<3;n++){
   const X=s*(center-.378-.271*n),h=n===0?2.587:2.741
   for(let [a,b] of [[westEnd+.101,doorZ-.207],[doorZ+.207,eastEnd-.101]])cyl(n===2?black:metal,X,h,(a+b)*.5,n===0?.144:n===1?.078:.042,b-a,root,'z')
   if(n<2)for(let j=-10;j<12;j+=4){
    cyl(n===0?steel:chrome,X,h,j,n===0?.186:.106,.076,root,'z')
    if(n===0)for(let q of sides)cyl(chrome,X+.16*q,h,j,.022,.14,root,'z')
   }
  }
  for(let j=-10;j<12;j+=4){
   box(metal,s*(center-.612),2.417,j,1.059,.054,.083)
   box(metal,s*(center-1.061),2.703,j,.038,.57,.064)
   box(road,s*(center-.56),.003,j,.24,.006,23.7/6)
   for(let n=0;n<7;n++)box(metal,s*(center-.56),.01,j+n*.04,.22,.008,.016)
  }
 }
 // In the distributor each call sign has its own machinery or occupied area.
 function signature(){
  const near=-2.349,far=5.926
  const consoleRow=(X,Z,n)=>{
   for(let k=0;k<n;k++){
    const u=X+(k-(n-1)/2)*.721
    wall(trim,u,.588,Z,.708,1.176,.764)
    box(steel,u,1.224,Z,.697,.129,.74)
    box(black,u,.821,Z+.402,.563,.275,.043)
    for(let j=0;j<6;j++){
     cyl(j%3===2?red:j%2?green:chrome,u-.222+j*.088,.837,Z+.453,.028,.072,root,'z')
     box(chrome,u-.23+j*.093,.268,Z+.389,.038,.224,.031)
    }
    box(panelMat,u,1.573,Z-.197,.674,.611,.317)
    gauge(u-.137,1.586,Z,.12)
    gauge(u+.137,1.586,Z,.12)
   }
  }
  const stretcher=(X,Z,med)=>{
   inset(X,Z,.791,2.153,.987)
   box(steel,X,.633,Z,.8,.059,2.114)
   box(med?white:green,X,.729,Z,.767,.132,2.07)
   for(let s of sides)for(let v of sides){
    cyl(metal,X+s*.361,.438,Z+v*.944,.026,.692)
    cyl(rubber,X+s*.361,.091,Z+v*.944,.088,.048,root,'x')
    cyl(chrome,X+s*.361,.091,Z+v*.944,.047,.059,root,'x')
   }
   for(let q of sides)cyl(metal,X+q*.393,.878,Z,.017,1.961,root,'z')
   if(med)for(let q of sides)box(red,X,.808,Z,q<0?.362:.089,.024,q<0?.089:.362)
   shade(X,Z,1.844,3.269)
  }
  const tank=(X,Z,m,size)=>{
   const R=size*.5
   inset(X,Z,size,size,2.74);shade(X,Z,size*1.821,size*1.821)
   cyl(m,X,1.299,Z,R,2.152)
   for(let q of sides)box(steel,X+q*R*.39,.135,Z,.141,.27,.671);for(let j of sides)ball(m,X,1.299+j*1.072,Z,R,.217,R)
   for(let h of [.272,.451,1.859,2.331])cyl(metal,X,h,Z,R+.035,.068)
   gauge(X,1.595,Z+R,.143);wheel(X,.948,Z+R+.097,.189)
   cyl(steel,X,2.741,Z,.103,.521)
  }
  const tableTop=(X,Z,w,d)=>{
   wall(wood,X,.85,Z,w,.105,d)
   inset(X,Z,w,d,.916)
   for(let s of sides)for(let q of sides)box(metal,X+s*(w*.5-.056),.403,Z+q*(d*.5-.054),.073,.806,.073)
   shade(X,Z,w*1.82,d*1.46)
  }
  const railPair=(len,dist)=>{
   for(let s of sides){
    balustrade(s*dist,1.832,len)
    box(metal,s*dist,.162,1.832,.171,.134,len+.119)
   }
  }
  const rack=(X,Z,rot)=>{
   let g=group(X,0,Z);g.rotation.y=rot;archive(g,false);bake(g)
   inset(X,Z,.742,3.924,2.198)
   shade(X,Z,1.465,5.637)
  }
  const beamHoist=(Z,reel)=>{
   for(let q of sides)post(q*(center-.727),Z)
   box(metal,0,2.401,Z,center*2-1.07,.253,.332)
   hazard(0,2.379,Z+.17,center*2-1.49)
   if(reel){
    for(let q of sides)box(steel,q*.298,2.111,Z,.076,.66,.341)
    cyl(black,0,1.961,Z,.212,.519,root,'x')
    for(let k=0;k<9;k++)cyl(chrome,-.23+k*.057,1.961,Z,.217,.031,root,'x')
    cyl(steel,0,1.476,Z+.199,.021,.957)
    cable(gold,[[0,1.047,Z+.199],[.041,.889,Z+.199],[.188,.882,Z+.199],[.216,.96,Z+.199]],.03)
    inset(0,Z,.595,.449,2.425)
   }
  }
  const waterDeck=(Z,L,X,w)=>{
   inset(X,Z,w,L,.317)
   box(metal,X,.259,Z,w,.105,L)
   for(let j=0;j<L/.168;j++)box(chrome,X,.318,Z-L*.5+j*.168,w,.018,.042)
  }
  const k=theme
  switch(k){
   case 'triage':
    for(let q of sides)stretcher(q*1.276,q*1.195,true)
    tableTop(-1.388,3.374,1.283,.651)
    model(11,-1.385,.91,3.38);model(9,-1.064,.91,3.338)
    break
   case 'bench':
    tableTop(.23,1.01,1.634,2.789)
    prop('metal_toolbox',.223,.911,.444,.388,.02)
    for(let i=0;i<5;i++)cyl(chrome,-.28+i*.153,1.041,1.759,.065,.291)
    beamHoist(1,false);break
   case 'reels':
    consoleRow(0,.7,2)
    for(let s of sides){
     box(metal,.398*s,2.056,.537,.797,.928,.13)
     cyl(black,.398*s,2.076,.661,.331,.106,root,'z')
     for(let j=0;j<6;j++){let a=PI*j/3;cyl(chrome,.398*s+.188*Math.cos(a),2.076+.188*Math.sin(a),.719,.078,.012,root,'z')}
    }
    break
   case 'collapse':
    for(let j=0;j<29;j++){
     const u=-.705+(r()-.5)*1.39,v=1.57+(r()-.5)*2.34,h=.18+.77*r()
     const slab=box(panelMat,u,h*.37,v,.268+r()*.476,h,.259+r()*.566)
     slab.rotation.set(r()*.51,r()*PI,r()*.7)
    }
    inset(-.729,1.55,1.689,2.66,1.05)
    box(chipped,-.298,1.57,1.647,3.4,.244,.524).rotation.z=.851
    cable(black,[[-1.73,2.847,1.383],[-.79,1.98,1.5],[.15,.66,1.49]],.049)
    break
   case 'sluice':
    railPair(5.381,.89);beamHoist(1.009,true)
    for(let s of sides)cyl(metal,s*1.426,.294,1.722,.271,5.37,root,'z')
    break
   case 'checkpoint':
    for(let s of sides){
     const X=1.881*s,Z=2*s
     wall(trim,X,.479,Z,2.507,.969,.626)
     hazard(X,.642,Z+.331,2.455)
     for(let j=0;j<12;j++)cyl(metal,X-1.19+j*.216,1.999,Z,.019,2.047)
     sign(s>0?'ПОСТ  01':'ПОСТ  02',X,1.754,Z+.061,1.08,.28)
    }
    consoleRow(-1.44,-.967,2);break
   case 'switchboard':case 'relay':
    for(let j=0;j<(k==='relay'?2:3);j++){
     const Z=-1.296+j*2.04,X=(j%2?1:-1)*(center-.831)
     wall(metal,X,1.201,Z,.529,2.412,.904)
     for(let u=0;u<7;u++){
      box(black,X,.334+u*.263,Z+.491,.443,.173,.081)
      for(let v of sides)cyl(u%2?green:red,X+v*.12,.334+u*.263,Z+.552,.033,.044,root,'z')
     }
     if(k==='relay')cable(black,[[X,2.401,Z],[X,2.586,Z],[0,2.314,Z],[.625,2.985,Z-.661]],.022)
    }
    if(k==='switchboard'){tableTop(.616,-3.38,1.312,.713);prop('vintage_radio_transceiver',.577,.908,-3.381,.381)}
    break
   case 'transformer':
    wall(trim,0,.918,1.33,1.929,1.836,2.154)
    for(let s of sides)for(let j=0;j<10;j++)box(steel,s,1.047,.369+j*.206,.249,1.308,.064)
    for(let j of [-1,0,1]){
     cyl(black,j*.648,2.064,1.314,.077,.713)
     for(let n=0;n<5;n++)cyl(white,j*.648,1.941+n*.104,1.314,.139,.046)
     cable(black,[[j*.648,2.376,1.314],[j*.718,2.724,1.266],[j*.747,2.924,.277]],.036)
    }
    hazard(0,1.618,2.433,1.925);break
   case 'screens':
    for(let q of sides){
     let X=q*.99,Z=q*1.917
     wall(clinic,X,1.35,Z,1.916,2.311,.046)
     for(let s of sides)cyl(chrome,X+s*.969,1.299,Z,.021,2.587)
     cyl(steel,X,2.517,Z,.027,2.046,root,'x')
    }
    break
   case 'ribs':
    for(let j=0;j<6;j++){
     let Z=-2.82+j*1.847
     for(let s of sides){
      wall(metal,1.414*s,1.03,Z,.162,2.061,.19)
      box(metal,1.099*s,2.309,Z,.152,.953,.191).rotation.z=s*.731
     }
     box(metal,0,2.644,Z,1.643,.17,.19)
    }
    break
   case 'bridge':case 'pool':
    if(k==='bridge'){
     railPair(8.31,1.505)
     for(let i=-2;i<=2;i++)waterDeck(1.856+i*1.677,1.028,0,2.927)
    }else{
     for(let s of sides){
      waterDeck(.421,6.359,s*1.907,1.764)
      balustrade(s*1.089,.421,6.31)
     }
     tank(0,4.62,trim,1.122)
    }
    break
   case 'records':
    for(let s of sides)rack(s*1.52,1.193+s*1.271,s>0?-PI/2:PI/2)
    break
   case 'canteen':
    for(let s of sides){
     tableTop(s*1.847,1.095,1.071,4.31)
     for(let q of sides)wall(wood,s*1.847+q*.927,.301,1.095,.346,.428,4.166)
     for(let i=0;i<5;i++)cyl(chrome,s*1.847,.924,-.572+i*.846,.113,.049)
    }
    break
   case 'aerial':
    consoleRow(.11,1.742,2)
    for(let u=0;u<3;u++){
     ring(chrome,.11,1.83,1.744,.727,.026).rotation.y=u*.9
    }
    cyl(metal,.11,2.698,1.744,.049,.616)
    break
   case 'pallets':
    for(let j=0;j<3;j++){
     let X=(j%2?1:-1)*1.123,Z=-1.687+j*2.78
     for(let n=0;n<=j;n++)prop('old_military_crate',X,n*.549,Z,.549,.014*n)
     inset(X,Z,1.222,.878,(j+1)*.556);shade(X,Z,2.142,1.51)
    }
    break
   case 'boiler':
    for(let s of sides){
     tank(s*1.433,1.959,metal,1.767)
     cyl(metal,s*1.433,2.796,.63,.108,2.658,root,'z')
    }
    break
   case 'console':
    consoleRow(.03,1.524,4)
    for(let q of sides){
     prop('painted_wooden_chair_02',q*.766,0,2.568,.962,PI+.08*q)
     inset(q*.766,2.568,.612,.56,1.05)
    }
    break
   case 'classroom':
    for(let j=0;j<3;j++)for(let s of sides)tableTop(s*1.607,-1.04+1.561*j,1.723,.62)
    wall(green,0,1.573,-3.521,4.24,1.764,.084)
    for(let s of sides)box(wood,s*1.953,1.266,-3.589,.109,2.532,.106)
    sign('УЧЕБНЫЙ КЛАСС',0,1.791,-3.45,2.015,.311)
    break
   case 'wash':
    for(let z of [-2.22,1.18,4.58]){
     let X=z===1.18?.927:-.977
     wall(white,X,.567,z,.914,1.134,.951)
     cyl(black,X,.574,z+.5,.329,.126,root,'z');ring(chrome,X,.574,z+.572,.336,.036)
     cyl(red,X+.251,.983,z+.511,.043,.046,root,'z')
    }
    break
   case 'flywheel':
    wall(metal,0,.179,.011,2.591,.358,1.938)
    cyl(trim,0,1.261,.011,.969,1.877,root,'x')
    for(let q of sides){
     ring(rust,1.032*q,1.261,.011,.898,.091).rotation.y=PI/2
     cyl(metal,1.162*q,1.261,.011,.251,.532,root,'x')
    }
    for(let j=0;j<7;j++)cyl(metal,-.776+j*.256,1.261,.011,1.018,.046,root,'x')
    inset(0,0,2.548,2.011,2.21);break
   case 'stretchers':
    for(let j=0;j<3;j++)stretcher((j%2?1:-1)*1.07,-2.451+j*3.433,j===1)
    break
   case 'winch':
    beamHoist(1.613,true);waterDeck(1.62,2.996,.022,1.67);break
   case 'capsule':
    for(let s of sides)for(let j of sides)tank(s*1.891,j*2.064+.5,trim,1.128)
    consoleRow(.01,1.164,2);break
  }
 }
 signature()
 // Junction ribs and hanging low-voltage leads.
 for(let j of [-10.97,-4.91,3.741,10.865]){
  box(panelMat,0,2.895,j,center*2,.21,.286)
  if(wear>0)cable(black,[[-center+.271,2.774,j],[-1.266,2.628,j+.16],[-.644,2.646-wear*.077,j+.26],[.39,2.622-wear*.097,j+.28],[1.421,2.69,j+.16],[center-.361,2.709,j]],.022)
 }
 if(wear){
  // Grime is patterned once per site, then baked into a single decal pass.
  const c=canvas(384,512),tex=new T.CanvasTexture(c.canvas),stains=[]
  tex.colorSpace=T.SRGBColorSpace
  for(let k=0;k<64;k++){
   let u=r()*384,v=r()*146,L=30+r()**3*397
   c.fillStyle='rgba(32,21,13,'+(.044+r()*.096)+')'
   for(let i=0;i<13;i++){
    const w=1+r()*13
    c.fillRect(u-w/2+r()*4,v+r()*29,w,L*r())
   }
   if(wear>=2){
    c.fillStyle='#0e1a121f'
    for(let i=0;i<76;i++)c.fillRect(u+r()*51-25,v+r()*107,r()*6,r()*6)
   }
  }
  c.strokeStyle='#100d0b66';c.lineWidth=1.3;c.beginPath();c.moveTo(142,0)
  let ux=142
  for(let j=0;j<33;j++){ux+=r()*43-20;c.lineTo(ux,41+7*j)}
  c.stroke()
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.225*wear,depthWrite:false})
  stains.push(...marks)
  if(!stains.length)stains.push(new T.PlaneGeometry(.06,.06).translate(0,1.5,westEnd+.12))
  const dirty=mesh(mergeGeometries(stains),mat,0,0,0)
  dirty.castShadow=false
  stains.forEach(a=>a.dispose())
  // Fallen paint, masonry, record sheets and timber splinters.
  const debrisCount=(detail?50:19)*wear
  for(let j=0;j<debrisCount;j++){
   const X=(r()>.5?1:-1)*(r()<.772?center-.316-r()*.54:r()*8.64)
   const Z=r()*23.41-11.68
   let paper=r()<.118
   const h=.011+r()**6*.039
   const a=box(paper?white:r()>.75?wood:panelMat,X,paper?.012:.5*h,Z,paper?.19:.04+r()*.105,paper?.004:h,paper?.274:.034+r()*.076)
   a.rotation.y=r()*PI
  }
 }
 for(let j of [-9.336,-2.983,5.31]){
  const power=[11.1,8.3,6.7,3.4,7.8,10.2][kind]
  const lamp=fluorescent(0,j,power,j>0&&kind===5?0xe05f35:tint)
  if(j===-2.983&&wear>=2)anim.push(()=>{lamp.intensity=power*(Math.sin(2.1*t)>.913?.39+r()*.64:1)})
 }
 ambient.intensity=factory?.67:kind===3?.212:kind===0?.54:.382
 // Limit room lights to a constant shader budget; move a light to the nearest occupied bay.
 if(!mobile||cfg.quality>=2){
  const lamps=[new T.PointLight(0xa9dfec,0,7.8),new T.PointLight(0xffce89,0,7.8)]
  root.add(...lamps)
  for(let [u,v] of sideCenters)fluorescent(u,v,0)
  anim.push(dt=>{
   for(let i=0;i<2;i++){
    const j=z<north?0:z<south?1:2,wing=wings[j*2+i]
    const l=lamps[i],Z=wing.Z,X=wing.side*(wing.radius+center)*.5
    const power=(kind===3?4.2:9.6)*clamp(Math.min(wing.B-z,z-wing.A)*.95,0,1)
    l.position.set(X,2.627,Z);l.intensity=power
   }
  })
 }
 const shadowTex=new T.CanvasTexture(ao.canvas)
 const shadowMesh=mesh(mergeGeometries(shadows),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),0,0,0)
 shadowMesh.castShadow=false;shadows.forEach(a=>a.dispose())
 function endWall(side,lift){
  const g=group(0,0,side===1?eastEnd-.133:westEnd+.133)
  g.rotation.y=side>0?PI:0
  box(black,0,1.194,0,2.076,2.388,.083,g)
  for(let s of sides){
   box(metal,s*.433,1.145,.107,.846,2.291,.124,g)
   box(steel,s*.433,1.145,.174,.719,2.127,.029,g)
   box(metal,s*.996,1.212,.088,.123,2.424,.277,g)
   if(!lift){
    box(black,s*.431,1.675,.201,.27,.51,.072,g)
    box(glass,s*.431,1.675,.244,.22,.453,.03,g)
    cyl(chrome,s*.149,.973,.252,.021,.407,g)
    for(let h of [.799,1.164])box(metal,s*.149,h,.227,.085,.07,.106,g)
   }
  }
  box(steel,0,2.384,.116,2.104,.125,.232,g)
  if(lift){
   box(metal,1.262,1.3,.088,.198,.547,.125,g)
   for(let i=-1;i<=1;i++)cyl(i===0?gold:chrome,1.262,1.293+i*.122,.178,.041,.056,g,'z')
  }
  const label=lift?'ЛИФТ     /     0'+(level+1):factory?'НА УЛИЦУ':'ВЫХОД   ↑'
  sign(label,0,2.672,.155,1.61,.376,0,'#f2edca',lift?'#4c3f31':'#24503d',g)
  bake(g)
 }
 endWall(1,false);endWall(-1,false);if(kind===5)bunkerWatch(id,center)
 act(0,eastEnd-.378,'Вернуться на поверхность',back,2.689)
 act(0,westEnd+.378,'Выход через тамбур',back,2.554)
 if((Math.abs(x)>center&&Math.abs(x)>wings[(z<north?0:z<south?2:4)+(x>0?1:0)].radius-.26)||blocked(x,z)){x=0;z=-10}
 if(flooded){
  // Pack slopes from many differently oriented waves into a tileable normal map.
  // The same small texture is reused at three drifting scales in all flooded sites.
  if(!bunker.waveTexture){
   const n=128,sectors=51,values=new Float32Array(n*n*3),pixels=new Uint8Array(n*n*4)
   const waveSeed=rng(418739),phase=new Float32Array(n)
   for(let j=0;j<n;j++)phase[j]=Math.sin(2*PI*j/n)
   for(let k=0;k<sectors;k++){
    const direction=waveSeed()*PI,freq=3+waveSeed()**1.8*22
    const xStep=Math.round(Math.cos(direction)*freq),zStep=Math.round(Math.sin(direction)*freq)
    const off=Math.floor(waveSeed()*n),weight=(.66+waveSeed()*.68)/Math.sqrt(1+.023*freq)
    for(let j=0;j<n;j++)for(let h=0;h<n;h++){
     let p=(j*n+h)*3,index=j*zStep+h*xStep+off
     const slope=phase[index&127]*weight/freq
     values[p]+=xStep*slope
     values[p+1]+=zStep*slope
     values[p+2]+=phase[(index+32)&127]*weight
    }
   }
   for(let p=0;p<n*n;p++){
    for(let k=0;k<3;k++)pixels[p*4+k]=clamp(128+values[p*3+k]*(k===2?10:15),0,255)
    pixels[p*4+3]=255
   }
   const map=bunker.waveTexture=new T.DataTexture(pixels,n,n,T.RGBAFormat)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
  }
  const rings=Array.from({length:4},()=>new T.Vector4(0,0,-10,0))
  const liquid=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{tick:{value:0},beam:{value:0},slopes:{value:bunker.waveTexture},foot:{value:rings},lampTint:{value:new T.Color(tint)}},
   vertexShader:`varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:`varying vec3 world;
   uniform float tick,beam;
   uniform sampler2D slopes;
   uniform vec4 foot[4];
   uniform vec3 lampTint;
   vec3 glint(vec3 eye,vec3 normal,vec3 point,vec3 tint){
    vec3 toward=point-world;
    float attenuation=1./(1.+.12*dot(toward,toward));
    vec3 halfway=normalize(normalize(toward)+eye);
    float c=clamp(dot(halfway,normal),0.,1.);
    return tint*attenuation*(pow(c,418.)*2.8+pow(c,51.)*.31+.021);
   }
   void main(){
    vec2 p=world.xz;
    vec3 v=texture2D(slopes,p*.117+tick*vec2(-.0088,.0131)).rgb-.5;
    vec2 uv=mat2(.816,.578,-.578,.816)*p;
    vec3 u=texture2D(slopes,uv*.272+tick*vec2(.031,-.012)+v.rb*.039).rgb-.5;
    vec2 w=texture2D(slopes,uv.yx*.673+tick*vec2(.021,.041)+u.gb*.037).rg-.5;
    vec2 wind=v.xy*.158+u.yx*.217+w*.098;
    float wake=0.;
    for(int j=0;j<4;j++){
     float age=tick-foot[j].z;
     if(age>=0.&&age<1.7){
      vec2 delta=p-foot[j].xy;
      float radius=length(delta);
      float front=radius-.083-age*1.22+.041*v.z;
      if(abs(front)<.43){
       float env=max(0.,1.-abs(front)*2.34);
       float strength=foot[j].w*env*env*max(0.,1.-age*.59);
       float wave=sin(front*38.)+.31*sin(front*67.);
       wind+=.235*wave*strength*delta/(radius+.012);
       wake+=strength*max(0.,wave);
      }
     }
    }
    vec3 N=normalize(vec3(wind.x,1.,wind.y));
    vec3 E=normalize(cameraPosition-world);
    float fres=pow(1.-clamp(dot(E,N),0.,1.),3.);
    float clarity=.5+v.z*.47+u.z*.31;
    vec3 bed=mix(vec3(.005,.014,.013),vec3(.021,.057,.049),clarity);
    vec3 result=mix(bed,vec3(.057,.092,.096),fres);
    result+=glint(E,N,vec3(0.,2.62,-9.336),lampTint);
    result+=glint(E,N,vec3(0.,2.62,-2.983),lampTint);
    result+=glint(E,N,vec3(0.,2.62,5.31),lampTint);
    result+=beam*vec3(.104,.095,.067)*pow(max(0.,dot(E,N)),4.);
    result+=vec3(.11,.14,.15)*wake;
    gl_FragColor=vec4(result,.70+.257*fres-.148*clarity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
  })
  const surface=mesh(new T.PlaneGeometry(2*limit-.152,L-.18),liquid,0,.224,origin)
  surface.rotation.x=-PI/2;surface.castShadow=false;surface.renderOrder=2
  surface.geometry.addEventListener('dispose',()=>liquid.dispose())
  // Two short, non-looping Foley buffers. A low slosh is followed by scattered,
  // upward-pitched droplet transients; pitch and gain vary with walking speed.
  function splash(power){
   if(typeof audio==='undefined'||!audio||!master||cfg.steps<=0||audio.state!=='running')return
   if(!bunker.slush){
    const rand=rng(7842),rate=audio.sampleRate,N=Math.ceil(rate*.41)
    bunker.slush=[0,1].map(v=>{
     let sample=audio.createBuffer(1,N,rate),data=sample.getChannelData(0)
     let soft=0,fast=0,slow=0
     for(let j=0;j<N;j++){
      let sec=j/rate,s=rand()*2-1
      fast+=.354*(s-fast);soft+=.091*(s-soft);slow+=.016*(s-slow)
      data[j]=Math.min(1,sec*85)*Math.exp(-sec*10)*((soft-slow)*1.51+.187*(fast-soft))
     }
     for(let n=0;n<43;n++){
      let start=Math.floor(rate*(.026+.275*rand()**2)),f=265+rand()**2*1791,amp=(.016+.034*rand())*(v?.89:1)
      for(let j=start;j<Math.min(N,start+rate*.047);j++){
       let sec=(j-start)/rate
       data[j]+=amp*Math.sin(2*PI*f*sec*(1+sec*5))*Math.min(1,sec*1408)*Math.exp(-sec*117)
      }
     }
     return sample
    })
   }
   const source=audio.createBufferSource(),gain=audio.createGain()
   source.buffer=bunker.slush[step%2];source.playbackRate.value=.89+Math.random()*.185
   gain.gain.value=cfg.steps*.42*power
   source.connect(gain);gain.connect(master)
   source.onended=()=>{source.disconnect();gain.disconnect()};source.start()
  }
  let lx=x,lz=z,dist=.381,step=0,lastWet=y<.165,lastStamp=-1
  anim.push(dt=>{
   liquid.uniforms.tick.value=t;liquid.uniforms.beam.value=torch?1:0
   const dx=x-lx,dz=z-lz,travel=Math.hypot(dx,dz),speed=travel/Math.max(.001,dt)
   const wet=y<.165,landed=wet&&!lastWet
   lx=x;lz=z;lastWet=wet
   if(!wet||travel>1||typeof paused!=='undefined'&&paused)return
   dist+=travel
   if(landed||dist>.815&&t-lastStamp>.231){
    const amp=landed?1.27:clamp(.316+speed*.127,.42,1.15),lateral=(step%2?1:-1)*.128
    const side=travel>.001?lateral/travel:0
    rings[step%4].set(x+side*dz,z-side*dx,t,amp)
    dist=0;lastStamp=t;splash(amp);step++
   }
  })
 }
}

// The surface rig and cutaway passages share an entrance-local coordinate frame.
const entryNodes=new WeakMap()
let entryFinishes
function finishesForEntry(){
 if(entryFinishes)return entryFinishes
 function patina(base,tint,wear){
  let m=base.clone(),r=rng(wear+901),c=canvas(768)
  if(!base.map?.image)return m;c.drawImage(base.map.image,0,0,768,768)
  c.globalCompositeOperation='multiply'
  let g=c.createLinearGradient(0,0,0,768)
  g.addColorStop(0,'#b0a699');g.addColorStop(.16,'#efede3');g.addColorStop(.64,'#fffefa');g.addColorStop(1,'#b4a693')
  c.fillStyle=g;c.fillRect(0,0,768,768)
  for(let i=0;i<100;i++){
   let x=r()*768,h=36+r()**2*390
   let l=c.createLinearGradient(0,0,0,h)
   l.addColorStop(0,'rgba(63,38,18,.33)');l.addColorStop(1,'rgba(120,89,38,0)')
   c.fillStyle=l;c.fillRect(x,0,2+r()*20,h)
  }
  c.globalCompositeOperation='source-over'
  for(let i=0;i<wear*16;i++){
   let x=r()*768,y=r()*768
   if(r()<.6)y=r()<.5?768-r()*90:r()*75
   for(let j=0;j<25;j++){
    x+=r()*10-5;y+=r()*8-4
    c.fillStyle=r()>.54?'#1b160fc2':'#85360aa0'
    c.fillRect(x,y,1+r()*6,1+r()*5)
   }
  }
  if(!base.metalness)m.color.setRGB(1.23,1.18,1.14);if(!base.metalness)for(let i=0;i<7;i++){
   c.strokeStyle='#1d1a17ab';c.lineWidth=.4+r()*1.7
   let x=r()*768,y=i%2?0:r()*768,dx=r()*10-5
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<22;j++){x+=dx+r()*12-6;y+=r()*11-2;c.lineTo(x,y)}
   c.stroke()
  }
  if(base.metalness)m.color.setHex(tint)
  m.map=new T.CanvasTexture(c.canvas);m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.anisotropy=4
  m.map.colorSpace=base.map.colorSpace;m.map.repeat.copy(base.map.repeat);m.bumpMap=base.bumpMap||m.map;m.roughnessMap=base.roughnessMap||m.map
  return m
 }
 return entryFinishes=[patina(concrete,0xfff6db,3),patina(steel,0x466c6a,3),patina(steel,0x997660,21),patina(steel,0x74835e,12)]
}
function entryStrut(parent,m,p1,p2,r=.026){
 let a=new V(...p1),b=new V(...p2),dir=b.clone().sub(a),center=a.clone().lerp(b,.5)
 let part=cyl(m,center.x,center.y,center.z,r,dir.length(),parent)
 part.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize())
 return part
}
function buildSite(a){
 let {id,X,Z}=a, type=(id-1)%6,r=rng(id*8109),far=Math.hypot(X-x,Z-z)>110
 let [aged,teal,flaked,olive]=finishesForEntry(),iron=[teal,olive,flaked,rust,flaked,teal][type],stone=type===0?concrete:aged
 let site=group(X,0,Z),rigs=[]
 let numeral=String(id).padStart(2,'0')
 function rig(j,U,F,w,d,h){
  let shell=group(U,0,F,site),shutter=group(0,0,0,shell)
  let record={shell,shutter,U,F}
  rigs.push(record)
  coll.push([X+U-w/2,X+U+w/2,Z+F-d,Z+F+.04,-.1,h])
  let title=['Наклонник','Аварийная шахта','Вентиляционный гриб'][j]
  act(X+U,Z+F+.17,()=>z>Z+F-.05?title+' · '+a.label:'',()=>enter(a,j),3.45)
  return record
 }
 function finish(h,W,H,Y,hinge,dir){
  let bg=box(h===left?railDark:black,0,Y,h===left?-.89:-.208,W,H,.05,h.shell)
  h.curtain=bg;h.shutter.position.x=hinge
  let ofs=h===left?-.084:h===middle?-.044:-.153
  h.shutter.position.z=ofs;for(let child of h.shutter.children)child.position.z-=ofs
  h.open=f=>h.shutter.rotation.y=dir*f
  batch(h.shutter);h.shell.remove(bg);batch(h.shell);h.shell.add(bg)
 }
 let left=rig(0,-4,2.68,2.42,6.38,2.72),s=left.shell,d=left.shutter

 // Rough bevels keep exposed casts chipped even at eye level.
 function cast(m,X,Y,Z,w,h,depth,ch=.029){
  if(far)return box(m,X,Y,Z,w,h,depth,s)
  let g=new T.BoxGeometry(w,h,depth,6,6,6),p=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
   let a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=ch*(.43+Math.abs(Math.sin(a*71+b*56+c*391)))
   let nearX=Math.abs(a)>w/2-.002,nearY=Math.abs(b)>h/2-.002,nearZ=Math.abs(c)>depth/2-.002
   if(+nearX+nearY+nearZ>=2)p.setXYZ(i,a-(nearX?Math.sign(a)*k:0),b-(nearY?Math.sign(b)*k:0),c-(nearZ?Math.sign(c)*k:0))
   uv.setXY(i,uv.getX(i)*((i<98?depth:w)/1.94)+.125,uv.getY(i)*(i>=196&&i<294?depth:h)/2.15)
  }
  g.computeVertexNormals();return mesh(g,m,X,Y,Z,s)
 }
 for(let side of [-1,1]){
  let u=.904*side
  cast(stone,u,1.14,-1.522,.577,2.38,2.75)
  cast(moss,u+side*.01,.733,-1.523,.568,1.518,2.743)
  let part=box(stone,u,1.14,-4.649,.577,2.38,3.54,s),p=part.geometry.attributes.position
  for(let i=0;i<p.count;i++)if(p.getZ(i)<0&&p.getY(i)>0)p.setY(i,.21-part.position.y)
  part.geometry.computeVertexNormals()
  for(let i=0;i<3;i++)cast(stone,u+(r()-.5)*.013,.376+i*.76,-.113,.569,.762,.441)
  cast(stone,u,1.976,-.048,.611,.114,.454,.014)
  cast(stone,u,2.222,-.064,.632,.161,.591,.015)
  box(rust,.562*side,1.129,-.133,.076,2.31,.055,s)
  for(let i=0;i<4;i++)cyl(iron,.561*side,.267+i*.563,-.074,.038,.18,s)
 }
 cast(stone,0,2.486,-1.324,2.444,.399,2.985)
 box(stone,0,1.417,-4.612,2.437,.322,4.159,s).rotation.x=-Math.atan2(2.122,3.541)
 left.rear=box(road,0,.151,-6.335,2.38,.51,.159,s);s.remove(left.rear)
 box(road,0,-.028,.35,1.26,.108,1.426,s)
 for(let i=0;i<7;i++)cyl(type===0?steel:rust,.073+i*.146,1.143,-.084,.026,2.224,d)
 for(let h of [.038,1.452,2.244])box(iron,.511,h,-.098,1.044,.059,.047,d)
 for(let u of [.014,1.02])box(iron,u,1.143,-.086,.04,2.241,.052,d)
 sign('ГО  '+numeral,-.748,1.423,.132,.219,.16,0,'#d6ddd0','#265039',s)
 finish(left,1.268,2.409,1.151,-.508,1.53);s.add(left.rear)
 // Ground recess and grass-covered shoulders.
 let soil=group(0,0,0,site),nx=far?10:34,nz=far?9:28;rigs[0].soil=soil
 let g=new T.PlaneGeometry(7.82,7.67,nx,nz);g.rotateX(-PI/2)
 let p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
  let u=p.getX(i),v=p.getZ(i)
  let mound=Math.max(0,1-Math.pow(Math.abs(u)/3.893,1.95)-Math.pow(Math.abs(v)/3.825,2.5))**.87
  let h=2.34*mound*(.94+r()*.082)*clamp((v<0?3.8:3.48)-Math.abs(v),0,1)
  if(Math.abs(u)<1.03)h=-.3
  if(u>2.53&&v>.81)h*=1-clamp((u-2.53)/.52,0,1)*clamp((v-.81)/.33,0,1)
  p.setY(i,h-.054);uv.setXY(i,uv.getX(i)*2.5,uv.getY(i)*2.51)
 }
 let keep=[]
 for(let tri=0;tri<g.index.count;tri+=3){
  let idx=[g.index.getX(tri),g.index.getX(tri+1),g.index.getX(tri+2)]
  if(idx.some(i=>Math.abs(p.getX(i))<1.02||p.getX(i)>3.145&&p.getZ(i)>.95))continue
  keep.push(...idx)
 }
 g.setIndex(keep);g.computeVertexNormals()
 mesh(g,leafy,-4,0,-.66,soil)
 if(!far){let poses=[]
 for(let i=0;i<p.count;i++){
 let u=p.getX(i),v=p.getZ(i),H=p.getY(i);if(H>.062&&Math.abs(u)>1.22&&r()>.27)poses.push([X-4+u,H+.05,Z+v-.66,r()*PI,.17+r()*.32,.091+r()*.28,.24])
 }
 repeated(new T.PlaneGeometry(1,1),foliage,poses,false)}
 for(let i=0;i<2;i++){let a=i?4:0;ao(X+a,.004,Z+1.52,3.1,2.77)}
 for(let sign of [-1,1])for(let i=0;i<7;i++){
  let u=-4+sign*(1.39+i*.385),dx=u+4,V=3.99*Math.max(0,1-(dx/4.29)**2-.135)**.4
  coll.push([X+u-.19,X+u+.19,Z-.66-V,Z-.66+V,-.2,2])
 }
 // Distressed formwork and hand-bent, closely spaced horizontal bars.
 let middle=rig(1,0,2.34,1.76,1.613,1.622)
 s=middle.shell;d=middle.shutter
 for(let side of [-1,1])cast(stone,side*.727,.772,-.804,.293,1.638,1.59,.018)
 cast(stone,0,1.513,-.806,1.24,.155,1.588,.012)
 cast(stone,0,.088,-.172,1.24,.235,.338,.012)
 cast(road,0,-.015,-.118,1.795,.179,.272,.014)
 for(let side of [-1,1]){
  box(rust,.581*side,.829,-.081,.042,1.246,.073,s)
  cyl(iron,-.546,.84+side*.493,-.026,.032,.122,s)
 }
 for(let i=0;i<16;i++){
  let py=.236+i*.077,p0=[0,py,-.047]
  for(let k=1;k<=4;k++){
   let p1=[.279*k,py+(r()-.5)*.027,-.047+r()*.023]
   entryStrut(d,entryFinishes[5]??=(()=>{let m=rust.clone();m.color.setRGB(.243,.257,.275);return m})(),p0,p1,.016);p0=p1
  }
 }
 for(let u of [.016,.548,1.104])box(iron,u,.836,-.017,.033,1.228,.031,d)
 for(let h of [.228,1.42])box(iron,.56,h,-.066,1.152,.041,.044,d)
 finish(middle,1.22,1.25,.816,-.56,1.56)
 // The mushroom's cap, inward-tapered vanes and whitewashed plinth are rigid.
 let hood=rig(2,4,1.736,1.518,1.309,1.688)
 s=hood.shell;d=hood.shutter
 const lime=entryFinishes[4]??=concrete.clone()
 lime.color.setRGB(1.96,2.07,2.14);lime.normalScale.setScalar(.32);lime.emissive.setRGB(.071,.073,.076)
 cast(lime,0,.171,-.471,1.447,.427,1.45,.022)
 cyl(aged,0,.465,-.471,.423,.208,s,'y',.488)
 mesh(new T.CylinderGeometry(.391,.407,.422,32,1,true,.94,PI*2-1.88),steel,0,.727,-.471,s)
 for(let h of [.562,.928])cyl(black,0,h,-.471,.428,.059,s)
 cyl(lime,0,1.115,-.471,.545,.368,s)
 cyl(lime,0,1.343,-.471,.98,.148,s)
 cyl(lime,0,1.546,-.471,.023,.264,s,'y',.98)
 for(let i=0;i<6;i++){
  let q=2*PI*i/6,u=Math.sin(q),v=Math.cos(q)
  let fin=box(lime,u*.629,.831,-.471+v*.629,.021,.91,.565,s)
  fin.rotation.y=q
  let p=fin.geometry.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)<0&&p.getZ(i)>0)p.setZ(i,-.156)
  fin.geometry.computeVertexNormals()
 }
 for(let k=0;k<9;k++)box(steel,.031+.07*k,.743,-.158,.017,.359,.028,d)
 for(let h of [.591,.742,.889])box(rust,.308,h,-.153,.617,.018,.025,d)
 finish(hood,.726,.378,.742,-.313,1.55)
 // Individual blades and low ground cover breaking up the concrete contours.
 if(!far){
  let flora=group(0,0,0,site)
  for(let k=0;k<80;k++){
   let angle=r()*2*PI,xx,zz
   if(k<25){xx=4+Math.cos(angle)*(.955+.23*r());zz=1.27+Math.sin(angle)*(.957+.22*r())}
   else if(k<47){xx=Math.cos(angle)*(1.18+.37*r());zz=1.55+Math.sin(angle)*(1.17+r()*.47)}
   else{xx=-4+(r()>.5?1:-1)*(.66+r()*2.44);zz=2.47+r()*1.17}
   let h=.1+r()*.29
   for(let j=0;j<6;j++){
    let l=h*(.66+r()*.81),blade=mesh(new T.ConeGeometry(.024,l,3),r()<.52?grass:green,xx+.18*r(),l*.37-.032,zz+.2*r(),flora)
    blade.rotation.z=r()-.5;blade.rotation.x=r()-.5
   }
  }
  for(let k=0;k<28;k++){
   let xx,zz,yy=-.021
   if(k<8){xx=4+(r()>.5?1:-1)*(.225+r()*.802);zz=2.124+r()*.172}
   else if(k<15){xx=(r()>.5?1:-1)*(.891+r()*.309);zz=2.155+r()*.553}
   else{xx=-4+(r()>.5?1:-1)*(.63+r()*1.782);zz=2.717+r()*.485}
   for(let j=0;j<7;j++){
    let a=r()*2*PI,delta=.074+r()*.235,high=.15+r()*.26
    let g=new T.PlaneGeometry(.067,high,2,5),p=g.attributes.position
    for(let b=0;b<p.count;b++){
     let f=clamp(p.getY(b)/high+.5,0,1)
     p.setXYZ(b,Math.sin(PI*f)**.65*p.getX(b),high*f*(1.24-f*.55),delta*f*f-.36*Math.abs(p.getX(b)))
    }
    g.computeVertexNormals();mesh(g,r()<.7?green:grass,xx,yy,zz,flora).rotation.y=a
   }
  }
  batch(flora)
 }
 entryNodes.set(a,{site,rigs})
}
function descend(a,j,done){
 let link=entryNodes.get(a)
 if(!link||a.k!=='site')return done()
 play();$('hud').hidden=$('touch').hidden=true
 let cut=link.rigs[j],stage=group(a.X+cut.U,0,a.Z+cut.F),w=stage.position
 let original=cam.position.clone().sub(w),orient=cam.quaternion.clone()
 let clock=0,gate,ringValve,route,step=-1
 let ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)}
 let head=[1.56,.822,.747][j],near=[1.77,1.4,.905][j]
 let edge=j===2?.125:0,focus=new V(edge,head,near)
 const light=(u,v,h,intensity,color)=>{let bulb=new T.PointLight(color,intensity,6);bulb.position.set(u,v,h);stage.add(bulb);return bulb}
 const wall=(m,U,V,W,b,h,d)=>box(m,U,V,W,b,h,d,stage)
 const rod=(m,p,q,r)=>entryStrut(stage,m,p,q,r)
 wall(grass,0,-.18,15.96,96,.281,32)
 for(let sign of [-1,1])wall(grass,sign*24.482,-.18,-16,47.056,.281,32)
 if(!j){
  // Cast steps and a pressure door at the far end.
  for(let i=0;i<18;i++){
   let v=-i*.188,h=-.53-i*.31
   wall(concrete,0,v-.142,h,1.78,.284,.32)
   wall(steel,0,v+.006,h+.127,1.72,.015,.042)
  }
  wall(concrete,0,-3.47,-8.21,1.84,.565,4.63)
  wall(road,0,-.93,-8.592,2.027,.132,3.99);wall(concrete,0,.043,-6.579,2.027,1.946,.22)
  for(let s of [-1,1]){
   wall(concrete,.923*s,-1.949,-5.22,.143,4.542,10.42)
   let trim=wall(paint,.848*s,-.568,-3.154,.025,1.004,6.502)
   trim.rotation.x=-.537
   rod(steel,[s*.703,.929,-.46],[s*.703,-2.288,-5.775],.03)
   for(let i=0;i<=6;i++)rod(rust,[s*.703,.926-i*.534,-.46-i*.89],[s*.703,-.073-i*.534,-.46-i*.89],.021)
   wall(steel,s*.755,-2.092,-8.149,.185,2.281,.333)
   wall(paint,s*.837,-2.53,-7.271,.056,1.313,2.822)
   for(let h=0;h<8;h++)cyl(chrome,s*.755,-3.124+h*.278,-7.963,.038,.054,stage,'z')
  }
  wall(black,0,-2.221,-10.193,2.04,2.855,.211)
  for(let i=0;i<8;i++)wall(steel,0,-3.051+i*.188,-10.061,1.709,.056,.108)
  gate=group(-.661,-2.121,-8.03,stage)
  box(steel,.661,0,0,1.346,2.166,.191,gate)
  box(paint,.661,0,.101,1.204,1.964,.187,gate)
  for(let s of [-1,1]){
   box(rust,.661+s*.53,0,.207,.046,1.794,.059,gate)
   for(let h of [.598,.807])box(steel,.661,s*h,.19,1.24,.076,.102,gate)
  }
  ringValve=group(.661,.063,.324,gate)
  wheel(0,0,0,.287,ringValve)
  batch(ringValve);batch(gate)
  sign('ТАМБУР  /  '+String(a.id).padStart(2,'0'),.661,.478,.203,.551,.137,0,'#ede5be','#203235',gate)
  let s=wall(glow,0,1.868,-3.604,.667,.092,.134)
  s.rotation.x=-.54
  light(0,.606,-3.212,3.42,0xffce9a);light(.04,-1.357,-6.789,3.28,0x99d7ff)
  light(0,-1.593,-9.12,2.9,0xffc280)
 }else if(j===1){
  // One vertical ladder, then a low service gallery.
  wall(concrete,0,-2.58,.051,1.39,5.317,.114)
  wall(concrete,0,-1.54,-1.531,1.384,6.19,.124)
  wall(concrete,0,-5.41,-4.132,1.364,.163,8.252)
  wall(road,0,-4.354,-4.809,1.34,.169,6.628)
  wall(black,0,-4.713,-8.12,1.33,1.224,.112);for(let i=0;i<8;i++)wall(steel,.524-i*.149,-4.811,-8.039,.015,1.03,.054)
  for(let s of [-1,1]){
   wall(concrete,s*.671,-2.424,-4.126,.163,7.224,8.182)
   rod(steel,[s*.288,1.25,-1.31],[s*.288,-4.237,-1.31],.027)
   for(let h=0;h<8;h++)rod(rust,[s*.288,1.051-h*.748,-1.31],[s*.288,1.051-h*.748,-1.467],.022)
   rod(rust,[s*.511,-4.564,-1.568],[s*.511,-4.564,-8.08],.042)
   for(let k=0;k<6;k++)wall(steel,s*.56,-4.832,-1.998-k*.969,.057,.969,.064)
  }
  for(let h=0;h<18;h++)rod(rust,[-.288,1.159-h*.307,-1.31],[.288,1.159-h*.307,-1.31],.021)
  for(let k=0;k<6;k++)wall(steel,0,-4.473,-1.998-k*.969,1.14,.048,.064)
  for(let h of [-1.682,-3.224]){
   wall(glow,.568,h,-1.012,.032,.131,.267)
   light(.45,h,-1.01,.811,0xffb872)
  }
  light(0,-4.82,-2.209,.558,0x85ccfa);light(0,-4.713,-7.275,1.315,0xff8741)
 }else{
  // A continuous curved duct, no ladder. The cap is stationary outside.
  route=new T.CatmullRomCurve3([[.124,.747,-.145],[.12,.731,-.344],[.078,.604,-.46],[0,.311,-.465],[0,-.692,-.47],[0,-2.266,-.47],[0,-2.791,-.71],[0,-3.007,-1.16],[0,-3.11,-3.452],[0,-3.11,-5.07]].map(p=>new V(...p)))
  let duct=new T.TubeGeometry(route,112,.233,32,false),uv=duct.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*7)
  mesh(duct,steel,0,0,0,stage)
  for(let i=1;i<16;i++){
   let f=i/16,a=route.getPointAt(f),b=route.getTangentAt(f)
   ring(i%3?rust:chrome,a.x,a.y,a.z,.222,.012,stage).quaternion.setFromUnitVectors(new V(0,0,1),b)
  }
  let point=route.getPointAt(.794)
  gate=group(point.x,point.y,point.z,stage)
  cyl(finishesForEntry()[3],0,0,0,.218,.039,gate,'z')
  for(let h of [-.08,.08])box(rust,0,h,.024,.38,.024,.024,gate)
  ring(chrome,0,0,.033,.121,.013,gate)
  for(let k=0;k<8;k++)cyl(steel,.176*Math.cos(k*PI/4),.176*Math.sin(k*PI/4),.026,.017,.025,gate,'z')
  batch(gate)
  wall(road,0,-3.11,-5.062,.812,.708,.034)
  light(0,-3.098,-4.91,.171,0xffb65f)
  
 }
 batch(stage)
 // Soft cloth movement and breathing against the hard-surface echo.
 function movement(frequency,duration,level){
  if(!audio||!master)return
  let sample=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate),wave=sample.getChannelData(0)
  for(let i=0;i<wave.length;i++)wave[i]=(Math.random()*2-1)*Math.sin(PI*i/wave.length)**1.2
  let src=audio.createBufferSource(),eq=audio.createBiquadFilter(),gain=audio.createGain()
  src.buffer=sample;eq.type='bandpass';eq.frequency.value=frequency
  gain.gain.value=level*cfg.steps
  src.connect(eq);eq.connect(gain);gain.connect(master);src.start()
 }
 let travelLamp=light(0,0,0,0,0xffdfbf),breath=-1
 let total=[7.42,7.47,6.64][j],switched=false
 tone(145,.46,.143)
 descent=dt=>{
  clock+=dt
  if(Math.floor(clock/1.27)!==breath){breath=Math.floor(clock/1.27);movement(breath%2?1150:680,breath%2?.48:.64,j?.152:.082)}
  let e=clock,b=ease(e/.53),pos=original.clone().lerp(focus,b),dir=new V(0,0,-1),opening=ease((e-.51)/.786)
  if(!switched&&e>.486){
   for(let node of root.children)if(node.isMesh&&node.material===grass)node.visible=false
   switched=true;cut.curtain.visible=false;link.rigs[0].rear.visible=false
   tone(119,.49,.18);tone(563,.361,.051);movement(1806,.58,.24)
  }
  cut.open(opening)
  if(e>=1.15){
   let approach=ease((e-1.15)/1.27)
   pos.z=near+(-.539-near)*approach
   if(!j){
    let f=clamp((e-2.414)/2.719,0,1),finish=ease((e-5.525)/1.76),settle=ease((e-4.511)/.879)
    pos.z=-.539-f*5.28-.574*settle-finish*3.113+(1-approach)*(near+.539)
    pos.y=1.56-3.182*f+.033*Math.sin(f*36*PI)
    pos.x=.027*Math.sin(f*18*PI)
    dir.y=-.615*ease((e-1.101)/1.112)*(1-settle)
    ringValve.rotation.z=-ease((e-4.827)/.697)*PI*1.382
    gate.rotation.y=ease((e-5.348)/.916)*1.583
    let n=Math.floor(f*18)
    if(n!==step){step=n;tone(n===18?176:83,.128,.114);movement(280,.112,.31)}
   }else if(j===1){
    let f=clamp((e-2.36)/2.835,0,1),level=ease((e-4.198)/1.047),crawl=ease((e-5.104)/2.291)
    pos.z-=.192*ease((e-2.023)/.616)+6.86*crawl
    pos.y=.822-f*5.701+.028*Math.sin(f*32*PI)+.026*Math.sin(crawl*11*PI)
    pos.x=.044*Math.sin(f*16*PI)+.035*Math.sin(crawl*6*PI)
    dir.y=-2.143*ease((e-1.686)/.996)*(1-level)
    let n=Math.floor(f*15)
    if(n!==step){step=n;tone(213+n%3*61,.193,.086);tone(96,.128,.154);movement(2540,.093,.22)}
   }else{
    let f=clamp((e-2.235)/3.456,0,1)*.714+ease((e-5.614)/.953)*.258
    pos.z=near-(near+.145)*ease((e-1.144)/1.092)
    if(e>=2.235){pos=route.getPointAt(f);dir=route.getTangentAt(f)}
    gate.position.y=-3.11+.512*ease((e-5.245)/.685)
    let n=Math.floor(f*14)
    if(n!==step){step=n;tone(n===10?331:84,.244,.088);movement(660,.196,.19)}
   }
  }
  
  if(e>2.574&&j===1)link.site.visible=false
  if(e>2.217&&j===2)link.site.visible=false
  let sub=ease((e-1.013)/1.205)
  ambient.intensity=1.76-sub*(j===2?1.727:1.61)
  sun.intensity=2.44*(1-sub)
  cam.position.copy(pos).add(w);cam.lookAt(cam.position.clone().add(dir))
  if(b<1)cam.quaternion.copy(orient.clone().slerp(cam.quaternion,b))
  cam.rotateZ(Math.sin(e*6.1)*sub*.011)
  flash.position.copy(cam.position);flash.target.position.copy(cam.position).add(dir)
  flash.intensity=j===2?.49*sub:torch?1.66*sub:0
  travelLamp.position.copy(pos)
  travelLamp.intensity=sub*(j===2?.059:j===1?.41:.706)
  renderer.toneMappingExposure=cfg.exposure*(1-.983*ease((e-total+.359)/.355))
  if(e>=total){
   descent=null
   renderer.toneMappingExposure=.526
   done()
  }
 }
}

const fleet=['ЭВС • Скоростной','ЭС2 • Региональный','ЭП2Д • Пригородный','ЭД4М • Пригородный','ЭП • Пассажирский','ВЛ • Грузовой'],railGrey=mat(0x838c8d,.55,.29),railDark=mat(0x383d42,.34,.63),railBlue=mat(0x1c3948,.25,.37)
function repeated(g,material,positions,shadow=true,parent=root){
 if(!positions.length)return
 let a=new T.InstancedMesh(g,material,positions.length),o=new T.Object3D()
 positions.forEach(([X,Y,Z,rot=0,s=1,h=s,w=s],i)=>{o.position.set(X,Y,Z);o.rotation.y=rot;o.scale.set(s,h,w);o.updateMatrix();a.setMatrixAt(i,o.matrix)})
 a.castShadow=shadow;a.receiveShadow=true;parent.add(a);return a
}
function track(Z,Y,start,end){
 let center=(start+end)/2,len=end-start
 box(road,center,Y-.42,Z,len,.38,4.25)
 for(let s of [-1,1])for(let [h,w,d] of [[-.022,.076,.044],[-.096,.026,.12],[-.17,.165,.03]])box(h>-.08?railGrey:railDark,center,Y+h,Z+s*.786,len,d,w)
 let list=[];for(let i=start;i<end;i+=.66)list.push([i,Y-.267,Z])
 repeated(new T.BoxGeometry(.257,.16,2.68),concrete,list,false)
 for(let i=start+10;i<end;i+=26){
 cyl(railDark,i,Y+3.28,Z-2.63,.095,7.43)
 cyl(railGrey,i,Y+6.3,Z-1.06,.044,3.32,root,'z')
 for(let j=0;j<5;j++)cyl(rubber,i,Y+6.28-j*.08,Z,.093,.046)
 box(railDark,i,Y+6.08,Z,.048,.47,.048)
 box(black,i,Y+6.44,Z,.041,1.09,.041)
 }
 box(railDark,center,Y+5.906,Z,len,.025,.025);box(railDark,center,Y+6.982,Z,len,.023,.023)
}
function departureHall(X,name){
 box(floorMat,X,-.67,.54,122,1.325,9.3)
 box(sidewalk,X,-.046,.54,122,.088,9.3)
 for(let k of [-3.85,-3.34])box(gold,X,.004,k,122,.007,.113)
 for(let k=-6;k<=6;k++){
 let b=X+9*k
 box(railBlue,b,2.4,2.6,.24,4.8,.26);box(railGrey,b,4.72,.8,.2,.26,8.3)
 for(let s of [-1,1])box(railBlue,b,3.94,2.6+s*.94,.15,.15,2.52).rotation.x=-s*.63
 box(glow,b,4.43,-1.16,2.55,.079,.22);box(railDark,b,4.51,-1.16,2.64,.1,.26)
 if(Math.abs(k)%3===1){sign(name,b,3.48,2.37,4.44,.74,PI,'#ffffff','#173646');sign(name,b,3.48,2.39,4.44,.74)}
 if(k%2===0)prop('painted_wooden_bench',b+2,0,2.51,.87,PI)
 }
 box(railGrey,X,4.96,.7,121,.22,8.88);box(railBlue,X,4.78,-3.63,121,.41,.19)
 box(brick,X,3.9,8.4,117,8,6.65)
 for(let i=-17;i<=17;i++){
 let b=X+i*3.3;box(glass,b,1.99,5.034,3,3.9,.13)
 for(let h of [.12,2.39,3.69])box(railGrey,b,h,4.92,3,.093,.112)
 for(let s of [-1,0,1])box(railGrey,b+s*1.18,1.96,4.924,.064,3.94,.09)
 }
 for(let k of [-1,1]){
 let b=X+12*k;sign('ВЫХОД    ↑    ГОРОД',b,2.84,4.78,3,.544,PI)
 box(railBlue,b,1.254,4.86,2.44,2.51,.057)
 for(let s of [-1,1]){box(glass,b+s*.59,1.31,4.81,1.103,2.28,.066);cyl(chrome,b+s*.19,1.13,4.71,.024,.59)}
 }
}
function station(){go(90,29,1.1,1.08)}
function railWorld(gallery){
 scene.fog.density=.0073*cfg.fog
 let type=gallery?showcase.type:(activeTrip()?.service??p.service??0)
 let train=makeTrain(type,gallery?2:3);root.add(train);rail={train,type,doors:0}
 box(grass,330,-2.02,0,1360,.35,340)
 if(gallery){
 train.position.set(0,0,0);track(0,0,-77,74);box(floorMat,0,-1.11,0,178,1.5,124)
 for(let i=-8;i<=8;i++){
 let b=i*8;box(brick,b,4,-21,8,9,.6);box(glass,b,5.18,-20.66,7,4,.11)
 for(let k=-3;k<=3;k++)box(railGrey,b+k,5.2,-20.58,.067,4.1,.106)
 box(steel,b,5.21,-20.56,7,.105,.11);box(steel,b-4,4.1,-20.5,.33,9,.67)
 box(railDark,b,8.62,-21,8.02,.27,3.1);box(gold,b,2.34,-20.48,8.01,.11,.1)
 }
 for(let k of [-49,-41,33])cyl(brick,k,11,-28,1.25,25,root,'y',2.1)
 return
 }
 train.position.set(12,-1.28,-6.1);crewPatrol();stationExtras()
 departureHall(0,city?'МОСКВА':'САРЫТАУ');departureHall(660,city?'САРЫТАУ':'МОСКВА')
 track(-6.1,-1.28,-144,806);track(-12.2,-1.28,-144,806)
 let other=makeTrain(5,4);root.add(other);other.rotation.y=PI
 anim.push(()=>{let d=t*14%875;other.position.set(730-d,-1.28,-12.2);other.userData.wheels(d)})
 let r=rng(16432),trees=[]
 for(let k=-10;k<95;k++){
 let b=k*8
 for(let s of [-1,1]){let v=23+r()*35;trees.push([b,-1.82,v*s,r()*6,.67+r()*.83])
 if(r()<.33){let h=6+r()*19;box(r()>.5?brick:facade,b,h/2-1.82,s*72,14,h,14);for(let j=1;j<h-3;j+=3)box(glass,b,j,s*64.9,12,1.55,.16)}}
 }
 grove(trees)
 for(let u of [-41,-32,-19,-10,4,17,23,37]){let m=person(u,.62+r());m.rotation.y=PI+r()-.5;ao(u,.018,m.position.z,1.2,.79)}
 for(let i of [-12,12])act(i,4.34,'Вернуться в город',()=>go(1,85,-10,PI),3)
 for(let i of [-28,0,28]){
 sign('01    '+(city?'САРЫТАУ':'МОСКВА')+'    •    '+train.name,i,3.12,-2.1,6.36,.65,0,'#ffc15c','#151b20')
 for(let s of [-1,1])box(railDark,i+s*2.74,3.997,-2.1,.046,1.7,.046)
 }
 for(let X of train.userData.entrances)act(12+X,-4.12,'Посадка · '+fleet[type],ticket,3.95)
 act(28,-3.21,'Касса · выбор поезда',ticket,5.7)
 for(let b of [-28,0,28]){
 box(railBlue,b,1.045,3.57,1.51,2.09,1.16)
 sign('БИЛЕТЫ',b,1.813,2.967,1.4,.34,PI)
 box(black,b,1.22,2.949,1.079,.67,.087);box(railGrey,b,.67,2.9,.64,.08,.21)
 act(b,2.96,'Билетный автомат',ticket,3)
 coll.push([b-.8,b+.8,2.88,4,0,2.12])
 }
 coll.push([-60,60,4.57,6,0,5],[-60,-57,-6,6,0,5],[57,60,-6,6,0,5])
 for(let k=-6;k<=6;k++){coll.push([k*9-.17,k*9+.17,2.41,2.8,0,5]);if(k%2===0)coll.push([k*9+.99,k*9+3,2.17,2.86,0,1])}
 anim.push(dt=>{if(!ride){let trip=activeTrip()
 let d=trip?330*(1-Math.cos(PI*clamp((trip.time-1.7)/32,0,1))):0
 train.position.x=12+d;if(!arrest&&trainSpace(x,z)){z=-2.54;y=vy=0;grounded=true}train.userData.wheels(d)
 if(trip){train.userData.doors(clamp(1-trip.time,0,1));return}
 rail.doors=Math.min(1,rail.doors+dt);train.userData.doors(rail.doors)}})
}
const crewVest=mat(0xe5591e,.03,.62)
let arrest=null
function trainOptions(){
 if(paused||!besideTrain())return
 sound();ticket(true)
}
$('hook').onclick=trainOptions
function crewPatrol(){
 rail.crew=[]
 for(const [anchor,phase] of [[-26,.9],[3,2.18],[25,5.12],[646,1.9],[676,4.4]]){
 let worker=person(anchor,-1.38,true)
 let patrol={anchor,phase,worker,watch:0}
 rail.crew.push(patrol)
 anim.push(dt=>{
 if(arrest&&arrest.guard===worker)return
 let time=(online?(Date.now()+offset)/1000:t),angle=time*.315+phase
 let X=anchor+7*Math.sin(angle),Z=-1.838+.46*Math.sin(2*angle),dir=Math.cos(angle)
 worker.position.set(X,0,Z)
 worker.rotation.y=Math.atan2(dir,-.118-.29*Math.cos(angle*2))
 worker.userData.walk(7.6*time+phase,Math.abs(dir)*.84)
 if(patrol.watch>0)worker.rotation.y=Math.atan2(x-X,z-Z)
 })
 }
}
function spotted(a,dt){
 let alert=0
 for(let watcher of rail.crew){
 let m=watcher.worker,u=x-m.position.x,v=z-m.position.z,d=Math.hypot(u,v),f=(Math.sin(m.rotation.y)*u+Math.cos(m.rotation.y)*v)/(d||1)
 let covered=a.far&&maskedByCar(m,x,y,z);if(covered)watcher.watch=0;let seen=!covered&&d<8.75&&f>.605&&t-a.phase>.78
 watcher.watch=clamp(watcher.watch+(seen?dt*1.67:-dt*3.2),0,1)
 alert=Math.max(alert,watcher.watch)
 if(watcher.watch>=1){
 arrest={time:0,guard:m,start:m.position.clone(),eye:cam.position.clone(),fee:Math.min(p.cash,350),stop:a.time>20||x>330}
 tone(1064,.38,.17);tone(1270,.29,.16)
 $('touch').hidden=true;$('keys').hidden=true;$('prompt').textContent='Вас заметил работник станции'
 $('info').innerHTML='<b>ЗАДЕРЖАНИЕ</b>'
 return true
 }}
 $('prompt').textContent=alert?'Работник заметил вас · '+Math.round(100*alert)+'%':''
 return false
}
function office(a){
 ride=null;zone=92;torch=false;x=z=0
 build()
 room(5,6,concrete,parquet);table(0,0,1.84,1.17)
 let officer=person(.042,-1.26,a.site?'watch':true)
 prop('painted_wooden_chair_02',.05,0,-1.57,.87)
 prop('drawer_cabinet',-1.87,0,-2.43,.97)
 prop('vintage_radio_transceiver',-1.9,.974,-2.43,.42)
 prop('cassette_player',-.64,.835,-.15,.22,.29)
 sign(a.site?'ОХРАНА  /  '+a.site:'СЛУЖБА СТАНЦИИ',-.1,1.93,-2.891,1.91,.31)
 ambient.intensity=.152;scene.environmentIntensity=.023
 let lamp=new T.SpotLight(0xffdc99,12,5,.654,.51,1.58)
 lamp.position.set(.15,2.261,.092);root.add(lamp,lamp.target);lamp.target.position.set(0,.82,.12);lamp.castShadow=true
 cyl(black,.15,2.751,.092,.016,1.02);cyl(railDark,.15,2.415,.092,.091,.335,root,'y',.246);cyl(glow,.15,2.242,.092,.233,.014)
 let c=canvas(512,698);c.fillStyle='#e2dcc4';c.fillRect(0,0,512,698);c.fillStyle='#33312e';c.font='bold 35px monospace';c.fillText('АКТ  /  Т-25',36,67);c.fillRect(35,91,440,3);c.font='24px monospace';c.fillText(a.site?'Закрытый объект  '+a.site:a.tracks?'Нарушение на путях':'Проезд вне салона',34,136)
 for(let j=0;j<6;j++)c.fillRect(35,180+j*31,406-(j%3)*81,3)
 c.fillStyle='#852719';c.strokeStyle='#872711';c.lineWidth=7;c.strokeRect(32,395,445,130);c.font='bold 55px Arial';c.fillText('ШТРАФ',64,480);c.fillText(a.fee+' ₸',294,480)
 c.beginPath();c.arc(377,602,62,0,PI*2);c.stroke();c.font='bold 29px monospace';c.fillText('ГО • 25',317,612)
 let sheet=new T.CanvasTexture(c.canvas);sheet.colorSpace=T.SRGBColorSpace
 a.paper=mesh(new T.PlaneGeometry(.326,.451),new T.MeshBasicMaterial({map:sheet}),0,.842,-.25)
 a.paper.rotation.x=-PI/2;batch(root)
 $('hud').hidden=true
}
function detained(dt){
 let a=arrest,u=a.time+=dt
 if(a.site&&u<1.53){cam.rotateZ(.004);$('fade').style.opacity=clamp((u-.75)*1.6,0,1);return}
 if(a.site&&u<2)$('fade').style.opacity=clamp((1.9-u)*2.8,0,1);if(u<1.53){
 let w=a.guard,closer=new V(a.eye.x,.01,-2.72)
 w.position.lerpVectors(a.start,closer,clamp(u*.86,0,1));w.rotation.y=Math.atan2(a.eye.x-w.position.x,a.eye.z-w.position.z)
 w.userData.walk(u*11,clamp(2-u*1.4,0,1))
 let dest=w.position.clone();dest.y=1.45
 cam.position.lerpVectors(a.eye,new V(a.eye.x,2.12,-4.04),T.MathUtils.smoothstep(u,0,.89));cam.lookAt(dest)
 if(u>.38&&!a.whistle){tone(884,.351,.161);a.whistle=true}
 return
 }
 if(!a.paper)office(a)
 let approach=T.MathUtils.smoothstep(u,1.8,3.15),fall=T.MathUtils.smootherstep(u,4.1,5.16)
 a.paper.position.z=-.28+.562*approach
 cam.position.set(-.066+fall*.38,1.32-.198*approach-.849*fall,1.037-.479*approach+1.109*fall)
 cam.lookAt(.04,1.406-.57*approach+fall*2.7,-1.25+approach*1.51)
 cam.rotateZ(.113*approach-1.16*fall)
 if(u>4.72&&!a.thud){tone(49,.49,.58);a.thud=true}
 $('fade').style.opacity=clamp((u-4.9)*2.37,0,1)
 if(u>5.56){
 let fine=a.fee
 p.cash-=fine;arrest=null;$('fade').style.opacity=0
 if(a.site){let spot=world.find(o=>o.k==='site'&&o.id===a.site);go(1,spot.X,spot.Z+8.5,0);msg('Вас поймали','Охрана вывела вас на поверхность. Штраф за нарушение режима — '+fine+' ₸. Остаток — '+p.cash+' ₸.');return}if(a.stop){city=1-city;plan()}
 go(90,29,1.1,1.08)
 if(a.tracks)return msg('Вас поймали','Штраф на путях — '+fine+' ₸.');msg('Вас поймали','Работник станции заметил вас снаружи состава. Штраф за проезд вне салона — '+fine+' ₸. Остаток — '+p.cash+' ₸.')
 }
}

let trips=[],offset=0
function activeTrip(){
 let trip=trips[city]
 if(!online||!trip)return null
 const time=(Date.now()+offset-trip.start)/1000
 return time<34?{time,service:trip.service}:null
}
function boardTrain(kind){
 if(!kind)p.cash-=120
 for(let w of rail.crew)w.watch=0;play();ride={kind,far:!!kind&&rail.far,time:0,tilt:0,phase:t,speed:0,last:0};yaw=kind?-PI/2:-2.68;pitch=kind?-.12:0;tone(318,.71);tone(412,.75);torch=false
}
function ticket(hookOnly=false,far=true){
 let trip=activeTrip()
 if(trip&&trip.time>1.55)return msg('Рейс отправился','До подачи следующего состава · '+Math.ceil(34-trip.time)+' с')

 let a=rail.type
 let controls='<small>ВЫБОР СОСТАВА</small><p>'+fleet.slice(0,hookOnly?4:5).map((n,i)=>btn((i===a?'✓ ':'')+n,'s'+i)).join('')+'</p>'
 if(hookOnly&&!besideTrain())hookOnly=false;if(hookOnly)panel('Зацепиться',btn(far?'✓ Со стороны путей':'Со стороны путей','far')+btn(!far?'✓ Со стороны платформы':'Со стороны платформы','near')+'<br><br>'+controls+'<p>Вымышленное испытание. Удерживайте равновесие клавишами A и D или джойстиком. Если рабочий заметит вас, он выпишет штраф. Падение сбрасывает ваше прохождение.</p>'+['Крыша','Межвагонье','Нос'].map((n,i)=>btn(n,'b'+i)).join(''))
 else panel('Путь 01　 →　'+(city?'Сарытау':'Москва'),controls+btn('Купить билет • 120 ₸','pay',p.cash<120)+(besideTrain()?btn('Зацепиться','hook'):''))
 handlers.far=()=>ticket(true,true);handlers.near=()=>ticket(true,false);handlers.hook=()=>ticket(true)
 for(let i=0;i<5;i++)handlers['s'+i]=()=>{p.service=i;build();ticket(hookOnly,far)}

 function board(kind){
 if(kind&&!besideTrain()){play();return}
 rail.far=!!kind&&far;if(!online)boardTrain(kind)
 else socket.send(JSON.stringify({action:'train',kind,city,service:a}))
 }
 handlers.pay=()=>board(0);for(let i=0;i<3;i++)handlers['b'+i]=()=>board(i+1)
}
function journey(dt){
 let a=ride,k=a.kind,v=rail.train,u=online?(activeTrip()?.time??34):(a.time+=dt),L=32,n=clamp((u-1.7)/L,0,1),distance=330*(1-Math.cos(n*PI)),speed=330*PI/L*Math.sin(n*PI)
 v.position.x=12+distance;v.userData.doors(clamp(1-u,0,1));v.userData.wheels(distance)
 if(distance-a.last>8.8){tone(68,.17,.13*cfg.transport);a.last=distance}
 a.speed=speed
 let [px,py,pz]=k===1?[-6,4.59,.47]:k===2?[-12,2.89,1.84]:k===3?[12.51,2.68,.21]:v.userData.seat
 x=v.position.x+px;y=py-1.28;z=-6.1+(a.far?(k===2?-1.94:-1.07):pz)
 if(k){
 if(spotted(a,dt))return
 let dir=stickX+(keys.KeyD?1:0)-(keys.KeyA?1:0)
 a.tilt+=dt*((.61*a.tilt+.57*Math.sin(t*2.06)+.33*Math.sin(t*.88))*clamp(speed/15,0,1)+1.66*dir)
 if(Math.abs(a.tilt)>1){ride=null;start();msg('Падение','Экспедиция началась заново.');return}
 }
 let jitter=.00046*speed
 cam.position.set(x,y+jitter*Math.sin(t*39),z+.12*a.tilt);cam.rotation.set(pitch,yaw,a.tilt*.28+jitter*.25*Math.cos(t*24),'YXZ')
 if(k===2&&Math.abs(Math.cos(yaw))<.24)cam.position.z+=a.far?-.22:.22
 sun.position.set(x+35,58,z+21);sun.target.position.set(x,0,z)
 $('info').innerHTML='<b>'+fleet[rail.type]+'</b>　'+Math.round(speed*3.6)+' км/ч<br>До прибытия · '+Math.ceil(34-u)+' с'+(k?'<p>Равновесие · A / D</p><div class=bar><div id=needle style="margin-left:'+(50+a.tilt*49)+'%"></div></div>':'')
 if(!k)$('prompt').textContent=''
 if(u>=34){ride=null;city=1-city;plan();go(90,13,1,PI)}
}
function gallery(type=0){
 showcase={type,angle:.88,elev:.174,r:14,focus:5,doors:false};zone=91;mode='gallery';x=z=0;build()
 show('<small>ДЕПО  /  0'+(type+1)+' ИЗ 06</small><h2>'+fleet[type]+'</h2>'+btn('←','prev')+btn('→','next')+(type!==5?btn('Двери','doors'):'')+btn('В меню','close')+'<br><small>ТЯНИТЕ ДЛЯ ПОВОРОТА · КОЛЕСО ДЛЯ МАСШТАБА</small>')
 ui.className='gallery'
 handlers.prev=()=>gallery((type+5)%6);handlers.next=()=>gallery((type+1)%6);handlers.doors=()=>showcase.doors=!showcase.doors;handlers.close=menu
}
function turntable(dt){
 let a=showcase;rail.doors=clamp(rail.doors+dt*(a.doors?1:-1),0,1)
 rail.train.userData.doors(rail.doors)
 let c=Math.cos(a.elev)*a.r
 cam.position.set(a.focus+Math.sin(a.angle)*c,1.85+Math.sin(a.elev)*a.r,Math.cos(a.angle)*c);cam.lookAt(a.focus,.73,0)
}

let handlers={},keys={},audio,master,music,noise,paused=true,online=false,preview,renderPreview,stand=false,low=0
function sound(){
 if(audio){audio.resume();return}
 audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);master.gain.value=cfg.volume
 music=audio.createGain();music.connect(master);music.gain.value=cfg.music*.07
 for(let f of [55,82.41,110.38,164.81]){let a=audio.createOscillator();a.frequency.value=f;a.connect(music);a.start()}
 let buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),s=buf.getChannelData(0),v=0;for(let i=0;i<s.length;i++)s[i]=v=.97*v+.028*(Math.random()-.5)
 let src=audio.createBufferSource();src.buffer=buf;src.loop=true;noise=audio.createGain();src.connect(noise);noise.connect(master);src.start()
}
function tone(f,d,vol=.14){if(!audio)return;let a=audio.createOscillator(),g=audio.createGain();a.frequency.value=f;a.connect(g);g.connect(master);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.00001,audio.currentTime+d);a.start();a.stop(audio.currentTime+d)}
function btn(label,action,disabled=false){return '<button data-a="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
function show(html,main=false){
 if(preview){dispose(preview);preview=null;renderPreview=null}
 ui.className='';paused=true;keys={};stickX=stickZ=0;document.exitPointerLock?.();$('hud').hidden=$('touch').hidden=true;ui.innerHTML='<section class="'+(main?'main':'panel')+'">'+html+'</section>';handlers={close:()=>mode==='menu'?menu():play()}
}
function panel(title,html){show('<small>П Л А С Т　 /　 2 5</small><h2>'+title+'</h2>'+html+'<br><br>'+btn('← Назад','close'))}
function msg(a,b){panel(a,'<p>'+b+'</p>')}
function play(){if(preview)dispose(preview);preview=renderPreview=null;ui.innerHTML='';paused=false;$('hud').hidden=false;$('touch').hidden=!mobile;$('keys').hidden=mobile;if(!mobile&&!document.pointerLockElement)setTimeout(()=>{if(!paused&&!document.pointerLockElement)screen.requestPointerLock?.()?.catch(()=>{})},50)}
ui.onclick=e=>{let a=e.target.closest('[data-a]')?.dataset.a;if(a){sound();tone(335,.064);handlers[a]?.()}}
function menu(){
 arrest=null;$('fade').style.opacity=0;excursion=false;transit=ride=showcase=null;mode='menu';if(socket){socket.onclose=null;socket.close();socket=null}online=false;for(let a of Object.values(peers))if(a.mesh)dispose(a.mesh);peers={}
 torch=false;state={seed:241,open:{},taken:{},drops:{}};zone=0;build(true)
 show('<small>АРХИВ ЭКСПЕДИЦИЙ　 /　 01</small><h1>ПЛАСТ<b>25</b></h1>'+btn('Одиночная игра','solo')+btn('Онлайн','net')+btn('Продолжить','resume',!saveData)+btn('Новая игра','new')+btn('Быстрый осмотр','tour')+btn('Депо · поезда','fleet')+btn('Настройки','settings')+btn('Об игре','about')+'<br><small>САРЫТАУ　 ·　 МОСКВА</small>',true)
 Object.assign(handlers,{solo:()=>{panel('Одиночная игра',btn('Продолжить','resume',!saveData)+btn('Новая игра','new'));handlers.resume=resume;handlers.new=fresh},tour:tour,net:network,fleet:()=>gallery(),resume,new:fresh,settings,about:()=>msg('Пласт 25','Исследуйте вымышленные объекты, собирайте коллекцию и возвращайтесь домой. В сетевой игре введите одинаковый код комнаты. Автосохранение действует только в одиночной игре. Все маршруты условны.')})
}
function tour(){
 panel('Быстрый осмотр','<p>Свободное исследование со снаряжением. Основное сохранение останется без изменений.</p>'+btn('Все 25 убежищ','directory')+btn('Три входа','site')+btn('Затопленное убежище','water')+btn('Неорганика','factory')+btn('Вокзал','railway')+btn('Москва · крыша','capital')+btn('Подъезд','residential')+btn('Коллекция','collection'))
 function init(){excursion=true;start();Object.assign(p,{stage:2,map:1,lamp:1,charge:600,cells:3,gloves:1,tool:1,limit:20});state.seed=4588}
 handlers.directory=()=>siteDirectory(init,tour);handlers.site=()=>{init();while(rng(state.seed+3*5011)()>.7)state.seed++;go(1,20,-324,0);pitch=-.14}
 handlers.water=()=>{init();go(8,0,9.92,0);torch=true}
 handlers.factory=()=>{init();go(1,-59,4,.838);pitch=.301}
 handlers.railway=()=>{init();p.service=2;station()};handlers.capital=()=>{init();moscowTour()};handlers.residential=()=>{init();enterFloor(world[0],1)}
 handlers.collection=()=>{init();p.bag=names.map((a,i)=>[i,0]);selected=1;inventory()}
}
function fresh(){if(saveData){panel('Заменить сохранение?',btn('Начать заново','yes'));handlers.yes=()=>start()}else start()}
function start(){p={cash:2400,bag:[],home:[],limit:10,stage:0,marks:[]};city=0;torch=false;low=0;mode='game';if(!online)state={seed:Date.now()%10000000,open:{},taken:{},drops:{}};plan();go(0,0,2.37,PI)}
function resume(){let d=structuredClone(saveData);p=d.p;state=d.state;city=d.city;mode='game';plan();go(d.zone,d.x,d.z,d.yaw)}
function save(){if(arrest||excursion||mode!=='game'||online||ride||transit||descent)return;saveData=structuredClone({state,p,city,x,z,yaw,zone});if(db)db.transaction('s','readwrite').objectStore('s').put(saveData,1)}
function pause(){save();panel('Пауза',btn('Продолжить','close')+btn('Настройки','settings')+(excursion?btn('Все 25 убежищ','directory'):'')+btn('Главное меню','main'));handlers.directory=()=>siteDirectory(null,pause,city);handlers.settings=settings;handlers.main=menu}
function network(){panel('Онлайн','<p>Код комнаты · до 16 игроков</p><input id=code maxlength=24 value="01">'+btn('Войти','join'));handlers.join=()=>{
 let code=$('code').value;if(!/^[a-z0-9_-]{1,24}$/i.test(code))return msg('Код комнаты','Используйте латиницу и цифры.')
 show('Соединение…');let ws=socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/?room='+code)
 ws.onclose=()=>{if(socket!==ws)return;menu();msg('Соединение закрыто','Проверьте сервер и код комнаты.')}
 ws.onmessage=e=>{if(socket!==ws)return;let a=JSON.parse(e.data)
 if(a.trip){
 trips[a.city]=a.trip;offset=a.now-Date.now()
 if(a.city===city&&zone===90){
 if(rail.type!==a.trip.service){p.service=a.trip.service;build()}
 if(a.board)boardTrain(a.kind)
 else if(a.board===false)msg('Состав в пути','Дождитесь следующей подачи.')
 }
 return}
 if(a.state){trips=a.trips;offset=a.now-Date.now();self=a.id;state=a.state;pending={};online=true;start()}
 else if(a.pose)(peers[a.id]??={}).pose=a.pose
 else if(a.gone){if(peers[a.gone]?.mesh)dispose(peers[a.gone].mesh);delete peers[a.gone]}
 else if(a.denied)delete pending[a.denied]
 else apply(a)}
 }}
function event(action,key,item){let a={action,key,item,id:self};if(online)socket.send(JSON.stringify(a));else apply(a)}
function apply({action,key,item,id}){
 if(action==='open'){state.open[key]=1;tone(88,.55)}
 if(action==='take'){state.taken[key]=1;delete state.drops[key];if(id===self&&pending[key]){p.bag.push(pending[key]);delete pending[key];tone(810,.19)}}
 if(action==='drop'){state.drops[key]=item;spawnDrop(key)}
 save()
}
function take(key,item){if(pending[key])return;if(p.bag.length+Object.keys(pending).length>=p.limit)return msg('Рюкзак заполнен','Оставьте часть коллекции дома.');pending[key]=item;event('take',key)}
function spawnDrop(key){let [i,q,c,n,X,Z]=state.drops[key];if(c!==city||n!==zone)return;let a=model(i,X,zone===90?trackHeight(Z):eyeOffset(),Z);anim.push(()=>a.visible=!state.taken[key]);act(X,Z,()=>state.taken[key]?'':'Взять · '+names[i],()=>take(key,[i,q]),2,.1)}
function market(){
 let goods=[['Карта города',100,'map'],['Разводной ключ',220,'tool'],['Болторез',370,'cutter'],['Фонарь',300,'lamp'],['Батарейки',30,'cells'],['Перчатки',75,'gloves'],['Рюкзак · 20 мест',520,'large']]
 panel('Строймаркет　<b>'+p.cash+' ₸</b>',goods.map(([a,v,k])=>btn(a+'　'+(p[k]&&k!=='cells'?'✓':v+' ₸'),k,(p[k]&&k!=='cells')||v>p.cash)).join(''))
 for(let [a,v,k] of goods)handlers[k]=()=>{p.cash-=v;p[k]=(p[k]||0)+1;if(k==='large')p.limit=20;if(k==='cutter')p.tool=1;if(k==='lamp')p.charge=600;save();market()}
}
function inventory(home=false){
 let list=p.bag,items=list.concat(home?p.home:[]);selected=clamp(selected,0,Math.max(items.length-1,0))
 let slot=([i],j)=>'<button draggable=true data-i='+j+' class="slot '+(selected===j?'active':'')+'" data-a="s'+j+'">'+icons[i]+' '+names[i]+'</button>'
 let sel=items[selected],inBag=selected<list.length
 panel('Рюкзак　'+list.length+' / '+p.limit,'<small>'+p.cash+' ₸　'+(p.tool?'КЛЮЧ ':'')+(p.gloves?'ПЕРЧАТКИ ':'')+(p.lamp?'СВЕТ '+Math.ceil(p.charge/6)+'% · '+(p.cells||0)+' бат.':'')+'</small><p>'+list.map(slot).join('')+'</p>'+(home?'<h3>Дом</h3>'+p.home.map((a,j)=>slot(a,j+list.length)).join(''):'')+(sel?'<p>'+names[sel[0]]+' · '+condition[sel[1]]+' · '+([3,4,7,13].includes(sel[0])?'Редкий':'Обычный')+'</p>'+btn('Осмотр','view')+(home?btn(inBag?'Оставить дома':'В рюкзак','move',!inBag&&list.length>=p.limit):btn('Выложить','drop')):''))
 items.forEach((a,j)=>handlers['s'+j]=()=>{selected=j;inventory(home)})
 for(let b of ui.querySelectorAll('[data-i]')){b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.i);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{let i=+e.dataTransfer.getData('text/plain'),j=+b.dataset.i;if(list[i]&&list[j]){[list[i],list[j]]=[list[j],list[i]];inventory(home)}}}
 handlers.move=()=>{(inBag?p.home:list).push(...(inBag?list:p.home).splice(inBag?selected:selected-list.length,1));save();inventory(home)}
 handlers.drop=()=>{list.splice(selected,1);event('drop',Date.now()+'-'+Math.floor(Math.random()*1e6),[...sel,city,zone,x,z]);play()}
 handlers.view=()=>inspect(sel[0],home)
}
function inspect(i,home){
 panel(names[i],'<canvas id=view></canvas>'+(i===6?'Акт № 14. Коллекция передана на склад. Опись хранится в ФВУ.':i===7?'<svg viewBox="0 0 300 90"><g stroke="white" fill="none"><ellipse cx="150" cy="42" rx="39" ry="40"/><circle cx="132" cy="35" r="13"/><circle cx="168" cy="35" r="13"/><rect x="139" y="62" width="22" height="21"/></g></svg>':'Потяните для вращения'))
 handlers.close=()=>inventory(home)
 let s=preview=new T.Scene(),a=model(i,0,-.13,0,s),c=new T.PerspectiveCamera(39,1,.01,5);c.position.set(0,.128,.743);c.lookAt(0,0,0);s.environment=sky;s.environmentIntensity=.69;s.background=new T.Color(0x1d2b2c);s.add(new T.HemisphereLight(0xffffff,0x877664,2.76));let l=new T.DirectionalLight(0xffddbe,3);l.position.set(2,3,1);s.add(l)
 let v=$('view');v.width=Math.max(300,v.clientWidth*1.5);v.height=v.clientHeight*1.5;c.aspect=v.width/v.height;c.updateProjectionMatrix();v.onpointerdown=e=>v.setPointerCapture(e.pointerId);v.onpointermove=e=>{if(e.buttons){a.rotation.y+=e.movementX*.02;a.rotation.x+=e.movementY*.016}}
 renderPreview=()=>{renderer.render(s,c);v.getContext('2d').drawImage(screen,0,0,v.width,v.height)}
}
function settings(cat=0){
 let tabs=['Графика','Управление','Звук'],opts=[[[['Очень низкая','Низкая','Средняя','Высокая • 2K','Ультра • 2K'][cfg.quality],'quality',0,4,1],['Разрешение','scale',.4,1.4],['Дальность','range',70,270,10],['Туман','fog',0,2],['Экспозиция','exposure',.5,2],['Тени','shadow'],['FPS','fps',20,120,10]],[['Чувствительность','sens',.2,3],['Инверсия','invert'],['Джойстик','joy',70,180,5],['Прозрачность','opacity',.2,1],['Действие','use'],['Свет','light'],['Рюкзак','bag'],['Карта','map']],[['Общая','volume',0,1],['Музыка','music',0,1],['Шаги','steps',0,1],['Фон','ambient',0,1],['Транспорт','transport',0,1]]][cat]
 panel('Настройки',tabs.map((a,i)=>btn(a,'tab'+i)).join('')+opts.map(([a,k,min,max,st])=>'<label>'+a+(typeof cfg[k]==='string'?btn(cfg[k],k):'<input id="'+k+'" '+(min===undefined?'type=checkbox '+(cfg[k]?'checked':''):'type=range min='+min+' max='+max+' step='+(st||.05)+' value='+cfg[k])+'>')+'</label>').join(''))
 tabs.forEach((_,i)=>handlers['tab'+i]=()=>settings(i))
 function update(){localStorage.plast=JSON.stringify(cfg);resize();if(audio){master.gain.value=cfg.volume;music.gain.value=cfg.music*.07}}
 for(let [,k,min] of opts)if($(k))$(k).onchange=e=>{cfg[k]=min===undefined?e.target.checked:+e.target.value;if(k==='quality'){let q=cfg[k];cfg.scale=.5+.17*q;cfg.range=80+40*q;cfg.shadow=q>=3;rescalePhotos();settings(cat)}update()}
 else handlers[k]=()=>{ui.querySelector('[data-a='+k+']').textContent='…';window.addEventListener('keydown',e=>{if(e.code!=='Escape'){cfg[k]=e.code;update();settings(cat)}},{once:true})}
 handlers.close=()=>{if(mode==='menu')menu();else{build();play()}}
}
function map(){
 if(!p.map)return msg('Карты нет','Карта продаётся в строймаркете напротив дома.')
 panel(city?'Москва':'Сарытау','<canvas id=map width=800 height=560></canvas>'+btn('＋','plus')+btn('−','minus')+btn('Удалить метки','clear')+'<small> Нажмите для метки</small>')
 let a=isResidential()?residence():world.find(a=>zone===90?a.k==='rail':a.id===(zone-3)%100&&['plant','site'].includes(a.k)),X=([1,93].includes(zone)||onRoof())?x:a?.X||0,Z=([1,93].includes(zone)||onRoof())?z:a?.Z??(zone===2?20:-20),u=X,v=Z,k=1.6,c=$('map'),g=c.getContext('2d')
 function draw(){
 g.fillStyle='#202f30';g.fillRect(0,0,800,560);g.save();g.translate(400-u*k,280-v*k);g.scale(k,k)
 g.fillStyle='#485350';for(let j=-6;j<=6;j++){g.fillRect(j*88-31,-600,12,1200);g.fillRect(-600,j*88-6,1200,12)}
 for(let a of world){g.fillStyle=a.k==='park'?'#476343':a.label?'#cf8d46':'#76817b';g.fillRect(a.X-a.w/2,a.Z-a.d/2,a.w,a.d)}
 g.fillStyle='#65c5d1';g.fillRect(-26,-325,2,518);g.font='bold '+17/k+'px Arial';for(let u of routeZ)g.fillText('Ⓐ',-24,u);g.fillStyle='#a59170';g.fillRect(64,-33,150,.8);g.font=16/k+'px Arial';g.textAlign='center';g.fillStyle='#ffdeb0'
 for(let a of world)g.fillText(k<1?a.label.split(' ·')[0]:a.label,a.X,a.Z-10-5/k)
 for(let [b,h,l] of p.marks)if(b===city)g.fillText('🚩',h,l)
 for(let {pose:[b,n,h,l]} of Object.values(peers))if(b===city&&n===1)g.fillText('🔵',h,l)
 g.translate(X,Z);g.rotate(-yaw);g.scale(1/k,1/k);g.fillStyle='white';g.beginPath();g.moveTo(0,-14);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.fill();g.restore()
 }
 let moved;c.onpointerdown=e=>{moved=0;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(e.buttons){u-=e.movementX*800/c.clientWidth/k;v-=e.movementY*560/c.clientHeight/k;moved+=Math.abs(e.movementX)+Math.abs(e.movementY);draw()}}
 c.onpointerup=e=>{if(moved<5)p.marks.push([city,u+(e.offsetX*800/c.clientWidth-400)/k,v+(e.offsetY*560/c.clientHeight-280)/k]);draw()}
 handlers.plus=()=>{k=Math.min(10,k*1.5);draw()};handlers.minus=()=>{k=Math.max(.5,k/1.5);draw()};handlers.clear=()=>{p.marks=[];draw()};c.onwheel=e=>e.deltaY>0?handlers.minus():handlers.plus();draw()
}
function action(k){if(ride||transit||descent||arrest)return;if(k==='hook')trainOptions();
 if(k==='use'&&target){let a=target;target=null;a.fn()}
 if(k==='bag')inventory()
 if(k==='map')map()
 if(k==='light'&&p.lamp)torch=!torch
 if(k==='pause')pause()
 if(k==='jump'&&grounded){vy=zone===90&&z<edgeZ?6.5:4.48;grounded=false}
 if(k==='sit'||k==='lie'){let n=k==='sit'?1:2;low=low===n?0:n}
}
onkeydown=e=>{if(ride&&!arrest&&['KeyA','KeyD'].includes(e.code)){keys[e.code]=true;return}if(e.repeat||descent||ride||transit||arrest)return;if(e.code==='Escape'){if(showcase){menu();return}if(!paused)pause();else if(mode==='game')handlers.close?.();return}
 if(paused)return;if(e.code==='KeyG'){trainOptions();return}keys[e.code]=true
 let k=['use','bag','map','light'].find(k=>cfg[k]===e.code)||({Space:'jump',KeyC:'sit',KeyZ:'lie',KeyP:'pause'})[e.code];action(k)}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={};if(!paused&&!online&&!descent&&!ride&&!transit&&!arrest)pause()}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&!paused&&!mobile)keys={}}
function look(e){yaw-=e.movementX*.0028*cfg.sens;pitch=clamp(pitch-e.movementY*.0028*cfg.sens*(cfg.invert?-1:1),-1.48,1.48)}
screen.onpointerdown=e=>{if(showcase){screen.setPointerCapture(e.pointerId);return}if(paused)return;if(!mobile)screen.requestPointerLock?.()?.catch(()=>{});else screen.setPointerCapture(e.pointerId)}
screen.onwheel=e=>{if(showcase){showcase.r=clamp(showcase.r+e.deltaY*.011,5,52);showcase.focus=clamp(12-showcase.r*.5,-13,8)}};document.onpointermove=e=>{if(showcase&&e.target===screen&&e.buttons){showcase.angle-=e.movementX*.008;showcase.elev=clamp(showcase.elev+e.movementY*.006,-.07,1.31)}if(!paused&&(document.pointerLockElement||e.target===screen&&e.buttons))look(e)}
let stick=$('stick');stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!e.buttons)return;stickX=clamp(e.offsetX/cfg.joy*2-1,-1,1);stickZ=clamp(e.offsetY/cfg.joy*2-1,-1,1);stick.style.background='radial-gradient(circle at '+e.offsetX+'px '+e.offsetY+'px,#eee8 14%,#1117 17%)'}
stick.onlostpointercapture=()=>{stickX=stickZ=0;stick.style.background=''}
for(let [k,s] of Object.entries({map:'М',bag:'▤',pause:'Ⅱ',sit:'↓',lie:'━',jump:'↑',run:'»',light:'☼',use:'Е'})){
 let b=document.createElement('button');b.textContent=s;$('pad').append(b);b.onpointerdown=e=>{if(k==='run')keys.ShiftLeft=!keys.ShiftLeft;else action(k)}}
function blocked(X,Z){return zone===90&&stationBlocked(X,Z)||Math.abs(X)>545||Math.abs(Z)>545||coll.some(([a,b,c,d,l,h])=>X>a-.27&&X<b+.27&&Z>c-.27&&Z<d+.27&&y<h&&y+height>l)}
function move(dt){
 height+=([1.62,1.02,.39][low]-height)*dt*10
 let a=stickX+(keys.KeyD?1:0)-(keys.KeyA?1:0),b=stickZ+(keys.KeyS?1:0)-(keys.KeyW?1:0),v=(low?1.35:keys.ShiftLeft?7:3.65)*dt/Math.max(1,Math.hypot(a,b))
 if(zone===90)trackGravity(dt);else plantFloor(dt)
 let dx=(a*Math.cos(yaw)+b*Math.sin(yaw))*v,dz=(b*Math.cos(yaw)-a*Math.sin(yaw))*v
 if(!blocked(x+dx,z))x+=dx;if(!blocked(x,z+dz))z+=dz
 if(zone===1&&chunk!==Math.round(x/64)+','+Math.round(z/64))build()
 if(a||b){let prev=walk;walk+=v*4;if(Math.floor(prev/PI)!==Math.floor(walk/PI)&&!y)tone(zone===1?90:64,.15,cfg.steps*.13)}
 if(torch&&!p.lamp)torch=false;if(torch){p.charge-=dt;if(p.charge<=0){if(p.cells){p.cells--;p.charge=600}else{p.charge=0;torch=false}}}
 cam.position.set(x,eyeOffset()+y+height+.027*Math.sin(walk),z);cam.rotation.set(pitch,yaw,0,'YXZ')
 flash.position.copy(cam.position);flash.target.position.copy(cam.position).add(cam.getWorldDirection(new V()));flash.intensity=torch?26:0
 let score=-2;target=null
 for(let o of acts){if(zone===90&&z<edgeZ&&o.Z>=-4.13)continue;let dx=o.X-x,dz=o.Z-z,d=Math.hypot(dx,dz),f=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/(d||1),s=f-d*.19
 if(d<o.r&&(f>.16||d<.83)&&s>score){let label=typeof o.name==='function'?o.name():o.name;if(label){score=s;target=o;target.label=label}}}
 $('prompt').textContent=target?'[ '+cfg.use.replace('Key','')+' ]  '+target.label:''
 let task=['Выйдите из дома','Посетите строительный магазин','Купите карту, ключ и фонарь'][p.stage]
 if(p.map&&p.tool&&p.lamp)task=zone>=3?'Осмотрите ящики · выход в конце коридора':p.bag.length?'Вернитесь домой к стеллажу':'Найдите убежище на карте'
 if(zone===1&&p.map&&p.tool&&p.lamp&&!p.bag.length)task='М · карта   /   Ⓐ автобус 25   /   Вокзал к востоку';if(excursion&&zone===1)task='Свободный осмотр · подойдите к входу';if(zone===90)task=platformStatus(dt);if(!isResidential()&&[26,27].includes((zone-3)%100))task='Исследуйте этаж · ищите указатели лифта';if(zone===93||zone===1&&x< -48&&x> -115&&z<17&&z> -43)task=plantHint();if(isResidential())task=onRoof()?'Дверь на крыше ведёт в подъезд':'Лифт ведёт на крышу · выход на 1-м этаже';$('info').innerHTML='<b>'+(isResidential()?((city?'МОСКВА':'САРЫТАУ')+' · '+(onRoof()?'КРЫША':(zone%20)+' ЭТАЖ')):zone===0?'КВАРТИРА':zone===2?'СТРОЙМАРКЕТ':zone===90?'ВОКЗАЛ':zone===93?'НЕОРГАНИКА • КРЫША':(zone-3)%100>=26?'НЕОРГАНИКА • ЭТАЖ '+(1+Math.floor((zone-3)/100)):zone>=3?'№ '+(zone-3)+' · '+profiles[zone-4][0]+' / '+types[(zone-4)%6]:city?'МОСКВА':'САРЫТАУ')+'</b>　'+p.cash+' ₸　'+(online?'● '+(Object.keys(peers).length+1):'')+(torch?' ☼ '+Math.ceil(p.charge/6)+'%':'')+'<br>'+task
}
let netTime=0
function loop(ms){
 requestAnimationFrame(loop);if(ms-last<1000/cfg.fps-1)return
 let dt=Math.min(.05,(ms-last)/1000);t+=dt;last=ms
 if(noise)noise.gain.value=cfg.ambient*(zone>=3?1.5:.63)+(ride?ride.speed*(ride.kind?.16:.063)*cfg.transport:transit?1.87*cfg.transport:0)
 if(mode==='menu'){cam.position.set(-1.9+Math.sin(t*.21)*.23,1.54+.06*Math.sin(t*.4),-2.58);cam.lookAt(-1,1.34,-6.65)}
 else if(showcase)turntable(dt);else if(!paused){if(arrest)detained(dt);else if(descent)descent(dt);else if(ride)journey(dt);else if(transit)busTravel(dt);else move(dt)}
 $('hook').hidden=paused||!besideTrain();$('pad').hidden=!!ride||!!transit; if(!ride&&$('needle'))$('needle').style.marginLeft=(50+Math.sin(t*2.2)*50)+'%'
 for(let fn of anim)fn(dt)
 if(online&&socket.readyState===1){
 if(t-netTime>.065){socket.send(JSON.stringify({pose:[city,zone,x,z,yaw,ride?y:height+y,ride?ride.kind+1+(ride.far?3:0):0]}));netTime=t}
 for(let a of Object.values(peers)){let [c,n,X,Z,A,H,K]=a.pose
 if(!a.mesh){a.mesh=person(X,Z);scene.add(a.mesh)}
 let m=a.mesh;m.visible=c===city&&zone===n
 if(!m.visible)continue
 let dist=Math.hypot(X-m.position.x,Z-m.position.z)
 let far=K>=5;if(far)K-=3;let base=n===90&&!K?trackHeight(Z):0;H-=base;let prone=K===2||(!K&&H<.5)
 m.scale.set(1,K?1:prone?1:Math.min(1,H/1.62),1)
 m.userData.walk(t*9,K?0:Math.min(1,dist*4))
 if(K&&rail){
 let F=rail.train.position.x
 let [dx,dy,dz]=K===2?[-7.59,3.098,.47]:K===3?[-12,.08,1.93]:K===4?[12.39,-.184,.22]:[rail.train.userData.seat[0],.17,1.16]
 m.position.set(F+dx,dy,-6.1+(far?(K===3?-1.94:-1.07):dz));m.rotation.set(0,PI/2,0,'YXZ')
 if(prone)m.rotation.x=PI/2
 if(K===1)m.scale.y=.77
 if(K===3)m.rotation.y=far?PI:0
 }else{
 m.position.lerp(new V(X,(prone?.24:Math.max(0,H-1.62))+eyeOffset()+base,Z),dist>6?1:Math.min(1,dt*13));m.rotation.set(prone?PI/2:0,A+PI,0,'YXZ')
 }
 }
 }

 renderer.toneMappingExposure+=(cfg.exposure*(zone>=3&&zone!==90&&zone!==91&&zone!==93&&!isResidential()?1.58:1)-renderer.toneMappingExposure)*dt
 if(renderPreview)renderPreview()
 renderer.render(scene,cam)
}
ui.innerHTML='<section><small>П Л А С Т　/　25</small><h2>Загрузка материалов　<b id=percent></b></h2></section>'
Promise.all(assets).then(()=>{
let req=indexedDB.open('plast25',1);req.onupgradeneeded=()=>req.result.createObjectStore('s');req.onsuccess=()=>{db=req.result;let q=db.transaction('s').objectStore('s').get(1);q.onsuccess=()=>{saveData=q.result;if(mode==='menu'&&ui.querySelector('.main'))ui.querySelector('[data-a=resume]').disabled=!saveData}}
setInterval(save,5000);onpagehide=save;menu();requestAnimationFrame(loop)

})
