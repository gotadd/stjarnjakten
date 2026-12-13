const {p,body,legs}=hero(),pos=p.position,shadow=shade(scene,0,0,.51),key='vindo.level1.v1',touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let state;try{state=JSON.parse(localStorage.getItem(key))}catch{}
state??={lit:[false,false,false],coins:0,opened:[],won:false};
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
let play=false,hp=5,yaw=0,pitch=.35,vy=0,t=0,last=0,attack=0,inv=0,held=null,seq=0,until=0,muted=false,audio,near,zone=0,walking=false;
const keys={},things=[],foes=[],bits=[],loot=[],dist=(x,z)=>hypot(pos.x-x,pos.z-z),count=()=>state.lit.filter(Boolean).length;
function tone(f,d=.15,delay=0){
 if(!audio||muted)return;let a=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime+delay;a.type='sine';a.frequency.value=f;g.gain.setValueAtTime(.085,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);a.connect(g).connect(audio.destination);a.start(s);a.stop(s+d)
}
function note(msg,d=3){$('toast').textContent=msg;until=t+d}
function spark(x,z,c,y=1){for(let i=0;i<12;i++){let b=ball(scene,c,x,y,z,.105,.15,.105,0);bits.push({b,x:Math.random()*7-3.5,z:Math.random()*7-3.5,v:Math.random()*5+1,life:.67})}}
function drop(x,z,n=1){let b=ball(scene,gold,x,.6,z,.235,.355,.235,0);loot.push({b,n})}
function refresh(){
 gems.forEach((g,i)=>{g.material.color.setHex(state.lit[i]?0x5dfff1:0x525675);g.material.emissive.setHex(state.lit[i]?0x18a899:0)});
 plate.material.color.setHex(state.lit[2]?teal:ink);
 bells.forEach((b,i)=>b.material.color.setHex([2,1,3][i]<=seq||state.lit[0]?teal:ink));
 beacon.material.color.setHex(state.won?0xfff991:0x386788);beam.visible=state.won;
 $('bag').textContent='◆ '+state.coins;$('hp').textContent='♥'.repeat(hp)+'♡'.repeat(5-hp)
}
function light(i){if(state.lit[i])return;state.lit[i]=true;let v=gems[i].position;spark(v.x,v.z,teal);[440,554,659,880].forEach((f,j)=>tone(f,.52,j*.11));note(count()==3?'Alla tre lyser! Gå till fyren.':'Sjömärke väckt!  '+count()+' av 3');refresh();save()}
function prop(x,z,rock=false){
 let id=things.length,o=group(scene,x,0,z);things.push({o,x,z,rock,id});
 if(rock){ball(o,0x537186,0,.4,0,.71,.55,.57);ball(o,0x92acaa,-.07,.59,0,.57,.37,.5);ball(o,gold,0,.96,0,.14,.12,.14,0)}
 else{cyl(o,0xca593d,0,.34,0,.524,.338,.68);cyl(o,0xf17c42,0,.79,0,.31,.53,.26);cyl(o,cream,0,.62,0,.535,.52,.11);cyl(o,teal,0,.44,0,.488,.467,.071);cyl(o,cream,0,.97,0,.379,.379,.126);cyl(o,wood,0,1.04,0,.277,.277,.025)}
 batch(o);o.visible=rock||!state.opened.includes(id)
}
prop(-3,0,true);prop(-2,-3,true);prop(4,3);prop(-4,3);prop(2,-4);prop(-23,3,true);prop(-27,2);prop(-20,-2);prop(27,1);prop(20,3,true);prop(-3,-23);prop(3,-23,true);prop(4,-26)
function mob(x,z,c){
 let o=group(scene,x,0,z);ball(o,c,0,.68,0,.83,.76,.76,2);
 for(let i of [-1,1]){ball(o,c,i*.52,1.22,0,.23,.47,.23).rotation.z=-i*.47;ball(o,cream,i*.29,.83,.635,.172,.208,.12);ball(o,ink,i*.29,.84,.729,.086,.117,.05);ball(o,0xff80ae,i*.53,.59,.56,.11,.057,.058)}
 ball(o,ink,0,.58,.763,.11,.05,.024);batch(o);foes.push({o,x,z,h:3,s:shade(scene,x,z,.88),cool:0})
}
if(!state.lit[1]){mob(21,1,0x922be7);mob(25,-2,0xf05589);mob(25,3,0x685beb)}
let wave=new T.Mesh(new T.RingGeometry(.84,1,48),new T.MeshBasicMaterial({color:0x93ffff,transparent:true,side:T.DoubleSide}));wave.rotation.x=-PI/2;scene.add(wave);
function pulse(){
 if(!play||attack>0)return;attack=.52;wave.position.copy(pos);wave.position.y+=.56;tone(181,.27);tone(363,.22,.05);
 for(let a of things)if(!a.rock&&a.o.visible&&dist(a.x,a.z)<3.35){
 a.o.visible=false;spark(a.x,a.z,0xff854e);drop(a.x,a.z,2);state.opened.push(a.id);tone(610);save()}
 for(let m of foes){let {x,z}=m.o.position;if(m.h&&dist(x,z)<3.5){m.h--;m.cool=.48;spark(x,z,0xb799ff);tone(480);
 if(!m.h){m.o.visible=m.s.visible=false;drop(x,z,5);if(foes.every(f=>!f.h))light(1)}}}
}
function valid(x,z){
 return (islands.some(([a,b,r])=>hypot(a-x,b-z)<r-.23)||Math.abs(z)<1.29&&Math.abs(x)<23||Math.abs(x)<1.29&&z<0&&z>-24)&&!solid.some(([a,b,r])=>hypot(a-x,b-z)<r)
}
function action(){
 if(held)return {label:'Lägg ner',fn:()=>{
 let on=dist(3,0)<2.35&&!state.lit[2],x=pos.x+sin(p.rotation.y)*1.25,z=pos.z+cos(p.rotation.y)*1.25;
 if(on){x=3;z=0;held.lock=true;light(2)}else if(!valid(x,z)){x=pos.x;z=pos.z}
 held.x=x;held.z=z;held.o.position.set(x,on?.09:0,z);held=null;tone(155)}}
 let best=2.5,res;function add(x,z,label,fn){let d=dist(x,z);if(d<best){best=d;res={label,fn}}}
 for(let a of things)if(a.o.visible&&!a.lock)add(a.x,a.z,a.rock?'Lyft sten':'Krossa kruka',()=>{
 if(!a.rock)return pulse();held=a;tone(356);if(!state.opened.includes(a.id)){drop(a.x,a.z);state.opened.push(a.id);save()}
 if(!state.lit[2]&&zone==0)note('Bär stenen till den guldkantade plattan.')})
 if(!state.lit[0])bells.forEach((b,i)=>add(b.position.x,0,'Spela ton',()=>{
 let n=[2,1,3][i];tone([0,392,494,587][n],.74);if(n==seq+1){seq++;if(seq==3)light(0);else note('Rätt ton!  '+seq+' av 3',1.3)}else{seq=0;note('Börja om. Räkna guldringarna från minst till flest.')}refresh()}))
 if(!state.lit[2])add(3,0,'Granska platta',()=>note('Plattan sjunker om något tungt vilar på den.'))
 if(dist(0,-26)<4.4)return {label:state.won?'Visa seger':'Tänd fyren',fn:()=>{
 if(count()<3)return note('Du behöver väcka alla tre sjömärken först.')
 state.won=true;save();refresh();spark(0,-24,gold,2);[330,440,554,660,880,1108].forEach((f,i)=>tone(f,.85,i*.15));menu(true)}}
 return res
}
function jump(){if(play&&pos.y<=.001){vy=6.9;tone(310)}}
function steer(){
 let x=+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)+joy.x,z=+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)+joy.z,l=Math.max(1,hypot(x,z));return [(x*cos(yaw)+z*sin(yaw))/l,(z*cos(yaw)-x*sin(yaw))/l]
}
function update(dt){
 attack=Math.max(0,attack-dt);inv=Math.max(0,inv-dt);
 wave.visible=attack>.18;wave.scale.setScalar(.3+(.52-attack)*10);wave.material.opacity=(attack-.18)*2.8;
 let [dx,dz]=steer(),speed=dt*(held?4.8:6.7);walking=hypot(dx,dz)>.08;
 if(walking){p.rotation.y=Math.atan2(dx,dz);if(valid(pos.x+dx*speed,pos.z))pos.x+=dx*speed;if(valid(pos.x,pos.z+dz*speed))pos.z+=dz*speed}
 vy-=18*dt;pos.y=Math.max(0,pos.y+vy*dt);if(!pos.y)vy=0;
 shadow.position.set(pos.x,.032,pos.z);body.position.y=Math.abs(sin(t*11))*(walking?.078:.009);body.rotation.z=attack>.31?.2:0;
 legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*(pos.y?.53:walking?sin(t*12)*.76:0));p.visible=inv<=0||sin(t*28)>-.4;
 if(held)held.o.position.set(pos.x,pos.y+2.35,pos.z)
 zone=islands.findIndex(([a,b,r])=>dist(a,b)<r);
 for(let m of foes)if(m.h){
 let q=m.o.position,d=dist(q.x,q.z),chase=zone==2&&d<9;m.cool-=dt;
 let a=Math.atan2((chase?pos.x:m.x+sin(t)) -q.x,(chase?pos.z:m.z+cos(t))-q.z);
 m.o.rotation.y=a;let s=dt*(m.cool>.23?-4:chase?1.84:1);
 let x=q.x+sin(a)*s,z=q.z+cos(a)*s;if(hypot(x-23,z)<7.3&&valid(x,z)){q.x=x;q.z=z}
 q.y=.58*Math.abs(sin(t*3.1+m.x));m.s.position.set(q.x,.028,q.z);m.o.scale.y=m.cool>.21?.47:.91+q.y*.33;
 if(chase&&d<1.17&&inv<=0&&pos.y<1&&m.cool<=0){hp--;tone(108,.41);inv=1.65;m.cool=.64;
 if(!hp){hp=5;pos.set(0,0,4);yaw=0;note('Tillbaka i hamnen. Dina sjömärken är kvar!')}refresh()}
 }
 for(let i=loot.length-1;i>=0;i--){let {b,n}=loot[i],v=b.position;v.y=.71+.14*sin(t*4);b.rotation.y=t*3;let d=dist(v.x,v.z);
 if(d<3.8){v.x+=(pos.x-v.x)*dt*6;v.z+=(pos.z-v.z)*dt*6}
 if(d<.89){scene.remove(b);loot.splice(i,1);state.coins+=n;if(n>=2)hp=Math.min(5,hp+1);tone(965);refresh();save();if(state.coins>=5&&state.coins-n<5)note('Solskärvor får din mössa att glittra!',2)}}
 if(state.coins>=5&&Math.random()<dt*.55)spark(pos.x,pos.z,gold,pos.y+2.2);
 for(let i=bits.length-1;i>=0;i--){let a=bits[i],v=a.b.position;v.x+=a.x*dt;v.z+=a.z*dt;v.y+=a.v*dt;a.v-=13*dt;a.life-=dt;a.b.scale.setScalar(.16*a.life);if(a.life<0){scene.remove(a.b);bits.splice(i,1)}}
 if(t>until)$('toast').textContent='';
 near=action();$('act').textContent=near?.label||'Använd';$('hint').textContent=near?(touch?'': 'E  ·  ')+near.label:'';
 let msg=state.won?'Fyren lyser':count()==3?'Till fyren!':zone==1&&!state.lit[0]?'Spela från minst till flest ringar':zone==2&&!state.lit[1]?'Besegra puffarna med puls':zone==0&&!state.lit[2]?'Tyng ner guldplattan':!state.lit[0]?'Sök klangpelarna i väster':!state.lit[1]?'Sök puffarna i öster':'Till guldplattan i hamnen';
 let [tx,tz]=count()==3?[0,-26]:zone===1&&!state.lit[0]?[-23,0]:zone===2&&!state.lit[1]?[23,0]:!state.lit[2]?(held?[3,0]:[-3,0]):!state.lit[0]?[-23,0]:[23,0];
 let arrow='↑↗→↘↓↙←↖'[(Math.round((Math.atan2(tx-pos.x,pos.z-tz)+yaw)*4/PI)%8+8)%8];
 $('quest').textContent='✦ '+count()+'/3  ·  '+msg+(state.won?'':'  '+arrow)
}
let joy={x:0,z:0},drag=null,stick=null;
function clear(){for(let k in keys)keys[k]=false;drag=stick=null;joy.x=joy.z=0;$('knob').style.transform='none'}
function menu(win=false){play=false;clear();$('menu').hidden=false;$('hud').hidden=true;$('sub').textContent=win?'✦  Skärgården är räddad':'✦  Äventyret pausat';$('intro').textContent=win?'Fyren lyser igen! Du hittade '+state.coins+' solskärvor. Fortsätt utforska eller spela om banan.':'Väck tre sjömärken och tänd fyren.';$('start').textContent='Fortsätt';$('reset').hidden=false}
$('reset').onclick=()=>{if(confirm('Radera dina framsteg på Vindö och börja om?')){try{localStorage.removeItem(key)}catch{}location.reload()}}
$('start').onclick=()=>{try{audio??=new AudioContext();audio.resume()}catch{}play=true;$('menu').hidden=true;$('hud').hidden=false;tone(523);tone(784,.3,.11)};
$('pause').onclick=()=>menu();$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'×':'♫';tone(440)};
$('act').onclick=()=>action()?.fn();$('pulse').onpointerdown=pulse;$('jump').onpointerdown=jump;
window.onkeydown=e=>{if(!play)return;keys[e.code]=true;if(e.repeat)return;if(e.code=='KeyE')action()?.fn();if(e.code=='Space'){e.preventDefault();jump()}if(e.code=='KeyF')pulse();if(e.code=='Escape')menu()};
window.onkeyup=e=>keys[e.code]=false;window.onblur=()=>{if(play)menu()};
let canvas=$('view');canvas.onpointerdown=e=>{if(play&&!drag){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0}}};
canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let x=e.clientX-drag.x,y=e.clientY-drag.y;drag.m+=Math.abs(x)+Math.abs(y);yaw-=x*.007;pitch=Math.max(.08,Math.min(1.15,pitch+y*.005));drag.x=e.clientX;drag.y=e.clientY};
canvas.onpointerup=e=>{if(e.pointerId==drag?.id){if(drag.m<6)pulse();drag=null}};canvas.onpointercancel=()=>drag=null;
let pad=$('stick');pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e)};
pad.onpointermove=e=>{if(stick!==e.pointerId)return;let r=pad.getBoundingClientRect(),x=e.clientX-r.left-59,z=e.clientY-r.top-59,l=Math.max(40,hypot(x,z));joy={x:x/l,z:z/l};$('knob').style.transform='translate('+joy.x*38+'px,'+joy.z*38+'px)'};
pad.onlostpointercapture=()=>{stick=null;joy={x:0,z:0};$('knob').style.transform='none'};
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1900000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
window.onresize=resize;resize();pos.z=3.55;p.rotation.y=PI;
if(state.lit[2]){let a=things[0];a.x=3;a.o.position.set(3,.09,0);a.lock=true}
refresh();
function frame(ms){
 let dt=Math.min(.05,(ms-last)/1000);last=ms;time.value=ms/1000;beam.rotation.y=ms*.0006;
 if(play){t+=dt;update(dt)}
 for(let i=0;i<3;i++){let g=gems[i];g.rotation.y=ms*.0016;g.position.y=1.53+sin(ms*.002+i)*.16}
 if(!$('menu').hidden&&$('sub').textContent.includes('pausat')===false){
 let w=camera.aspect<1;camera.position.set((w?8:12)+sin(ms*.00023)*2,9, w?-8:-10);camera.lookAt(w?0:-6,4,-24);
 }else{
 let d=cos(pitch)*7.4;camera.position.set(pos.x+sin(yaw)*d,1.42+pos.y*.62+sin(pitch)*7.4,pos.z+cos(yaw)*d);camera.lookAt(pos.x,1.28+pos.y*.62,pos.z)}
 for(let o of occlude){let a=o.position,x=camera.position.x-a.x,z=camera.position.z-a.z,u=camera.position.x-pos.x,v=camera.position.z-pos.z,k=(x*u+z*v)/(u*u+v*v);
 o.visible=!play||k>1||k<-.32||hypot(x-k*u,z-k*v)>(o==tower?2.45:2.55)}
 sky.position.copy(camera.position);renderer.render(scene,camera);requestAnimationFrame(frame)
}
$('help').textContent=touch?'Styr med vänster tumme. Svep med höger för att se dig omkring.':'WASD / pilar  ·  Dra för att se dig omkring\nE använd  ·  F puls  ·  Mellanslag hoppa';$('help').style.whiteSpace='pre-line';
$('start').disabled=false;$('start').textContent=state.won||count()||state.opened.length?'Fortsätt  ▶':'Spela  ▶';$('reset').hidden=!(state.won||count()||state.opened.length);frame(0)
