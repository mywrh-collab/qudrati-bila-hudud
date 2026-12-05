export function build(T, mount, rooms, update, fail) {
 const scene = new T.Scene();
 scene.background = new T.Color('#d1b697');
 scene.fog = new T.Fog('#a78f7a',26,66);
 const camera = new T.PerspectiveCamera(62,1,.06,80);
 camera.rotation.order = 'YXZ';
 const renderer = new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
 renderer.toneMapping = T.ACESFilmicToneMapping;
 renderer.toneMappingExposure = 1.28;
 renderer.outputColorSpace = T.SRGBColorSpace;
 renderer.domElement.setAttribute('aria-hidden','true');
 mount.append(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();fail();});
 const ambient = new T.HemisphereLight('#ffe9cb','#6f6d85',2.35);
 scene.add(ambient);
 const sun = new T.DirectionalLight('#fff2df',1.7);
 sun.position.set(-4,9,5);scene.add(sun);
 const stone = new T.MeshStandardMaterial({color:'#c8aa88',roughness:.8});
 const floor = new T.MeshStandardMaterial({color:'#e4d3bb',roughness:.5});
 const grout = new T.MeshStandardMaterial({color:'#b29c85'});
 const navy = new T.MeshStandardMaterial({color:'#17243a',roughness:.55});
 const trim = new T.MeshStandardMaterial({color:'#a37c57',metalness:.32,roughness:.45});
 const glow = c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.58,roughness:.45});
 const turquoise=glow('#00a6a6'), amber=glow('#f2b661');
 const cube=new T.BoxGeometry(1,1,1);
 function box(w,h,d,x,y,z,mat) {
  const mesh=new T.Mesh(cube,mat);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);scene.add(mesh);return mesh;
 }
 function torus(radius,tube,x,y,z,mat,arc=Math.PI*2) {
  const mesh=new T.Mesh(new T.TorusGeometry(radius,tube,8,40,arc),mat);
  mesh.position.set(x,y,z);scene.add(mesh);return mesh;
 }
 function arch(x,z,r,spring,angle,outer,inner,curve=1) {
  const a=torus(r,.23,x,spring,z,outer,Math.PI);a.rotation.y=angle;
  const b=torus(r-.09,.045,x,spring,z,inner,Math.PI);b.rotation.y=angle;
  a.scale.y=curve;b.scale.y=curve;
  for(const side of [-1,1]){
   const xo=side*r*Math.cos(angle), zo=-side*r*Math.sin(angle);
   box(.43,spring,.43,x+xo,spring/2,z+zo,outer);
   const s=(r-.10)/r;
   box(.072,spring,.072,x+xo*s,spring/2,z+zo*s,inner);
  }
 }
 const targets = rooms.map((room,i)=>({room,i,x:i%2===0?5:-5,z:-2-Math.floor(i/2)*10,s:i%2===0?1:-1}));
 box(28,.2,39,0,-.11,-11,floor);
 for(let x=-13;x<=13;x+=2)box(.022,.005,39,x,-.008,-11,grout);
 for(let z=-30;z<8;z+=2)box(28,.005,.022,0,-.007,z,grout);
 box(10,5.3,.4,0,2.65,-28,stone);
 box(10,5.3,.4,0,2.65,8,stone);
 box(10,.24,36,0,5.3,-10,navy);
 for(const s of [-1,1]){
  for(const [z,len] of [[4,8],[-7,6],[-17,6],[-26,4]])box(.42,5.3,len,5*s,2.65,z,stone);
  box(.42,1.5,30,5*s,4.55,-12,stone);
  box(.065,.025,34,1.22*s,.01,-10,turquoise);
  for(let z=5;z>-26;z-=.65)box(.20,.016,.27,0,.005,z,amber);
 }
 for(const z of [5,-7,-17,-26]){
  arch(0,z,4.65,2.55,0,navy,amber,.53);
  const ring=torus(1.25,.035,0,4.64,z-1.8,amber);ring.rotation.x=Math.PI/2;
 }
 for(const z of [1,-9,-19]){
  const lamp=new T.PointLight('#ffd29a',29,14);lamp.position.set(0,4.38,z);scene.add(lamp);
 }
 function motif(x,y,z,angle,mat){
  const m=new T.Mesh(new T.CircleGeometry(.14,3),mat);m.position.set(x,y,z);m.rotation.y=angle;scene.add(m);
 }
 for(const s of [-1,1]){
  for(const z of [4,-7,-17,-26]){
   for(let n=0;n<13;n++)for(let row=0;row<2;row++)motif(4.774*s,3.25+row*.29,z+(n-6)*.32+(row*.14),-s*Math.PI/2,(n+row)%3?trim:amber);
  }
 }
 function bench(x,z,color){
  box(.65,.18,2.05,x,.38,z,color);
  box(.18,.4,2.05,x+Math.sign(x)*.28,.64,z,color);
  for(const dz of [-.75,.75])box(.51,.25,.14,x,.16,z+dz,trim);
 }
 function pot(x,z){
  const base=new T.Mesh(new T.CylinderGeometry(.33,.23,.48,12),stone);
  base.position.set(x,.24,z);scene.add(base);
  const leaf=new T.MeshStandardMaterial({color:'#54704d',roughness:.8});
  for(let i=0;i<7;i++){
   const blade=new T.Mesh(new T.SphereGeometry(1,10,6),leaf);
   const a=i*Math.PI*2/7;blade.position.set(x+Math.sin(a)*.23,.75+(i%2)*.16,z+Math.cos(a)*.23);
   blade.scale.set(.105,.39,.08);blade.rotation.set(Math.cos(a)*.8,0,-Math.sin(a)*.8);scene.add(blade);
  }
 }
 const cloth=['#253549','#574158','#3b5350'].map(color=>new T.MeshStandardMaterial({color}));
 const skin=new T.MeshStandardMaterial({color:'#bc8866'});
 function visitor(x,z,i){
  const person=new T.Group();scene.add(person);
  function piece(g,m,y,dx=0,dz=0){
   const mesh=new T.Mesh(g,m);mesh.position.set(dx,y,dz);person.add(mesh);return mesh;
  }
  const fabric=cloth[i%3];
  piece(new T.CylinderGeometry(.23,.33,1.26,18),fabric,.68);
  piece(new T.SphereGeometry(.155,16,12),fabric,1.47).scale.set(1,1.14,.98);
  piece(new T.SphereGeometry(.114,16,12),skin,1.47,0,.092).scale.set(.85,1,.52);
  for(const s of [-1,1]){
   const arm=piece(new T.CapsuleGeometry(.068,.29,4,8),fabric,1.03,s*.225,.04);arm.rotation.x=-.32;
   piece(new T.SphereGeometry(.058,10,8),skin,.86,s*.22,.12);
   piece(new T.BoxGeometry(.11,.085,.22),navy,.05,s*.12,.06);
  }
  person.position.set(x,0,z);person.rotation.y=i*1.85;return {person,x,z,i};
 }
 const people=[visitor(-3.6,1,0),visitor(3.6,-10,1),visitor(-3.5,-20,2)];
 const labels=[], point=new T.Vector3();
 function label(text,x,y,z,onClick,embossed=false){
  const element=document.createElement('button');
  element.type='button';element.textContent=text;element.className='worldlabel'+(embossed?' placard':'');
  if(onClick)element.addEventListener('click',onClick);else {element.tabIndex=-1;element.setAttribute('aria-hidden','true');element.style.pointerEvents='none';}
  mount.append(element);labels.push({element,x,y,z,embossed});
  return element;
 }
 for(const target of targets){
  const {x,z,s,room,i}=target;
  const roomTone=glow(room.tone);
  arch(x,z,2,1.76,Math.PI/2,navy,roomTone);
  box(8,.24,8.7,9*s,4.72,z,navy);
  box(.34,4.65,8.7,13*s,2.32,z,stone);
  for(const end of [-1,1]){
   box(8,4.65,.25,9*s,2.32,z+4.3*end,stone);
   box(7,.052,.045,9*s,3.7,z+4.14*end,roomTone);
  }
  box(7.8,.022,.14,9*s,.012,z,roomTone);
  const light=new T.PointLight(room.tone,15,10);light.position.set(9*s,3.8,z);scene.add(light);
  const ceiling=torus(1.1,.04,9*s,4.41,z,roomTone);ceiling.rotation.x=Math.PI/2;
  const sign=label(room.icon+'  '+room.title,x-s*.65,3.38,z,()=>update('room',i),true);
  sign.style.setProperty('--sign',room.tone);
  bench(11.7*s,z,navy);pot(11.6*s,z+3.4);
  people.push(visitor(10.8*s,z-1.6,i));
  room.items.forEach(([title],j)=>{
   const side=j<3?-1:1, px=(6.3+(j<3?j:j-3)*2.15)*s,pz=z+side*3.5;
   box(1.4,.83,.55,px,.42,pz,navy);
   box(1.42,.07,.58,px,.86,pz,trim);
   box(1.43,.91,.12,px,1.59,pz,navy);
   box(1.29,.74,.13,px,1.59,pz-side*.02,roomTone);
   for(let bar=0;bar<3;bar++)box(.70-bar*.14,.035,.015,px,1.73-bar*.14,pz-side*.092,navy);
   label(title,px,1.62,pz-side*.19,()=>update('station',i,j));
  });
 }
 for(const s of [-1,1])for(const z of [4,-7,-17,-25]){bench(4.27*s,z,navy);pot(4.24*s,z+1.45);}
 box(6.3,2.5,.25,0,2.55,-27.69,navy);
 label('قدرات بلا حدود',0,2.85,-27.48,null,true);
 label('طالبات الصف الثاني الثانوي · الفصل ٦',0,2.38,-27.48,null,true);
 label('بإشراف الأستاذة وديان الذبياني',0,1.98,-27.48,null,true);

 const held=new Set();
 let active=false,still=false,frame=0,yaw=0,pitch=0,drag=null,last=0;
 const compass=new T.Vector3(), projection=new T.Vector3();
 function reset(){camera.position.set(0,1.67,5.85);yaw=0;pitch=0;held.clear();}
 reset();
 function allowed(x,z){
  if(z>7.35||z< -27.35)return false;
  if(Math.abs(x)<4.65)return true;
  const target=targets.find(t=>Math.sign(x)===t.s && Math.abs(z-t.z)<4.03);
  if(!target)return false;
  if(Math.abs(x)<5.35)return Math.abs(z-target.z)<1.68;
  return Math.abs(x)<12.45 && !(Math.abs(x)>11.1&&Math.abs(z-target.z)<1.2) && !(Math.abs(x)>5.7&&Math.abs(z-target.z)>3.03);
 }
 function render(time){
  frame=0;if(!active)return;
  const dt=Math.min(.045,(time-last)/1000); last=time;
  const forward=Number(held.has('up'))-Number(held.has('down'));
  const side=Number(held.has('right'))-Number(held.has('left'));
  const pace=2.95*dt/(Math.hypot(forward,side)||1);
  const dx=(side*Math.cos(yaw)-forward*Math.sin(yaw))*pace;
  const dz=(-side*Math.sin(yaw)-forward*Math.cos(yaw))*pace;
  if(allowed(camera.position.x+dx,camera.position.z))camera.position.x+=dx;
  if(allowed(camera.position.x,camera.position.z+dz))camera.position.z+=dz;
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
  if(!still)for(const {person,x,z,i} of people){person.position.set(x,Math.sin(time*.004+i)*.025,z+Math.sin(time*.0011+i)*.48);}
  const x=camera.position.x,z=camera.position.z;
  const inside=targets.find(t=>t.s*x>5.25&&Math.abs(z-t.z)<4.05);
  const nearby=targets.find(t=>Math.hypot(x-t.x,z-t.z)<3.05);
  update('position',inside?.i ?? -1,nearby?.i ?? -1);
  camera.getWorldDirection(compass);
  for(const item of labels){
   point.set(item.x,item.y,item.z);projection.copy(point).project(camera);
   const inFront=point.sub(camera.position).dot(compass)>0;
   const distance=point.length();
   const roomAtLabel=targets.find(t=>t.s*item.x>5.25&&Math.abs(item.z-t.z)<4.05);
   const visible=inFront&&Math.abs(projection.x)<.88&&Math.abs(projection.y)<.87&&distance<(item.embossed?17:8)&&(!roomAtLabel||inside===roomAtLabel);
   item.element.hidden=!visible;
   if(visible){item.element.style.left=(projection.x+1)*50+'%';item.element.style.top=(1-projection.y)*50+'%';}
  }
  renderer.render(scene,camera);frame=requestAnimationFrame(render);
 }
 const observer=new ResizeObserver(()=>{
  if(!mount.clientWidth||!mount.clientHeight)return;
  camera.aspect=mount.clientWidth/mount.clientHeight;camera.updateProjectionMatrix();
  renderer.setSize(mount.clientWidth,mount.clientHeight,false);
 });
 observer.observe(mount);
 mount.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||e.button!==0)return;
  mount.focus({preventScroll:true});mount.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];
 });
 mount.addEventListener('pointermove',e=>{
  if(!drag)return;
  yaw-=(e.clientX-drag[0])*.005;
  pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1,1);
  drag=[e.clientX,e.clientY];
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])mount.addEventListener(event,()=>{drag=null;});
 return {
  active(value){active=value;held.clear();if(value&&!frame){last=performance.now();frame=requestAnimationFrame(render);}if(!value&&frame){cancelAnimationFrame(frame);frame=0;}},
  step(direction,value){if(value)held.add(direction);else held.delete(direction);},
  clear(){held.clear();},reset,
  reduce(value){still=value;if(value)for(const {person,x,z} of people)person.position.set(x,0,z);},
  go(i){const t=targets[i];camera.position.set(t.s*6.8,1.67,t.z);yaw=-t.s*Math.PI/2;pitch=0;held.clear();}
 };
}
