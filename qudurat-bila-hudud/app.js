const byId = id => document.getElementById(id);
const make = (tag, text, className) => {
 const node = document.createElement(tag);
 if(text)node.textContent=text;
 if(className)node.className=className;
 return node;
};
function button(text, callback, className) {
 const control=make('button',text,className);
 control.type='button';control.addEventListener('click',callback);return control;
}
const dialog=byId('dialog'), body=byId('dialogBody');
const world=byId('world'), status=byId('status');
let scene, loading, failed=false, mode='cover', inside=-1, nearby=-1, previousFocus;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(reduced.matches)document.documentElement.classList.add('still');

function stopSpeech(){if('speechSynthesis' in window)window.speechSynthesis.cancel();}
function panel(title, ...nodes) {
 stopSpeech();scene?.clear();
 byId('dialogTitle').textContent=title;
 body.replaceChildren(...nodes);
 if(!dialog.open){previousFocus=document.activeElement;dialog.showModal();}
 byId('close').focus();
}
byId('close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{
 stopSpeech();
 if(previousFocus?.isConnected && !previousFocus.closest('[hidden]'))previousFocus.focus();
});
function icon(room){
 const glyph=make('span',room.icon,'glyph');glyph.style.setProperty('--tone',room.tone);
 glyph.setAttribute('aria-hidden','true');return glyph;
}
function stations(index) {
 const grid=make('div',null,'stationgrid');
 rooms[index].items.forEach(([title],j)=>{
  const control=button(title,()=>showStation(index,j));
  control.prepend(make('small','المحطة '+(j+1).toLocaleString('ar')));
  grid.append(control);
 });return grid;
}
function showRoom(index) {
 const room=rooms[index], nodes=[];
 if(index===2||index===3){
  const img=make('img',null,'dialogphoto');
  img.src='room.png';img.alt='زائرات وزوار يستكشفون نموذجًا لمسيًا وشاشات للتواصل وأجهزة للاستماع';
  nodes.push(img);
 }
 nodes.push(stations(index));
 const controls=make('div',null,'controls');
 controls.append(button('خريطة المعرض',showMap));
 if(!failed)controls.append(button('انتقلي إلى الغرفة في المشهد',async()=>{
  await start(index);
  if(mode==='3d'){dialog.close();requestAnimationFrame(()=>world.focus());}
 },'primary'));
 nodes.push(controls);panel(room.title,...nodes);
}
function showStation(i,j) {
 const [title,content]=rooms[i].items[j];
 const written=make('div');
 const p=make('p',content);written.append(p);
 const controls=make('div',null,'controls');
 const audioStatus=make('p');audioStatus.setAttribute('role','status');
 const ending=i===5&&j===4;
 const finalLine='الاختلاف لا يقلل من قيمة الإنسان، والإتاحة تصنع الفرص للجميع';
 const speak=button('تشغيل القراءة',()=>{
  if(!('speechSynthesis' in window)){audioStatus.textContent='القراءة الصوتية غير متاحة في هذا المتصفح. النص معروض في اللوحة.';return;}
  stopSpeech();audioStatus.textContent='';
  const speech=new SpeechSynthesisUtterance(title+'. '+content+(ending?' '+finalLine:''));
  speech.lang='ar-SA';speech.rate=.88;
  const voices=speechSynthesis.getVoices();
  const voice=voices.find(v=>v.lang.toLowerCase()==='ar-sa')||voices.find(v=>v.lang.toLowerCase().startsWith('ar'));
  if(voice)speech.voice=voice;
  speech.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))audioStatus.textContent='تعذّرت القراءة الصوتية. النص معروض في اللوحة.';};
  speechSynthesis.speak(speech);
 },'primary');
 const read=button('عرض النص',()=>{
  written.hidden=!written.hidden;
  read.setAttribute('aria-pressed',String(!written.hidden));
  read.textContent=written.hidden?'عرض النص':'إخفاء النص';
 });
 read.textContent='إخفاء النص';read.setAttribute('aria-pressed','true');
 controls.append(speak,button('إيقاف القراءة',()=>{stopSpeech();audioStatus.textContent='';}),read,button('محطات الغرفة',()=>showRoom(i)));
 const notes=[
  ['الهيئة العامة للاستعلامات المصرية','https://sis.gov.eg/en/egypt/egyptian-figures/taha-hussein/'],
  ['المؤسسة الأمريكية للمكفوفين','https://www.afb.org/about-afb/history/helen-keller/biography-and-chronology/biography'],
  ['مجلة Nature','https://www.nature.com/articles/d41586-018-02839-9']
 ];
 if(i===4&&j<notes.length){
  const [name,url]=notes[j];
  const link=make('a','المصدر · '+name,'source');link.href=url;
  written.append(link);
 }
 const nodes=[written];
 if(ending){
  const form=make('form');const label=make('label','اكتبي اقتراحك');label.htmlFor='idea';
  const area=make('textarea');area.id='idea';area.required=true;area.maxLength=500;
  const save=make('button','احفظي اقتراحك');const feedback=make('p');feedback.setAttribute('role','status');
  try{area.value=localStorage.getItem('exhibit-idea')||'';}catch{}
  form.append(make('p','مثل توفير مسار خالٍ من العوائق أو إضافة ترجمة نصية لمقاطع الدروس.'),label,area,save,feedback);
  form.onsubmit=e=>{
   e.preventDefault();const idea=area.value.trim();
   if(!idea){feedback.textContent='اكتبي اقتراحًا قبل الحفظ.';area.focus();return;}
   try{localStorage.setItem('exhibit-idea',idea);feedback.textContent='حُفظ اقتراحك على هذا الجهاز.';}
   catch{feedback.textContent='اقتراحك ظاهر في الخانة. تعذّر حفظه على هذا الجهاز.';}
  };
  nodes.push(form,make('p',finalLine,'closing'));
 }
 nodes.push(controls,audioStatus);
 panel(title,...nodes);
}
function showMap(){
 const grid=make('div',null,'mapgrid');
 grid.append(make('div','المدخل · الممر الرئيسي','halllabel'));
 rooms.forEach((room,i)=>{
  const control=button(room.title,()=>showRoom(i));control.prepend(icon(room));grid.append(control);
  if(i%2===1&&i<5)grid.append(make('div','الممر الرئيسي','halllabel'));
 });
 panel('خريطة المعرض',make('p','اختاري غرفة لعرض محطاتها أو الانتقال إليها في المشهد.'),grid);
}
byId('map').onclick=showMap;
byId('access').onclick=()=>{
 const settings=make('div',null,'settings');
 for(const [key, label] of [['big','تكبير الخط'],['contrast','تباين عالٍ'],['still','إيقاف المؤثرات المتحركة']]){
  const toggle=button(label,()=>{
   const active=document.documentElement.classList.toggle(key);
   toggle.setAttribute('aria-pressed',String(active));
   if(key==='still')scene?.reduce(active);
  });
  toggle.setAttribute('aria-pressed',String(document.documentElement.classList.contains(key)));settings.append(toggle);
 }
 panel('خيارات الإتاحة',settings,button('فتح النسخة النصية',()=>{dialog.close();textMode(true);requestAnimationFrame(()=>byId('listTitle').focus());}));
};

rooms.forEach((room,i)=>{
 const item=button(room.title,()=>showRoom(i));item.prepend(icon(room));byId('rooms').append(item);
 const details=make('details');details.append(make('summary',room.title),stations(i));byId('listrooms').append(details);
});
const controlsByKey={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right',keyw:'up',keys:'down',keya:'left',keyd:'right'};
addEventListener('keydown',event=>{
 const direction=controlsByKey[event.key.toLowerCase()]||controlsByKey[event.code.toLowerCase()];
 if(!direction||mode!=='3d'||dialog.open||event.altKey||event.ctrlKey||event.metaKey||event.target.closest?.('textarea,input,select'))return;
 event.preventDefault();scene.step(direction,true);
});
addEventListener('keyup',event=>{
 const direction=controlsByKey[event.key.toLowerCase()]||controlsByKey[event.code.toLowerCase()];
 if(direction)scene?.step(direction,false);
});
addEventListener('blur',()=>scene?.clear());
for(const control of byId('pad').querySelectorAll('button')){
 const direction=control.dataset.step;
 control.addEventListener('pointerdown',event=>{control.setPointerCapture(event.pointerId);scene?.step(direction,true);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(type,()=>scene?.step(direction,false));
 control.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){event.preventDefault();scene?.step(direction,true);}
 });
 control.addEventListener('keyup',event=>{
  if(event.key==='Enter'||event.key===' '){event.preventDefault();scene?.step(direction,false);}
 });
 control.addEventListener('blur',()=>scene?.step(direction,false));
}
function locationText(text){if(byId('locationText').textContent!==text)byId('locationText').textContent=text;}
function sync(){
 const touring=mode==='3d';
 for(const id of ['world','pad'])byId(id).hidden=!touring;
 for(const id of ['cover','shade','hero'])byId(id).hidden=touring;
 byId('home').hidden=mode==='cover';
 byId('guide').hidden=true;
 byId('start').hidden=failed;
 scene?.active(touring);
}
function textMode(scroll){
 mode='text';sync();byId('list').hidden=false;
 locationText('النسخة النصية');
 status.textContent=failed?'تعذّر تشغيل المشهد · النسخة النصية متاحة':'النسخة النصية للمعرض';
 if(scroll){byId('listTitle').focus({preventScroll:true});byId('list').scrollIntoView({behavior:'instant'});}
}
function unavailable(){failed=true;textMode(true);}
function sceneEvent(type,i,j) {
 if(type==='room'){scene.go(i);world.focus();return;}
 if(type==='station'){showStation(i,j);return;}
 if(inside!==i||nearby!==j||byId('locationText').textContent==='مدخل المعرض'){
  inside=i;nearby=j;
  locationText(i<0?'الممر الرئيسي':rooms[i].title);
  const guide=byId('guide');guide.hidden=i<0&&j<0;
  const current=i>=0?i:j;
  if(current>=0){
   byId('near').textContent=rooms[current].title;
   byId('enter').textContent=i>=0?'المحطات':'ادخلي';
  }
 }
}
async function start(index){
 if(failed){textMode(true);return;}
 status.textContent='جارٍ تحميل المشهد…';byId('start').disabled=true;
 try{
  if(!scene){
   loading ||= Promise.all([import('./scene.mjs'),import('./three.module.js')])
    .then(([module,T])=>module.build(T,world,rooms,sceneEvent,unavailable));
   scene=await loading;
  }
  scene.reduce(document.documentElement.classList.contains('still'));
  if(index==null)scene.reset();else scene.go(index);
  inside=-2;nearby=-2;mode='3d';sync();
  status.textContent='الأسهم أو WASD للحركة · اسحبي لتغيير اتجاه النظر';
  if(!dialog.open)world.focus({preventScroll:true});
 }catch(error){console.warn('Exhibit scene unavailable',error);unavailable();}
 finally{byId('start').disabled=false;}
}
byId('start').onclick=()=>start();
byId('skip').onclick=()=>textMode(true);
byId('home').onclick=()=>{
 mode='cover';sync();byId('list').hidden=true;locationText('مدخل المعرض');
 status.textContent=failed?'النسخة النصية متاحة':'الجولة ثلاثية الأبعاد';
 (failed?byId('skip'):byId('start')).focus({preventScroll:true});byId('stage').scrollIntoView({block:'nearest'});
};
byId('enter').onclick=()=>{
 if(inside>=0)showRoom(inside);
 else if(nearby>=0){scene.go(nearby);world.focus();}
};
if(new URLSearchParams(location.search).has('text'))textMode(false);
