'use strict';
const $=id=>document.getElementById(id), one=q=>document.querySelector(q);
const node=(tag,css,text)=>{const e=document.createElement(tag);if(css)e.className=css;if(text!==undefined)e.textContent=text;return e};
const equip=[
  {
    "id":"gate",
    "name":"Barrier gate",
    "model":"DS-TMG520-H",
    "detail":"4 m straight arm · 24 V light",
    "count":2,
    "role":"Opens the selected lane when HikCentral finds the plate on the registered list."
  },
  {
    "id":"trigger",
    "name":"Trigger radar",
    "model":"DS-TMG034",
    "detail":"79 GHz · Trigger configuration",
    "count":2,
    "role":"Detects an approaching vehicle and triggers the plate capture."
  },
  {
    "id":"camera",
    "name":"ANPR camera",
    "model":"DS-TCG405-E(S)",
    "detail":"4 MP · 1.3 m L1300-R117 pole",
    "count":2,
    "role":"Reads the plate for a simulated HikCentral registration check."
  },
  {
    "id":"safety",
    "name":"Anti-fall radar",
    "model":"DS-TMG034",
    "detail":"79 GHz · Anti-fall configuration",
    "count":2,
    "role":"Keeps the arm raised while the simulated vehicle is beneath it."
  }
]
;
const storeKey='parking-simulation.bvm01.demo-list.v1',example='DEMO-01';
function format(raw){return raw.trim().toUpperCase().replace(/\s+/g,' ')}
const key=raw=>format(raw).replace(/[\s-]/g,'');
const valid=raw=>/^[\p{L}\p{N}\p{M} -]+$/u.test(format(raw))&&/[\p{L}\p{N}]/u.test(raw)&&format(raw).length<=16;
const registry=new Map([[key(example),example]]);
let saved=false;
try{
 const rows=JSON.parse(localStorage.getItem(storeKey)||'[]')
 if(Array.isArray(rows))rows.filter(v=>typeof v==='string'&&valid(v)).forEach(v=>registry.set(key(v),format(v)))
}catch{}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify([...registry.values()].filter(v=>v!==example)));saved=true}catch{saved=false}
 $('persistence').textContent=saved?'Additional plates are saved in this browser. Spacing, hyphens and letter case do not affect a match.':'Additional plates last until this page closes. Spacing, hyphens and letter case do not affect a match.'
 $('count').textContent=$('listCount').textContent=registry.size
}
function negativeSample(){
 let n=2;while(registry.has(key('DEMO-'+String(n).padStart(2,'0'))))n++;return 'DEMO-'+String(n).padStart(2,'0')
}
function message(text,err=false){$('message').textContent=text;$('message').classList.toggle('error',err)}
function register(v){
 if(!valid(v)){message('Enter a plate with letters or numbers. Spaces and hyphens are allowed.',true);return false}
 if(registry.has(key(v))){message(format(v)+' is already registered.',true);return false}
 registry.set(key(v),format(v));save();message(format(v)+' registered for both lanes.');refreshList();syncControls()
 return true
}
function refreshList(){
 const list=$('plateList');list.replaceChildren()
 for(const [k,plate] of registry){
  const row=node('div','regPlate'),pick=node('button','flat','Use plate')
  pick.disabled=busy();pick.onclick=()=>{setPlate(plate);$('listDialog').close()}
  row.append(node('b','',plate))
  if(plate===example)row.append(node('small','','Example'))
  row.append(pick)
  if(plate!==example){
   const del=node('button','flat remove');del.setAttribute('aria-label','Remove '+plate);del.append($('trash').content.cloneNode(true))
   del.onclick=()=>{registry.delete(k);save();message(plate+' removed.');refreshList();syncControls()}
   row.append(del)
  }
  list.append(row)
 }
}
$('addForm').onsubmit=e=>{e.preventDefault();if(register($('newPlate').value)){$('newPlate').value='';$('newPlate').focus()}}
$('registry').onclick=()=>{
 message('');const plate=busy()?activePlate:$('plate').value;
 $('newPlate').value=registry.has(key(plate))?'':format(plate)
 refreshList();openDialog('listDialog')
}
function openDialog(id){
 const d=$(id);d.showModal();last=performance.now()
}
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('close',()=>{last=performance.now();if(state==='denied')setStatus()})
 d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}
})
$('expand').onclick=$('photo').onclick=()=>{$('bigPhoto').src=$('photo').src;$('bigPhoto').alt=$('photo').alt;openDialog('photoDialog')}
const islandMarked=$('photo').src
let raised=true,markings=true
function showOption(){
 const photo=$('photo')
 $('island').setAttribute('aria-pressed',raised)
 $('direct').setAttribute('aria-pressed',!raised)
 $('paint').setAttribute('aria-pressed',markings)
 $('islandPlan').setAttribute('visibility',raised?'visible':'hidden')
 $('scopeText').textContent=raised?'The customer builds the optional island. We install the equipment.':'We install the equipment directly on the existing pavement.'
 $('viewTitle').textContent='BVM Warehouse 01 · '+(raised?'Customer-built island':'Direct mounting')
 photo.alt=(raised?'Equipment on a customer-built concrete island. ':'Equipment mounted directly on pavement. ')+'Exit on the left and entrance on the right, inside the night gate.'
 photo.src=raised?(markings?islandMarked:photo.dataset.island):(markings?photo.dataset.marked:photo.dataset.direct)
}
$('paint').onclick=()=>{markings=!markings;showOption()}
$('direct').onclick=()=>{raised=false;showOption()}
$('island').onclick=()=>{raised=true;showOption()}
showOption()
for(const item of equip){
 const detail=node('details');detail.id='item-'+item.id;detail.setAttribute('name','parts')
 const summary=node('summary','itemHeader'),ic=node('span','device'),name=node('span'),copy=node('div','copy')
 ic.append($(item.id+'Icon').content.cloneNode(true));name.append(node('b','',item.name),node('small','',item.model))
 summary.append(ic,name,node('span','qty','× '+item.count),$('chevron').content.cloneNode(true))
 copy.append(node('small','',item.detail),node('p','',item.role));detail.append(summary,copy);$('equipmentList').append(detail)
}
function guide(id){
 for(const item of equip)$('item-'+item.id).open=item.id===id
 openDialog('guideDialog');$('guideDialog').scrollTop=0
}
$('guide').onclick=()=>guide('camera')
for(const g of document.querySelectorAll('[data-part],[data-lane]')){
 const f=()=>{if(g.dataset.part)guide(g.dataset.part);else if(!busy())selectLane(g.dataset.lane)}
 g.onclick=f;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}
}
let lane='in',activePlate='',state='idle',paused=false,last=0,elapsed=0,request=0;
const duration={approach:2250,trigger:650,scan:1050,lookup:1250,approved:850,raising:1500,pass:3750,lowering:1500,depart:1100,back:1950,nightClosing:1900,nightOpening:1900};
const busy=()=>!['idle','complete'].includes(state);
const night=()=>state.startsWith('night')
function slideGate(){
 if(state==='night')enter('nightOpening')
 else if(!busy()){activePlate='';$('plateWarning').hidden=true;enter('nightClosing')}
}
$('nightSwitch').onclick=slideGate
$('nightSwitch').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();slideGate()}}
function selectLane(l){
 if(busy())return
 lane=l
 enter('idle')
}
function setPlate(plate){
 if(busy())return
 $('plate').value=plate;$('plateWarning').hidden=true
 if(state==='complete')enter('idle');else syncControls()
}
$('exit').onclick=()=>selectLane('out')
$('entrance').onclick=()=>selectLane('in')
$('known').onclick=()=>setPlate(example)
$('unknown').onclick=()=>setPlate(negativeSample())
$('erase').onclick=()=>{setPlate('');$('plate').focus()}
$('plate').oninput=()=>setPlate($('plate').value)
$('testForm').onsubmit=e=>{
 e.preventDefault();if(busy())return
 const v=format($('plate').value)
 if(!valid(v)){$('plateWarning').hidden=false;$('plate').focus();return}
 $('plateWarning').hidden=true;$('plate').value=activePlate=v;enter('approach')
}
$('retry').onclick=()=>{if(state==='denied')enter('scan')}
$('clear').onclick=()=>{if(state==='denied')enter('back')}
$('register').onclick=()=>{if(state==='denied'){register(activePlate);setStatus()}}
$('reset').onclick=()=>{paused=false;activePlate='';$('plateWarning').hidden=true;enter('idle')}
$('pause').onclick=()=>{if(duration[state]){paused=!paused;last=performance.now();syncControls();setStatus();schedule()}}
document.addEventListener('visibilitychange',()=>{last=performance.now()})
function syncControls(){
 const denied=state==='denied',locked=busy(),p=key($('plate').value)
 for(const id of ['exit','entrance','known','unknown','start'])$(id).disabled=locked
 $('plate').readOnly=locked;$('erase').hidden=locked
 $('exit').setAttribute('aria-pressed',lane==='out');$('entrance').setAttribute('aria-pressed',lane==='in')
 for(const tag of document.querySelectorAll('.laneTag')){
  tag.classList.toggle('selected',tag.dataset.lane===lane)
  tag.setAttribute('aria-pressed',tag.dataset.lane===lane);tag.setAttribute('aria-disabled',locked)
  tag.style.cursor=locked?'default':'pointer'
 }
 $('known').classList.toggle('active',p===key(example));$('unknown').classList.toggle('active',p===key(negativeSample()))
 $('known').title='Use registered plate '+example
 $('unknown').title='Use unregistered plate '+negativeSample()
 one('.runRow').hidden=denied;one('.blockedRow').hidden=!denied
 $('register').hidden=registry.has(key(activePlate))
 $('running').hidden=!locked||night();$('send').hidden=locked&&!night()
 const action=state==='night'?'Open night gate':state==='nightOpening'?'Opening gate…':state==='nightClosing'?'Closing gate…':locked?'Night gate open':'Close night gate'
 $('nightSwitch').setAttribute('aria-disabled',locked&&state!=='night')
 $('nightSwitch').setAttribute('aria-label',action)
 $('nightAction').textContent=action
 $('pause').disabled=!duration[state];$('pauseI').hidden=paused;$('playI').hidden=!paused
}
function setStatus(){
 const where=lane==='in'?'Entrance':'Exit',registered=registry.has(key(activePlate));
 const messages={
  idle:['Ready for a truck','Select a lane and plate, then send a truck.','neutral'],
  nightClosing:['Night gate closing','The door slides across the driveway in front of the equipment.'],
  night:['Night gate closed','All equipment sits inside the gate. Open the night gate to resume traffic.','neutral'],
  nightOpening:['Night gate opening','Both barriers stay down until a registered truck arrives.'],
  approach:[where+' · Truck approaching','The trigger radar is waiting for the truck.'],
  trigger:['Truck detected','The trigger radar has activated the ANPR camera.'],
  scan:['Reading the plate','The camera captures the number on the front of the truck.'],
  lookup:['Checking '+activePlate,'HikCentral compares the captured plate with the local list.'],
  approved:['Access granted','Plate '+activePlate+' is registered. The '+where.toLowerCase()+' barrier will open.','good'],
  raising:[where+' barrier opening','The truck waits for the arm to rise.','good'],
  pass:['Truck passing','The anti-fall radar holds the barrier open until the truck clears it.','good'],
  lowering:['Lane clear','The rear of the truck has passed. The barrier is closing.'],
  depart:['Barrier closed','The truck is leaving the detection area.'],
  complete:[where+' complete','Truck '+activePlate+' passed. Both barriers are closed.','good'],
  denied:registered?['Plate registered · Truck stopped','Retry the check to open the barrier, or clear the truck.','good']:['Access denied · Truck stopped','Plate '+activePlate+' is unregistered. The barrier stays closed.','bad'],
  back:['Clearing the lane','The truck reverses away from the closed barrier.']
 }
 const [title,detail,tone='active']=messages[state]
 $('statusTitle').textContent=(paused?'Paused · ':'')+title;$('detail').textContent=detail;$('notice').dataset.tone=tone
 const read=!night()&&!['idle','approach','trigger','scan'].includes(state),no=['denied','back'].includes(state)
 step('capture',read?activePlate:state==='scan'?'Reading…':state==='trigger'?'Triggered':'Waiting',read?'normal':'active')
 const again=registered&&state==='denied'
 step('check',again?'Retry needed':no?'No match':state==='lookup'?'Checking…':read?'Registered':'Standby',again?'active':no?'bad':state==='lookup'?'active':read?'good':'normal')
 const showPlate=['lookup','approved','denied','raising'].includes(state)
 $('plateRead').setAttribute('visibility',showPlate?'visible':'hidden')
 if(showPlate){
  $('plateRead').setAttribute('transform',lane==='in'?'translate(490 340)':'translate(230 140)')
  $('plateSeen').textContent=activePlate
  $('plateSeen').setAttribute('font-size',21)
  const width=$('plateSeen').getComputedTextLength()
  if(width>114)$('plateSeen').setAttribute('font-size',21*114/width)
  $('plateEdge').setAttribute('stroke',state==='lookup'||again?'#25668c':no?'#c72132':'#198464')
 }
 const pos=state==='pass'?'Open':state==='raising'?'Opening':state==='lowering'?'Closing':'Closed'
 step('boom',pos,pos==='Open'?'good':no?'bad':pos==='Closed'?'normal':'active')
 for(const k of ['in','out']){
  const v=k===lane?pos:'Closed'
  $(k+'State').textContent=v
  $(k+'Dot').setAttribute('fill',v==='Open'?'#55e6af':v==='Closed'?'#ff776d':'#ffd266')
  $(k+'Led').setAttribute('fill',v==='Open'?'#55e6af':'#fa6256')
  $(k+'Radar').setAttribute('fill',k===lane&&state==='pass'?'#61ffc2':'#c2c9cb')
  $(k+'Light').setAttribute('opacity',!night()&&k===lane?'1':'0')
  for(const [part,visible] of [['Beam',state==='scan'],['Zone',state==='pass'],['Pulse',state==='trigger'||state==='scan']])$(k+part).setAttribute('visibility',visible&&k===lane?'visible':'hidden')
 }
}
function step(id,text,tone){const e=$(id);e.querySelector('strong').textContent=text;e.dataset.tone=tone}
function draw(t){
 const motion=(1-Math.cos(Math.PI*t))/2
 let front=174
 if(state==='approach')front=-10+184*(1-(1-t)**2)
 if(state==='back')front=174-189*t**1.5
 if(state==='pass')front=174+274*t**1.4
 if(state==='lowering')front=448+151*t
 if(state==='depart')front=599+111*t
 const exit=lane==='out',truck=$('truck')
 truck.setAttribute('visibility',busy()&&!night()?'visible':'hidden')
 const slide=state==='night'?1:state==='nightClosing'?motion:state==='nightOpening'?1-motion:0
 $('movingGate').setAttribute('transform','translate('+(-470*(1-slide))+' 0)')
 truck.setAttribute('transform','translate('+(exit?230:490)+' '+(exit?front:480-front)+') rotate('+(exit?180:0)+') scale(1 .91)')
 const a=state==='raising'?motion:state==='pass'?1:state==='lowering'?1-motion:0
 for(const k of ['in','out']){
  const sign=k==='in'?1:-1,angle=(k===lane?a:0)*Math.PI/2
  const len=Math.max(.015,Math.cos(angle))
  $(k+'Arm').setAttribute('transform','scale('+len+' 1)')
  $(k+'Shadow').setAttribute('transform','matrix('+(sign*len-.29*Math.sin(angle))+' '+(.14*Math.sin(angle))+' 0 1 -6 6)')
 }
 if(state==='trigger'||state==='scan'){
  $(lane+'Pulse').setAttribute('r',12+22*(t*2%1))
  $(lane+'Pulse').setAttribute('opacity',1-(t*2%1))
  $(lane+'Beam').setAttribute('opacity',.7+.3*Math.sin(4*Math.PI*t))
 }
}
function enter(next){
 state=next;elapsed=0;last=performance.now()
 if(!duration[state])paused=false
 syncControls();setStatus();draw(0);schedule()
}
function advance(){
 const next={approach:'trigger',trigger:'scan',scan:'lookup',lookup:registry.has(key(activePlate))?'approved':'denied',approved:'raising',raising:'pass',pass:'lowering',lowering:'depart',depart:'complete',back:'idle',nightClosing:'night',nightOpening:'idle'}
 enter(next[state])
}
function schedule(){if(duration[state]&&!paused&&!request)request=requestAnimationFrame(frame)}
function frame(now){
 request=0
 if(!duration[state]||paused)return
 if(!document.hidden&&!one('dialog[open]'))elapsed+=Math.min(100,Math.max(0,now-last))
 last=now
 if(elapsed>=duration[state])advance()
 else{draw(elapsed/duration[state]);schedule()}
}
save();enter('idle')
