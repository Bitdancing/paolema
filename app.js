const THREE=window.THREE;

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
if (window.lucide) window.lucide.createIcons({attrs:{'stroke-width':1.7}});

const skins = [
  {id:'white',name:'白煮蛋',desc:'软乎乎的经典款',emoji:'🥚',color:'#f1e7cf',shadow:'#c7b991',material:0},
  {id:'onsen',name:'温泉蛋',desc:'柔软得像一团温泉云',emoji:'♨️',color:'#f4ecda',shadow:'#cebd9a',material:1},
  {id:'tea',name:'茶叶蛋',desc:'茶香慢慢渗进裂纹里',emoji:'🍵',color:'#997452',shadow:'#513925',material:2},
  {id:'jammy',name:'溏心蛋',desc:'暖乎乎的流心小太阳',emoji:'🧡',color:'#f4dc9a',shadow:'#c99550',material:3},
  {id:'century',name:'皮蛋',desc:'带一点神秘琥珀光',emoji:'💚',color:'#627d64',shadow:'#284638',material:4},
  {id:'fried',name:'荷包蛋',desc:'蛋白边缘松松软软',emoji:'🍳',color:'#efeee0',shadow:'#c6bd9f',material:5},
  {id:'quail',name:'鹌鹑蛋',desc:'小小一颗，活力满满',emoji:'🤎',color:'#e6d5b1',shadow:'#b5a17e',material:6},
  {id:'duck',name:'咸鸭蛋',desc:'青绿色的温柔咸香',emoji:'🩵',color:'#b6c8ae',shadow:'#738c74',material:7},
];
const outfits=[{id:'none',name:'轻装泡汤',emoji:'🌿',color:null},{id:'robe',name:'豆沙浴袍',emoji:'🧥',color:'#b98079'},{id:'cream',name:'奶油浴袍',emoji:'🥼',color:'#e7d5ae'},{id:'blue',name:'晴空浴衣',emoji:'🩵',color:'#7896a2'},{id:'pink',name:'樱花睡衣',emoji:'🌸',color:'#d7a3a2'},{id:'green',name:'抹茶浴衣',emoji:'🍃',color:'#84947b'}];
const heads=[{id:'none',name:'刚刚好',emoji:'✨'},{id:'horn',name:'羊角毛巾',emoji:'♨️'},{id:'towel',name:'小浴帽',emoji:'🧖'},{id:'yuzu',name:'柚子头顶',emoji:'🍊'},{id:'lotus',name:'莲叶帽子',emoji:'🪷'},{id:'bow',name:'小小蝴蝶结',emoji:'🎀'},{id:'cucumber',name:'黄瓜面膜',emoji:'🥒'}];
const props=[{id:'none',name:'两手空空',emoji:'🤲'},{id:'milk',name:'冰牛奶',emoji:'🥛'},{id:'egg',name:'烤蛋一颗',emoji:'🥚'},{id:'watermelon',name:'一块西瓜',emoji:'🍉'},{id:'bucket',name:'小木水桶',emoji:'🪣'},{id:'fan',name:'松松蒲扇',emoji:'🍃'}];
const collections={skin:skins,outfit:outfits,head:heads,prop:props};
const scenes={plaza:{title:'月见广场',subtitle:'四条小路，通往四种温柔',hint:'中央广场 · 四条小路通往四处温泉',color:'#352a42',mood:'慢慢放松'},spring:{title:'月见温泉',subtitle:'晚风刚好，水温也刚好',hint:'靠近温泉，按 E 泡一会儿',color:'#162a2b',mood:'慢慢放松'},sauna:{title:'暖木桑拿',subtitle:'出一点汗，心也松一些',hint:'走近长椅，按 E 坐下蒸一蒸',color:'#35251d',mood:'蒸去疲惫'},ice:{title:'雪夜冰房',subtitle:'凉爽一会儿，也是一种休息',hint:'踩踩软雪，按 E 感受冰凉',color:'#1d2a38',mood:'透一口凉气'},sand:{title:'暖沙小屋',subtitle:'把今天轻轻埋进温热的沙里',hint:'靠近沙浴池，按 E 试试看',color:'#38281f',mood:'躺进暖乎乎里'}};
let data={skin:'white',outfit:'none',head:'horn',prop:'none',action:'idle',scene:'plaza',name:'我的小蛋',mood:'慢慢放松',sound:true,reduced:false,pokeSound:true,discoveries:[]};
try{data={...data,...JSON.parse(localStorage.getItem('paolema-save')||'{}')}}catch{}
data.pokeSound??=true;data.discoveries=Array.isArray(data.discoveries)?data.discoveries:[];
data.sound=data.ambientEnabled!==false;
let audioReady=false;
function unlockAudio(){
 if(!audioReady){audioReady=true;if(data.sound)startAudio()}
 if(audioCtx?.state==='suspended')audioCtx.resume()
}
for(const event of ['pointerdown','pointerup','keydown'])window.addEventListener(event,unlockAudio,true);
let category='skin',elapsed=0,lastFrame=0,toastTimer=0,orbSpin=0,moodShown=false,walkUntil=0,actionStarted=performance.now(),relaxPoints=0;
const startedAt=Date.now();
function elapsedMinutes(){return Math.floor((Date.now()-startedAt)/60000)}
function save(){try{localStorage.setItem('paolema-save',JSON.stringify(data))}catch{} updateIdentity()}
function updateIdentity(){const s=look();$('#miniName').textContent=s.name;$('#miniEgg').style.background=`radial-gradient(ellipse at 35% 25%,#fff9e7,${s.color} 62%,${s.shadow})`;$('#previewName').textContent=s.name;$('#previewDesc').textContent=s.desc;$('#previewEgg').style.background=skinGradient(s);const item=$('.preview-item');if(item)item.textContent=(heads.find(x=>x.id===data.head)||heads[0]).emoji==='✨'?'':heads.find(x=>x.id===data.head)?.emoji;updateTicket()}
function skinGradient(s){if(s.id==='fried')return 'radial-gradient(circle at 50% 53%,#f2c958 0 14%,#fff8dd 15% 43%,#dfd1aa 72%,#c1ac7e)';if(s.id==='onsen')return 'radial-gradient(ellipse at 31% 24%,#fff9e9,#f5ebd8 55%,#edcf98)';return `radial-gradient(ellipse at 31% 24%,#fff9e7,${s.color} 62%,${s.shadow})`}
function showToast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
function openOverlay(id){keySet.clear();goal=null;const el=$('#'+id);el.classList.add('open');el.setAttribute('aria-hidden','false')}
function closeOverlay(id){const el=$('#'+id);el.classList.remove('open');el.setAttribute('aria-hidden','true')}
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>closeOverlay(b.dataset.close)));
$$('.overlay').forEach(el=>el.addEventListener('click',e=>{if(e.target===el)closeOverlay(el.id)}));
function makeGrid(){const all=collections[category];$('#wardrobeGrid').innerHTML=all.map(o=>`<button class="wardrobe-item ${data[category]===o.id?'selected':''}" data-id="${o.id}"><span class="item-emoji">${o.emoji}</span><span class="item-name">${o.name}</span>${category==='skin'?`<span class="item-note">${o.desc}</span>`:''}${data[category]===o.id?'<span class="selected-mark"><i data-lucide="check"></i></span>':''}</button>`).join('');if(window.lucide)window.lucide.createIcons({attrs:{'stroke-width':1.7}});$$('.wardrobe-item').forEach(b=>b.onclick=()=>{data[category]=b.dataset.id;save();makeGrid();updateEgg();updateIdentity();const entry=all.find(o=>o.id===b.dataset.id);showToast(`换上了${entry.name} ✨`)})}
$$('.custom-tab').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;$$('.custom-tab').forEach(t=>t.classList.toggle('active',t===b));makeGrid()}));
function showCloset(){clearShell();syncAvatar();category=human()?'person':'skin';$$('.custom-tab').forEach(t=>t.classList.toggle('active',t.dataset.category===category));makeGrid();updateIdentity();openOverlay('closetOverlay')}

$('#pokeAvatar').onclick=()=>poke();
$('#openClosetRail').onclick=showCloset;
$('#doneCloset').onclick=()=>closeOverlay('closetOverlay');

const people=[
 {id:'mocha',name:'栗子',desc:'栗色短发',color:'#ffc398',hair:0x58302c,emoji:'🧑'},
 {id:'peach',name:'桃子',desc:'蜜桃双丸子',color:'#ffcfb4',hair:0x9e474d,emoji:'👧'},
 {id:'cocoa',name:'可可',desc:'可可卷发',color:'#bd7c59',hair:0x392431,emoji:'👦'},
 {id:'mint',name:'薄荷',desc:'青色短发',color:'#ffd1a2',hair:0x265454,emoji:'🧒'}
];
const human=()=>data.avatar==='person';
const look=()=>human()?people.find(o=>o.id===data.person):skins.find(o=>o.id===data.skin);
data.person=people.some(o=>o.id===data.person)?data.person:'mocha';
data.avatar=human()?'person':'egg';
collections.person=people;
function syncAvatar(){
 $$('#avatarSwitch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.avatar===data.avatar)));
 const tab=$('.custom-tab');tab.dataset.category=human()?'person':'skin';tab.textContent=human()?'小人造型':'蛋的类型';
 $('#ticketEgg').classList.toggle('person',human());$('#miniEgg').classList.toggle('person',human());
}
$$('#avatarSwitch button').forEach(b=>b.onclick=()=>{
 data.avatar=b.dataset.avatar;syncAvatar();updateEgg();save();showCloset();
});
function personModel(){
 let s=look(),skin=s.color,hair=s.hair,robe=outfits.find(o=>o.id===data.outfit).color||0x5fa9a6;
 shell=ball(body,0,.245,.012,.614,.618,.576,mat(skin));
 shell.material.userData.base=skin;
 const ink=flat(0x40212a);
 ball(body,0,.38,-.112,.636,.572,.55,hair);
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.176;
  ball(body,x,.675-.65*x*x,.41-.58*x*x,.146,.173+(i%2)*.05,.116,hair).rotation.z=-.39
 }
 cyl(body,0,-.525,0,.32,.437,.69,robe,40);
 for(let i of [-1,1]){
  ball(body,i*.592,.19,.042,.104,.131,.082,skin);
  if(s.id==='peach')ball(body,i*.61,.61,-.232,.26,.26,.27,hair);
  if(s.id==='cocoa')for(let j=0;j<4;j++)ball(body,i*(.47+.09*sin(j)),.36+j*.12,-.08,.176,.16,.177,hair);
  let ey=group(body,i*.214,.225,.55);eyes.push(ey);
  ball(ey,0,0,0,.04,.058,.033,ink);ball(ey,-.01,.019,.031,.01,.012,.006,flat(0xffffff));
  cheeks.push(ball(body,i*.33,.115,.47,.089,.041,.032,flat(0xff887c)));
  line(body,[[i*.198,-.24,.269],[i*.082,-.391,.344],[-i*.108,-.544,.372]],.033,0xffedc2);
  let arm=group(body,i*.321,-.305,0);arms.push(arm);
  ball(arm,i*.08,-.12,0,.137,.196,.152,robe).rotation.z=i*.33;
  ball(arm,i*.129,-.295,.025,.097,.128,.097,skin);
  let foot=group(body,i*.196,-.918,.07);feet.push(foot);
  cyl(foot,0,.026,-.067,.1,.09,.225,skin);
  ball(foot,0,-.07,0,.124,.079,.178,0xffe8c6);
  ball(foot,0,-.035,.06,.119,.046,.12,robe)
 }
 line(body,[[-.072,.157,.584],[0,.114,.598],[.072,.157,.584]],.014,ink);
 cyl(body,0,-.571,0,.39,.405,.1,0xffc771,40);
 for(let i of [-1,1])ball(body,i*.069,-.581,.392,.086,.053,.051,0xffde94);
 crackGroup=group(body)
}

function canvasSkin(s,cracks=0){const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d');q.fillStyle=s.color;q.fillRect(0,0,512,256);let seed=s.id.length*9301+27;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}if(s.id==='tea'){q.strokeStyle='rgba(67,38,21,.66)';q.lineWidth=9;q.lineCap='round';for(const x of [74,185,280,402,480]){q.beginPath();q.moveTo(x,rand()*45);for(let j=0;j<6;j++)q.lineTo(x+(rand()-.5)*43,50+j*38+rand()*17);q.stroke()}q.strokeStyle='rgba(240,201,147,.34)';q.lineWidth=2;for(const x of [74,185,280,402,480]){q.beginPath();q.moveTo(x+7,0);q.lineTo(x+5,230);q.stroke()}}if(s.id==='quail'||s.id==='duck'){for(let i=0;i<160;i++){q.beginPath();q.fillStyle=s.id==='quail'?'rgba(89,58,38,.55)':'rgba(71,92,69,.22)';let x=rand()*512,y=rand()*256,r=s.id==='quail'?2+rand()*4:1+rand()*2;q.ellipse(x,y,r*1.4,r,rand()*3,0,Math.PI*2);q.fill()}}if(s.id==='century'){const grad=q.createLinearGradient(0,0,512,256);grad.addColorStop(0,'rgba(22,46,39,.25)');grad.addColorStop(.5,'rgba(161,184,113,.32)');grad.addColorStop(1,'rgba(31,71,56,.19)');q.fillStyle=grad;q.fillRect(0,0,512,256)}if(s.id==='onsen'){const grad=q.createRadialGradient(128,118,4,128,118,63);grad.addColorStop(0,'rgba(244,189,112,.86)');grad.addColorStop(.58,'rgba(245,209,151,.55)');grad.addColorStop(1,'rgba(245,221,180,0)');q.fillStyle=grad;q.fillRect(33,30,190,170)}if(s.id==='onsen'){q.fillStyle='rgba(244,226,193,.56)';for(let i=0;i<5;i++){q.beginPath();q.arc(280+i*9,80+Math.sin(i*2)*27,7,0,Math.PI*2);q.fill()}}const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex}
const eggSize=.8;let arms,feet,cheeks,eyes,frill,yolk,teaLeaf,drop;
function updateEgg(){
 clearShell();dispose(body);arms=[];feet=[];cheeks=[];eyes=[];frill=yolk=teaLeaf=null;
 if(human())personModel();else{let s=look(),skin=s.id;
 let geo=new T.SphereGeometry(1,48,32),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){let y=pos.getY(i),f=1-.13*y;pos.setXYZ(i,pos.getX(i)*f,y,pos.getZ(i)*f)}
 geo.computeVertexNormals();
 const eggmat=new T.MeshStandardMaterial({map:canvasSkin(s),roughness:skin==='century'?.23:.54});
 if(skin==='century'){eggmat.emissive.setHex(0x153422);eggmat.emissiveIntensity=.67}
 shell=mesh(body,geo,eggmat,0,0,0);shell.scale.set(.78,.93,.725);
 let ink=flat(skin==='century'?0xfff3b1:0x44232a);
 if(skin==='fried'||skin==='jammy'||skin==='onsen'){
 let fried=skin==='fried',a=skin==='onsen';
 yolk=ball(body,0,.035,.475,.59,.6,.295,new T.MeshStandardMaterial({color:a?0xffdc8e:fried?0xffac0b:0xff8d21,roughness:.35}));
 if(fried){frill=group(body);for(let i=0;i<13;i++)ball(frill,.7*cos(i*.484),-.49,.66*sin(i*.484),.31,.124,.27,0xfff8dc)}
 }
 let z=yolk?.78:.72;
 for(let i of [-1,1]){
 let eye=group(body,i*.242,.119,z-.025);eyes.push(eye);
 ball(eye,0,0,0,.049,.068,.042,ink);ball(eye,-.015,.021,.039,.013,.016,.009,flat(0xfffbeb));
 let b=ball(body,i*.405,-.025,z-.103,.1,.052,.035,flat(skin==='duck'?0xff8735:0xff9489));b.rotation.y=i*.49;cheeks.push(b);
 let arm=group(body,i*.66,-.27,.13);arms.push(arm);
 ball(arm,i*.149,-.139,0,.157,.27,.178,s.color).rotation.z=i*.68;
 feet.push(ball(body,i*.305,-.918,.117,.186,.136,.24,0xe89348));
 }
 line(body,[[-.093,.03,z+.01],[0,-.024,z+.023],[.093,.03,z+.01]],.017,ink);
 let coat=outfits.find(o=>o.id===data.outfit);
 if(coat.color){
 let m=coat.color;cyl(body,0,-.552,0,.804,.673,.583,m,48).scale.z=.95;
 for(let i of [-1,1])line(body,[[i*.44,-.26,.64],[i*.15,-.407,.75],[-i*.181,-.565,.715]],.038,0xffebc8);
 cyl(body,0,-.606,0,.766,.731,.13,0xffd195,48).scale.z=.956;
 for(let i of [-1,1])ball(body,i*.087,-.609,.72,.109,.069,.056,0xffb569);
 }
 if(skin==='tea'){teaLeaf=ball(body,.4,1.12,0,.159,.061,.091,0x7ca845)}
 fracture()}
 let h=data.head,white=0xfff3d9;
 if(h==='horn'||h==='towel'){
 ball(body,0,.735,0,.669,.259,.569,white);
 for(let j=0;j<2;j++)ball(body,0,.69+j*.109,.21,.625-j*.023,.114,.394,j?white:0xecdcc1);
 for(let i of [-1,1])if(h==='horn'){
 ball(body,i*.632,.56,0,.244,.263,.314,white);
 for(let r of [.083,.163])ring(body,i*.632,.56,.248,r,.021,0xe1c7a1).rotation.x=0}
 }else if(h==='bow'){
 for(let i of [-1,1])ball(body,.24+i*.15,.898,.24,.17,.127,.083,0xf65670).rotation.z=i*.45;
 ball(body,.24,.9,.31,.078,.081,.06,0xff99a1)
 }else if(h==='yuzu'||h==='lotus'){
 if(h==='yuzu')ball(body,0,1.053,0,.244,.201,.221,0xff9e01);
 ball(body,.103,h==='lotus'?.934:1.24,0,h==='lotus'?.594:.156,.056,h==='lotus'?.483:.076,0x67ac48).rotation.z=.25
 }else if(h==='cucumber'){for(let i of [-1,1]){
 ball(body,i*.249,.124,.76,.158,.162,.048,0x468e43);
 ball(body,i*.249,.124,.778,.133,.135,.045,0xc7e787)}}
 let hand=human()?group(arms[1],.197,-.206,.185):group(arms[1],.218,.063,.277);
 switch(data.prop){
 case 'milk':cyl(hand,0,0,0,.118,.125,.395,white);cyl(hand,0,.229,0,.088,.088,.073,0x54b4ed);cyl(hand,0,0,0,.127,.132,.157,0x75c6ff);break;
 case 'bucket':cyl(hand,0,0,0,.226,.173,.349,wood);ring(hand,0,.169,0,.212,.028,0xffc658);break;
 case 'egg':ball(hand,0,0,0,.163,.202,.163,0xbc6e39);break;
 case 'watermelon':ball(hand,0,0,0,.262,.174,.096,0x378f48);ball(hand,0,.042,.018,.232,.153,.102,0xff5858);for(let i=-1;i<2;i++)ball(hand,i*.097,.039,.118,.013,.025,.011,flat(0x40212a));break;
 case 'fan':cyl(hand,0,.124,0,.023,.024,.51,wood);ball(hand,0,.457,0,.281,.248,.047,0xe1da87)
 }
 drop=ball(body,human()?.455:.518,.37,human()?.372:.45,.054,.092,.049,0x58d6ee);
 updateIdentity()
}
const note=$('#reflection'),moodField=$('#ticketMood');
let ticketDay='';
function readToday(){
 const d=new Date(),day=d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日';
 if(day===ticketDay)return;
 ticketDay=day;
 let entry={};
 try{entry=JSON.parse(localStorage.getItem('paolema-day-'+day)||'{}')||{}}catch{}
 data.mood=entry.mood||'慢慢放松';
 note.value=entry.note||'';
 $('#ticketDate').textContent=day;
 $('#relaxDescription').textContent=data.mood;
 $('#relaxTitle').textContent='今日心情';
 $('#noteStatus').textContent=note.value.length+' / 160';
 moodField.value=data.mood;
}
function recordToday(){
 const entry={mood:data.mood,note:note.value};
 let status='已存本机';
 try{localStorage.setItem('paolema-day-'+ticketDay,JSON.stringify(entry))}catch{status='未保存，请下载'}
 $('#noteStatus').textContent=status+' · '+note.value.length+' / 160';
 $('#relaxDescription').textContent=data.mood;
}
note.oninput=recordToday;
moodField.onchange=()=>{data.mood=moodField.value;recordToday();save()};
setInterval(()=>{if(!$('#ticketOverlay').classList.contains('open'))readToday()},30000);
function updateTicket(){
 if(!$('#ticketOverlay').classList.contains('open'))readToday();
 $('#ticketName').textContent=look().name;
 $('#ticketTime').textContent=String(Math.min(999,elapsedMinutes())).padStart(2,'0')+' 分钟';
 $('#ticketPlace').textContent=scenes[data.scene].title;
 moodField.value=data.mood;
 $('#ticketEgg').style.background=skinGradient(look());
}
function noteLines(ctx){
 const lines=[];
 ctx.font='15px sans-serif';
 const segmenter=Intl.Segmenter?new Intl.Segmenter('zh'):null;
 for(const paragraph of note.value.trim().split('\n')){
  let line='';
  for(const item of segmenter?segmenter.segment(paragraph):paragraph){
   const char=item.segment||item;
   if(line&&ctx.measureText(line+char).width>362){lines.push(line);line=''}
   line+=char
  }
  lines.push(line)
 }
 return lines
}
$('#ticketBtn').onclick=()=>{updateTicket();openOverlay('ticketOverlay')};
$('#chooseMood').onclick=()=>{closeOverlay('settingsOverlay');openOverlay('moodOverlay')};
$('#relaxCard').addEventListener('click',e=>{if(e.target.closest('#closeRelax'))return;openOverlay('moodOverlay')});$('#settingsTicket').onclick=()=>{closeOverlay('settingsOverlay');updateTicket();openOverlay('ticketOverlay')};
$('#saveTicket').onclick=()=>{updateTicket();const c=document.createElement('canvas'),x=c.getContext('2d');const lines=noteLines(x),hasNote=!!note.value.trim(),height=hasNote?572+lines.length*23:625;
 c.width=900;c.height=height*2;x.scale(2,2);x.fillStyle='#f5f1e7';x.fillRect(0,0,450,height);x.fillStyle='#66755d';x.font='bold 15px sans-serif';x.fillText('♨  泡了吗',30,36);x.textAlign='right';x.fillStyle='#9a9786';x.font='12px sans-serif';x.fillText($('#ticketDate').textContent,420,36);x.setLineDash([4,5]);x.strokeStyle='#c9c3b2';x.beginPath();x.moveTo(28,52);x.lineTo(422,52);x.stroke();x.setLineDash([]);x.textAlign='center';x.fillStyle='#899779';x.font='13px sans-serif';renderer.render(world,camera);{let w=canvas.width,h=canvas.height,sw=Math.min(w,h*1.8),sh=Math.min(h,sw*.65);x.drawImage(canvas,(w-sw)/2,(h-sh)/2,sw,sh,225-91*sw/sh,65,182*sw/sh,182)};x.fillText('今 日 泡 汤 小 票',225,274);x.fillStyle='#40483c';x.font='bold 28px sans-serif';x.fillText('辛苦啦，'+($('#ticketName').textContent||'小蛋'),225,312);x.fillStyle='#898a7d';x.font='14px sans-serif';x.fillText('谢谢你，今天也有好好照顾自己。',225,340);let rows=[['本次停留',$('#ticketTime').textContent],['今日去处',$('#ticketPlace').textContent],['今天的心情',moodField.value]];x.setLineDash([4,5]);x.beginPath();x.moveTo(28,365);x.lineTo(422,365);x.moveTo(28,463);x.lineTo(422,463);x.stroke();x.setLineDash([]);rows.forEach((r,i)=>{x.textAlign='left';x.fillStyle='#969384';x.font='13px sans-serif';x.fillText(r[0],42,392+i*29);x.textAlign='right';x.fillStyle='#535b4d';x.font='bold 13px sans-serif';x.fillText(r[1],408,392+i*29)});x.textAlign='center';x.fillStyle='#7f826e';x.font='13px sans-serif';if(hasNote){
 x.textAlign='left';x.fillText('今天的感受',42,491);
 x.fillStyle='#41473c';x.font='15px sans-serif';
 lines.forEach((line,i)=>x.fillText(line,42,519+i*23));
 x.textAlign='center'
 }else{x.fillText('水会记得月亮，身体会记得放松。',225,493);x.fillStyle='#9a9887';x.fillText('明天的事情，明天再说 ♡',225,518)}x.fillStyle='#aca997';x.font='bold 10px sans-serif';x.fillText('TAKE IT SLOW · 泡了吗',225,height-29);let a=document.createElement('a');a.download='泡了吗-'+ticketDay+'.png';a.href=c.toDataURL('image/png');a.click();showToast('小票收好啦，今晚也辛苦了 ♡')};
$('#settingsBtn').onclick=()=>openOverlay('settingsOverlay');
function updateSound(){
 data.ambientEnabled=data.sound=!data.sound;
 if(data.sound)startAudio();else stopAudio();
 renderSound();save()
}
function renderSound(){$('#soundBtn').innerHTML=`<i data-lucide="${data.sound?'volume-2':'volume-x'}"></i>`;$('#soundBtn').title=data.sound?'关闭环境音':'打开环境音';$('#soundBtn').setAttribute('aria-label',$('#soundBtn').title);$('#soundToggle').classList.toggle('on',data.sound);if(window.lucide)window.lucide.createIcons({attrs:{'stroke-width':1.7}});}
$('#soundBtn').onclick=updateSound;$('#settingSound').onclick=updateSound;$('#settingReduced').onclick=()=>{data.reduced=!data.reduced;$('#reducedToggle').classList.toggle('on',data.reduced);showToast(data.reduced?'已经把动效调得更轻柔':'轻轻的水波和热气回来了');save()};$('#soundToggle').classList.toggle('on',data.sound);$('#reducedToggle').classList.toggle('on',data.reduced);
let audioCtx,ambience;
const landscapes={
 plaza:{cutoff:540,level:.046,interval:1.7},
 spring:{cutoff:830,level:.075,interval:1.3},
 sauna:{cutoff:460,level:.066,interval:.72},
 ice:{cutoff:1350,level:.043,interval:4.6},
 sand:{cutoff:310,level:.095,interval:2.8}
};
function startAudio(){
 stopAudio();
 try{
  const ctx=audioCtx??=new AudioContext();
  ctx.resume();
  const k=data.scene,cfg=landscapes[k],bus=ctx.createGain(),now=ctx.currentTime;
  bus.gain.setValueAtTime(0,now);
  bus.gain.linearRampToValueAtTime(1,now+.36);
  bus.connect(ctx.destination);
  const sound=ambience={room:k,bus,sources:new Set(),timer:0};
  const buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),samples=buf.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  function play(at,duration,volume,attack,hz,endHz,noise=false){
   const src=noise?ctx.createBufferSource():ctx.createOscillator(),env=ctx.createGain();
   if(noise){
    src.buffer=buf;src.loop=true;
    const filter=ctx.createBiquadFilter();
    filter.type=duration?'bandpass':'lowpass';
    filter.frequency.setValueAtTime(hz,at);
    if(duration)filter.frequency.exponentialRampToValueAtTime(endHz,at+duration);
    src.connect(filter).connect(env)
   }else{
    src.frequency.setValueAtTime(hz,at);
    src.frequency.exponentialRampToValueAtTime(endHz,at+duration);
    src.connect(env)
   }
   env.connect(bus);
   if(duration){
    env.gain.setValueAtTime(.00001,at);
    env.gain.linearRampToValueAtTime(volume,at+attack);
    env.gain.exponentialRampToValueAtTime(.00001,at+duration)
   }else env.gain.value=volume;
   sound.sources.add(src);
   src.onended=()=>{sound.sources.delete(src);src.disconnect();env.disconnect()};
   if(noise)src.start(at,Math.random()*3);else src.start(at);
   if(duration)src.stop(at+duration+.02)
  }
  play(now,0,cfg.level,0,cfg.cutoff,0,true);
  function accent(){
   if(sound!==ambience)return;
   const at=ctx.currentTime+.02,rand=Math.random;
   if(k==='plaza')play(at,.9,.013,.018,660,658);else if(k==='spring'){
    const f=260+rand()*170;
    play(at,.16,.031,.017,f,2.4*f);
    if(rand()<.54)play(at+.12,.13,.018,.012,f*1.26,f*3);
   }else if(k==='sauna'){
    play(at,.05+rand()*.09,.091,.003,1800+rand()*1700,320,true);
    if(rand()<.25)play(at+.09,1.4,.032,.15,3100,1060,true)
   }else if(k==='ice'){
    const f=[784,988,1175,1319][Math.floor(rand()*4)];
    play(at,2.6,.013,.026,f,f*.999);
    play(at+.04,1.34,.004,.009,f*2.01,f*2);
    play(at,3,.026,.9,620,1300,true)
   }else{
    play(at,1.23,.04,.29,960,2700,true);
    play(at+.37,1.68,.033,.27,1960,470,true)
   }
   sound.timer=setTimeout(accent,cfg.interval*(600+rand()*950))
  }
  sound.effect=()=>{
   const at=ctx.currentTime;
   if(k==='sauna')play(at,2.6,.12,.13,4000,760,true);
   if(k==='ice'){play(at,.3,.045,.05,280,1100,true);play(at+.38,.24,.12,.017,1500,240,true)}
  };
  sound.timer=setTimeout(accent,420)
 }catch{stopAudio();showToast('当前浏览器不支持环境音，其他功能正常可用')}
}
function stopAudio(){
 const s=ambience;
 if(!s)return;
 clearTimeout(s.timer);ambience=null;
 const now=audioCtx.currentTime;
 s.bus.gain.cancelScheduledValues(now);
 s.bus.gain.setTargetAtTime(0,now,.038);
 for(const src of s.sources)src.stop(now+.2);
 setTimeout(()=>s.bus.disconnect(),260)
}

function showMood(){moodShown=true;openOverlay('moodOverlay')}
$$('.mood-options button').forEach(b=>b.onclick=()=>{readToday();data.mood=b.dataset.mood;recordToday();$('#relaxTitle').textContent=b.dataset.mood==='今天好累'?'把疲惫留在水里':b.dataset.mood==='想安静一下'?'静静待一会儿就好':b.dataset.mood==='想发发呆'?'今晚的温泉很温柔':'把开心也泡热一点';$('#relaxDescription').textContent=`你的心情是 ${b.dataset.icon} ${b.dataset.mood}`;closeOverlay('moodOverlay');save();showToast('谢谢告诉我，今晚好好照顾自己 ♡')});$('#skipMood').onclick=()=>{closeOverlay('moodOverlay')};$('#closeRelax').onclick=()=>$('#relaxCard').classList.add('hidden');

let joystick={x:0,y:0,px:0,py:0,active:false};const keySet=new Set(),joy=$('#mobileMove'),stick=new T.Vector2();
let goal=null,zoom=1,clock=0,phase=0,spin=0,turn=0;
const sceneActions={plaza:['看地图','选一处喜欢的地方','18°'],spring:['泡个澡','水温正好，泡一会儿吧','42°'],sauna:['蒸桑拿','额头开始冒汗啦','75°'],ice:['降降温','凉得打了个哆嗦','6°'],sand:['钻进沙','埋好啦，只露一张脸','39°']};

const roomsMood={plaza:{icon:'compass',name:'月光灯笼',action:'wave',hint:'在广场向灯笼挥挥手',lines:['今晚的风很舒服','四条小路都亮着灯','想先去哪一个地方呢','慢慢走也没关系'],tones:[330,440,554]},
 spring:{icon:'waves',name:'月光水滴',action:'wave',hint:'和水里的小黄鸭打招呼',lines:['暖洋洋，快要漂起来了','咕噜！谁碰了我的肚皮？','再泡五分钟嘛','小黄鸭，挪一点点呀'],tones:[385,712,560]},
 sauna:{icon:'flame',name:'炭火之心',action:'sit',hint:'蒸过桑拿，坐下来歇歇',lines:['好热，我的脸红了吗？','嘶，快帮我扇扇风','我闻到蛋香了……','蒸得软绵绵的'],tones:[230,310,204]},
 ice:{icon:'snowflake',name:'六角雪花',action:'soak',hint:'在冰雪房里降降温',lines:['阿嚏！鼻尖冻住啦','哇，你的手好暖','抖抖抖，抱紧我','清醒了！一点也不困了'],tones:[1047,1568,1318]},
 sand:{icon:'shell',name:'暖沙贝壳',action:'lie',hint:'在暖沙里躺平',lines:['这么软，我要睡啦','被你发现了！','嘘，我在假装一颗石头','沙子钻进脚趾了'],tones:[185,147,110]}
};
const skinSay={
 white:'白白胖胖，也怕痒呀',onsen:'轻点，我要化啦',tea:'闻到我的茶香了吗？',jammy:'小心，蛋黄要晃出来了',century:'我在偷偷发光',fried:'摊开来，舒服多了',quail:'小归小，跑得快！',duck:'脸红是因为有点害羞'
};
const bubble=$('#eggThought'),anchor=new T.Vector3();
let expires=0,poked=-5000,pokeIndex=0,lastRoom='',voice,steamed=false;
data.pokeSound??=true;
data.discoveries=Object.keys(roomsMood).filter(id=>Array.isArray(data.discoveries)&&data.discoveries.includes(id));
function updateCollection(){
 $('#collectionCount b').textContent=data.discoveries.length+' / 5';
 $('#keepsakes').innerHTML=Object.entries(roomsMood).map(([id,r])=>{
 const got=data.discoveries.includes(id);
 return '<button class="souvenir '+(got?'found':'')+'" data-visit="'+id+'"><i data-lucide="'+r.icon+'"></i><span><strong>'+scenes[id].title+'</strong><small>'+(got?r.name:r.hint)+'</small></span><i data-lucide="'+(got?'check':'chevron-right')+'"></i></button>'
 }).join('');
 window.lucide.createIcons();
}
$('#collectionCount').onclick=()=>{updateCollection();openOverlay('pocketOverlay')};
$('#keepsakes').onclick=e=>{let b=e.target.closest('[data-visit]');if(b){closeOverlay('pocketOverlay');if(data.scene!==b.dataset.visit)setScene(b.dataset.visit)}};
function discover(a){
 let r=roomsMood[data.scene];
 if(data.scene==='sauna'&&a==='soak')steamed=true;
 if(a!==r.action||data.discoveries.includes(data.scene)||(data.scene==='sauna'&&!steamed))return;
 data.discoveries.push(data.scene);
 $('#collectionCount b').textContent=data.discoveries.length+' / 5';
 showToast('收到了「'+r.name+'」'+(data.discoveries.length===5?'  五件纪念都集齐啦！':''));
}
function say(text,icon){
 $('#thoughtText').textContent=text;$('#thoughtMood').textContent=icon;
 expires=performance.now()+2550;
 bubble.classList.add('visible')
}
function positionBubble(now,scale){
 if(now>expires||$('.overlay.open')){bubble.classList.remove('visible');return}
 camera.updateMatrixWorld();
 anchor.copy(actor.position);anchor.y+=transformKind?.9:scale*(data.head==='yuzu'?1.58:1.36)+.08;anchor.project(camera);
 const width=bubble.offsetWidth,center=(1+anchor.x)*innerWidth/2;
 const left=clamp(center-width/2,10,innerWidth-width-10);
 bubble.style.left=left+'px';bubble.style.top=Math.max(8,(1-anchor.y)*innerHeight/2-bubble.offsetHeight)+'px';
 bubble.style.setProperty('--tail',clamp(center-left-6,12,width-24)+'px')
}
function pokeAudio(index){
 if(!data.pokeSound)return;
 try{
 const ctx=audioCtx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
 const start=ctx.currentTime,k=data.scene,tones=roomsMood[k].tones;
 const pitch=[1,1.16,.89,1.29,.96][index%5]*[1,1.08,.91,1.13,.78,.96,1.36,1.04][skins.findIndex(s=>s.id===data.skin)];
 const mix=ctx.createGain();mix.connect(ctx.destination);
 if(voice){voice.gain.setTargetAtTime(.0001,start,.013)}
 voice=mix;
 const count=k==='ice'?3:k==='sand'?1:2;
 for(let j=0;j<count;j++){
 const at=start+j*(k==='ice'?.064:.105),len=k==='ice'?.35:k==='sand'?.26:.17;
 const osc=ctx.createOscillator(),env=ctx.createGain(),freq=tones[(index+j)%3]*pitch;
 osc.type=k==='sauna'||k==='sand'?'triangle':'sine';
 osc.frequency.setValueAtTime(freq*(k==='spring'?.54:1),at);
 osc.frequency.exponentialRampToValueAtTime(freq*(k==='ice'?1.004:k==='spring'?1.58:.49),at+len*.62);
 env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime((k==='ice'?.058:.125)/(1+j*.42),at+.009);
 env.gain.exponentialRampToValueAtTime(.0001,at+len);
 osc.connect(env).connect(mix);osc.start(at);osc.stop(at+len+.01);
 if(j===count-1)osc.onended=()=>{mix.disconnect();if(voice===mix)voice=null}
 }
 }catch{showToast('暂时无法播放戳蛋音效')}
}
function soundState(){
 $('#pokeToggle').classList.toggle('on',data.pokeSound);
 $('#settingPoke').setAttribute('aria-pressed',String(data.pokeSound))
}
$('#settingPoke').onclick=()=>{data.pokeSound=!data.pokeSound;soundState();save();if(data.pokeSound)pokeAudio(0)};
soundState();

let taps=0,transformKind='',transformUntil=0,warmth=0,shell,crackGroup;
const split=group(actor), poolGeo=new T.SphereGeometry(1,64,16), base=poolGeo.attributes.position.array.slice();
const whitePool=mesh(split,poolGeo,new T.MeshStandardMaterial({color:0xfff8db,roughness:.24,transparent:true}),0,.1,0);
const gold=group(split,0,.25,0);
ball(gold,0,0,0,.56,.48,.55,new T.MeshStandardMaterial({color:0xffae13,roughness:.23}));
for(const i of [-1,1]){
 ball(gold,.202*i,.115,.5,.043,.055,.033,flat(0x532628));
 ball(gold,.324*i,.034,.45,.078,.033,.033,flat(0xff735a));
}
line(gold,[[-.069,.06,.554],[0,.018,.559],[.069,.06,.554]],.015,flat(0x672f1b));
ball(gold,-.156,.372,.255,.108,.026,.055,flat(0xffecad)).rotation.x=.6;
split.visible=false;
function fracture(){
 crackGroup=group(body);
 const paths=[
 [[-.57,.5],[-.44,.39],[-.51,.31],[-.33,.26]],
 [[.48,.54],[.38,.39],[.49,.32],[.4,.22],[.59,.148]],
 [[-.51,.31],[-.643,.205],[-.575,.06],[-.68,-.029]],
 [[-.08,.61],[.053,.532],[-.025,.38],[.12,.3],[.06,.208]]
 ];
 for(const points of paths){
 const pts=points.map(([x,y])=>{
 const z=.725*Math.sqrt(Math.max(0,(1-.13*y/.93)**2*(1-(y/.93)**2)-(x/.78)**2));
 const core=yolk?.475+.295*Math.sqrt(Math.max(0,1-(x/.59)**2-((y-.035)/.6)**2)):0;
 return new T.Vector3(x,y,Math.max(z,core)+.037)
 });
 const path=new T.CurvePath();
 pts.slice(1).forEach((v,i)=>path.add(new T.LineCurve3(pts[i],v)));
 mesh(crackGroup,new T.TubeGeometry(path,24,.018,6,false),flat(data.skin==='century'?0xffecab:0x63302b),0,0,0)
 }
 crackGroup.visible=false
}
function clearShell(){
 transformKind='';transformUntil=0;taps=0;expires=0;poked=-5000;
 body.visible=true;split.visible=false;if(crackGroup)crackGroup.visible=false;
}
function poke(){
 goal=null;
 const now=performance.now(),k=data.scene,room=roomsMood[k];
 if(now-poked>3800)taps=0;
 if(k!==lastRoom)pokeIndex=0;
 lastRoom=k;poked=now;
 const n=pokeIndex++%4;
 pokeAudio(pokeIndex-1);
 if(human()){say(data.action==='lie'&&n===0?'好困，再眯一会儿':room.lines[n],['♡','!','…','♪'][n]);return}
 if(transformKind){say(transformKind==='fried'?'边边脆脆，中心软软':'哎呀，我在流动！','♪');return}
 taps++;
 if(taps===6){
  transformKind=k==='spring'||k==='ice'?'runny':'fried';transformUntil=now+5200;
  say(transformKind==='fried'?'滋啦！摊成荷包蛋啦':'噗叽！流成一小滩啦','✦');
  if(data.pokeSound&&audioCtx){
   const c=audioCtx,b=c.createBuffer(1,Math.ceil(c.sampleRate*.12),c.sampleRate),samples=b.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.43*Math.exp(-6*i/samples.length);
   const source=c.createBufferSource();source.buffer=b;source.connect(c.destination);source.start()
  }
  return
 }
 const text=taps===5?'咔嚓……再戳一下就要破啦':taps===4?skinSay[data.skin]:data.action==='lie'&&taps===1?'唔……再睡一小会儿':room.lines[n];
 say(text,['♡','!','…','♪','☆'][taps-1])
}
function changeForm(now,scale,dt,k,soaking,closet){
 const since=now-poked;
 if(transformKind&&now>=transformUntil){clearShell();say('嘿，又圆回来啦！','♡')}
 if(!transformKind&&since>3800)taps=0;
 const heat=soaking?{plaza:0,spring:.88,sauna:1,ice:-.94,sand:.55}[k]:0;
 warmth+=(heat-warmth)*(1-Math.exp(-dt*.45));
 shell.material.color.set(shell.material.userData.base||0xffffff).lerp(new T.Color(warmth>0?0xff7969:0x75bcff),closet?0:Math.abs(warmth)*(human()?.4:.86));
 shell.material.emissive.setHex(!human()&&data.skin==='century'?0x153422:0);
 if(!closet&&warmth>0)shell.material.emissive.r+=warmth*.12;
 if(yolk)yolk.material.color.setHex(data.skin==='fried'?0xffac0b:data.skin==='jammy'?0xff8d21:0xffdc8e).lerp(new T.Color(warmth>0?0xff7744:0xc9e9ff),closet?0:Math.abs(warmth)*.55);
 crackGroup.visible=taps>=2&&!closet;crackGroup.children.forEach((o,i)=>o.visible=i<taps-1);
 let pulse=since<490&&!data.reduced?sin(since*.033)*Math.exp(-since*.009):0;
 body.scale.x*=1+.125*pulse;body.scale.y*=1-.16*pulse;
 body.visible=!transformKind;split.visible=!!transformKind;
 shade.scale.setScalar(scale);if(!transformKind)return;
 burial.visible=false;drop.visible=false;
 const fried=transformKind==='fried',age=(5200-transformUntil+now)/1000;
 const u=data.reduced?1:clamp(age*3.4,0,1),a=data.reduced?0:age;
 split.position.y=-actor.position.y+.024;split.scale.setScalar(scale);
 actor.rotation.y=0;
 whitePool.material.opacity=fried?1:.82;
 whitePool.material.color.setHex(fried?0xfff5d9:0xffebbb);
 gold.position.x=fried?0:.24*sin(a*2.85);
 gold.position.y=.235+.31*(1-u)+.035*sin(a*5);
 gold.scale.set(1+.04*sin(a*6),fried?1:.88+.09*cos(a*6),1);
 const pos=poolGeo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=base[3*i],y=base[3*i+1],z=base[3*i+2],angle=Math.atan2(z,x);
  const r=(.48+.69*u)*(fried?1+.098*sin(10*angle)+.048*cos(7*angle):1+.14*sin(3*angle+3*a)+.06*sin(5*angle-2*a));
  pos.setXYZ(i,x*r*(fried?1:1.1)+.12*sin(a*3)*z,y*(.108+.21*(1-u)),z*r)
 }
 pos.needsUpdate=true;poolGeo.computeVertexNormals();poolGeo.computeBoundingSphere()
}

let throwAt=-Infinity;
const launch=new T.Vector3(),target=new T.Vector3(),playButton=$('#roomPlay');
function playWithRoom(){
 if(!roomTarget||performance.now()-throwAt<700)return;
 const snow=data.scene==='ice';
 throwAt=performance.now();
 goal=null;
 launch.copy(actor.position);launch.y+=.28;
 target.copy(roomTarget.position);target.y+=snow?1.6:1.72;
 if(snow)setAction('wave',false);
 else setAction('soak',false);
 say(snow?'接住啦！换你扔！':'嘶啦，热气扑到脸上啦！',snow?'❄':'♨');
 ambience?.effect()
}
playButton.onclick=playWithRoom;
function animateRoom(now){
 if(!roomTarget)return;
 const mobile=camera.aspect<.65;
 roomTarget.position.x=mobile?-1.58:data.scene==='ice'?-2.52:-3.36;
 const age=(now-throwAt)/1000,ice=data.scene==='ice',flight=.4;
 const u=(age-flight)/(ice?.82:2.7);
 projectile.visible=!data.reduced&&age>=0&&age<flight;
 if(projectile.visible){
  const f=age/flight;
  projectile.position.lerpVectors(launch,target,f);
  projectile.position.y+=4*f*(1-f)*1.7
 }
 roomBurst.visible=u>=0&&u<1;
 if(ice)roomTarget.rotation.z=roomBurst.visible&&!data.reduced?.18*sin(u*pi*4)*(1-u):0;
 if(!roomBurst.visible)return;
 const t=data.reduced?.4:u;
 roomBurst.position.copy(target);
 roomBurst.children.forEach((o,i)=>{
  const a=i*2.4,r=(.65+i%5*.28)*t;
  o.position.set(cos(a)*r,ice?t*(3+i%4-7*t):t*(1.5+i%5*.58),sin(a)*r+.35);
  if(ice)o.scale.setScalar(.09*(1-u));
  else{o.material.opacity=.42*(1-u);o.scale.setScalar(.96+t*2)}
 })
}
let snapView=true;
const viewPos=new T.Vector3(),sway=new T.Vector2();
const bounds=()=>data.scene==='plaza'?{x:12.5,z:10.8}:{x:10,z:7.4};
function destination(x,z){
 const b=bounds();
 return new T.Vector2(clamp(x,-b.x,b.x),clamp(z,data.scene==='plaza'?-b.z:-5,b.z));
}
function openMap(){
 for(const b of $$('[data-travel]'))b.setAttribute('aria-current',String(b.dataset.travel===data.scene));
 openOverlay('mapOverlay')
}
for(const b of $$('[data-travel]'))b.onclick=()=>{closeOverlay('mapOverlay');setScene(b.dataset.travel)};
$('#mapBtn').onclick=openMap;
function setScene(k){
 snapView=true;sway.set(0,0);turn=0;actor.rotation.y=0;
 keySet.clear();stick.set(0,0);
 clearShell();warmth=0;steamed=false;
 if(!scenes[k])return;
 data.scene=k;let s=scenes[k];buildScene(k);
 throwAt=-Infinity;
 playButton.hidden=!roomTarget;
 if(roomTarget){
  playButton.innerHTML=k==='ice'?'<i data-lucide="snowflake"></i>打雪仗':'<i data-lucide="droplets"></i>浇炉石';
  window.lucide.createIcons()
 }
 $('#roomTitle').textContent=s.title;$('#roomSubtitle').textContent=s.subtitle;
 $('#weatherText').textContent=s.title;$('.weather span:last-child').textContent=sceneActions[k][2];
 $('.weather').classList.toggle('plaza-weather',k==='plaza');
 $$('.scene-tab').forEach(b=>b.classList.toggle('active',b.dataset.scene===k));
 $('.action-btn[data-action=soak] span:last-child').textContent=sceneActions[k][0];
 actor.position.set(0,.5,0);if(data.sound&&audioReady)startAudio();
 setAction(k==='spring'?'soak':'idle',false);
}
function inPool(p){return Math.hypot(p.x,p.z/.75)<4.48}
function setAction(a,notice=true){
 const p=actor.position;
 if(a==='soak'&&data.scene==='plaza'){openMap();return}
 if(a==='soak'&&data.scene==='spring'&&!inPool(p))p.set(0,.55,0);
 if((a==='lie'||a==='soak')&&data.scene==='sand'){p.x=clamp(p.x,-4,4);p.z=clamp(p.z,-2.24,2.24)}

 goal=null;actionStarted=performance.now();data.action=a;
 $$('.action-btn').forEach(b=>b.classList.toggle('active',b.dataset.action===a));
 if(notice&&a==='soak')say(sceneActions[data.scene][1],'♡');
 if(notice)discover(a);
 save()
}
$$('.action-btn').forEach(b=>b.onclick=()=>setAction(b.dataset.action));
$$('.scene-tab').forEach(b=>b.onclick=()=>setScene(b.dataset.scene));
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.target.matches?.('textarea,select,input,[contenteditable=true]'))return;
 const k=e.key.toLowerCase();
 if(k==='escape'){$$('.overlay.open').forEach(m=>closeOverlay(m.id));return}
 if($('.overlay.open'))return;
 if(['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){keySet.add(k);e.preventDefault();goal=null}
 if(!e.repeat&&k==='e')setAction('soak');
 if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&k==='c')showCloset()
});
window.addEventListener('keyup',e=>keySet.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keySet.clear();stick.set(0,0)});
function steer(e){let r=joy.getBoundingClientRect();stick.set(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2).divideScalar(26).clampLength(0,1);joy.firstElementChild.style.transform='translate('+stick.x*14+'px,'+stick.y*14+'px)'}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);goal=null;steer(e)};
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))steer(e)};
joy.onlostpointercapture=()=>{stick.set(0,0);joy.firstElementChild.style.transform=''};
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||$('.overlay.open'))return;
 canvas.setPointerCapture(e.pointerId);
 e.preventDefault();
 const rc=new T.Raycaster();rc.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera);
 if(rc.intersectObject(transformKind?split:body,true).length){poke();return}
 if(roomTarget&&rc.intersectObject(roomTarget,true).length){playWithRoom();return}
 let hit=rc.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
 for(const g of gates)if(g.visible&&rc.intersectObject(g,true).length){
  goal=destination(g.position.x,g.position.z);return
 }
 if(hit)goal=destination(hit.x,hit.z);
};
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight,false);
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
window.addEventListener('resize',resize);
function move(dt){
 let axis=(a,b)=>Number(keySet.has(a)||keySet.has(b));
 let v=stick.clone();v.x+=axis('d','arrowright')-axis('a','arrowleft');v.y+=axis('s','arrowdown')-axis('w','arrowup');
 let p=actor.position,old=p.clone();
 if(goal){v.set(goal.x-p.x,goal.y-p.z);if(v.length()<.08){v.set(0,0);goal=null}else v.normalize()}
 if(v.length()<.09)return false;
 if(data.action!=='idle'){let dest=goal;setAction('idle',false);goal=dest}
 v.clampLength(0,1).multiplyScalar(goal?Math.min(dt*3.6,Math.hypot(goal.x-p.x,goal.y-p.z)):dt*3.6);
 p.x+=v.x;p.z+=v.y;
 const point=destination(p.x,p.z);p.x=point.x;p.z=point.y;
 for(const g of gates){
  if(Math.hypot(p.x-g.position.x,p.z-g.position.z)<1.38){
   setScene(g.userData.dest);return false
  }
 }
 if(old.distanceTo(p)<.0001){goal=null;return false}
 turn=Math.atan2(v.x,v.y);phase+=dt*(!human()&&data.skin==='quail'?17:10);
 return true
}
const previewScene=new T.Scene(),previewCamera=new T.PerspectiveCamera(36,1,.1,30);
previewScene.add(key.clone(),rim.clone(),skyLight.clone());
const previewCanvas=document.createElement('canvas');
$('.closet-preview').prepend(previewCanvas);previewCanvas.width=previewCanvas.height=320;previewCanvas.className='real-preview';
$('#spinEgg').onclick=()=>spin+=2*pi;
function drawPreview(){
 // Reuse the main WebGL context for the wardrobe portrait.
 let old=renderer.getSize(new T.Vector2()),edge=Math.min(360,old.x,old.y);
 previewScene.add(body);body.position.set(0,0,0);body.rotation.set(0,-.19+spin,0);body.scale.setScalar(1);
 previewCamera.position.set(0,.54,4.54);previewCamera.lookAt(0,.06,0);
 renderer.setViewport(0,0,edge,edge);renderer.setClearColor(0xeae6d9,0);renderer.render(previewScene,previewCamera);
 let ratio=renderer.getPixelRatio(),ctx=previewCanvas.getContext('2d');
 ctx.clearRect(0,0,320,320);ctx.drawImage(canvas,0,canvas.height-edge*ratio,edge*ratio,edge*ratio,0,0,320,320);
 renderer.setViewport(0,0,old.x,old.y);actor.add(body)
}
function animate(now){
 let dt=Math.min(.085,(now-lastFrame)*.001);lastFrame=now;
 let closet=$('#closetOverlay').classList.contains('open'),moving=!$('.overlay.open')&&move(dt),p=actor.position;
 if(!data.reduced)clock+=dt;
 let t=clock,k=data.scene,waterOn=k==='spring'&&inPool(p),a=data.action,age=(now-actionStarted)/1000;
 if(a==='wave'&&age>1.8)setAction('idle',false);
 let soaking=a==='soak',rest=a==='sit',lying=a==='lie',buried=k==='sand'&&(soaking||lying),cold=k==='ice'&&soaking;
 let scale=eggSize*(!human()&&data.skin==='quail'?.79:1);
 let high=buried?.445:lying?(waterOn?.31:.734):rest?(waterOn?.26:.8):soaking&&waterOn?.487:waterOn?.785:1.048;
 let approach=1-Math.exp(-dt*9);
 const lip=k==='spring'?.21*Math.max(0,1-Math.abs(Math.hypot(p.x,p.z/.75)-4.54)/.73):0;
 p.y+=(high*scale+lip-p.y)*approach;
 if(k==='spring'&&waterOn&&soaking&&!data.reduced)p.y+=.052*sin(t*2.4)*approach;
 
 if(!moving)turn=0;
 actor.rotation.y+=Math.atan2(sin(turn-actor.rotation.y),cos(turn-actor.rotation.y))*approach;
 body.position.set(cold?sin(t*37)*.035:0,moving?.079*Math.abs(sin(phase)):.017*sin(t*2),0);
 body.rotation.set(buried?-.12:lying? -1.25:rest?-.23:-.067,0,moving?.096*sin(phase):a==='wave'?.08*sin(age*10):.019*sin(t*2));
 body.scale.set(1+(!human()&&data.skin==='onsen'&&waterOn?.054*sin(t*3):0),rest?.81:1+.009*sin(t*3),1).multiplyScalar(scale);
 feet.forEach((o,i)=>{o.position.y=rest?-.8:-.918+(moving?.137*Math.max(0,sin(phase+i*pi)):0);o.position.z=rest?.54:.11+(moving?.22*cos(phase+i*pi):0)});
 arms[1].rotation.z=a==='wave'?1.93+sin(age*16)*.51:data.prop!=='none'?.47:.02;
 arms.forEach((arm,i)=>arm.rotation.x=moving?.46*cos(phase+i*pi):0);
arms[0].rotation.z=waterOn&&soaking?-.64:0;
 eyes.forEach(o=>o.scale.y=(lying||t%4.6<.14)&&!closet?.12:1);
 cheeks.forEach(o=>o.scale.x=(k==='sauna'&&soaking||!human()&&data.skin==='duck'&&a==='wave')?.155:.106);
 drop.visible=k==='sauna'&&soaking;drop.position.y=.38-t%1*.44;
 if(frill)frill.scale.setScalar(rest?1.31:1);
 if(teaLeaf){teaLeaf.rotation.z=.6+sin(t)*.35;teaLeaf.position.x=.46+.15*sin(t*2)}
 if(yolk)yolk.position.x=moving?.02*sin(phase):0;
 shade.position.set(p.x,.027,p.z);burial.position.set(p.x,0,p.z);burial.visible=buried;burial.scale.setScalar(scale);
 if(water){
 circles.forEach(r=>r.visible=waterOn);water.material.uniforms.time.value=t;duck.position.y=.058*sin(t*2);duck.rotation.z=.104*cos(t*2);duck.position.x+=(1.44+Math.max(0,1.25-Math.hypot(p.x-1.44,p.z-.62))*1.28-duck.position.x)*approach;
 circles.forEach((o,i)=>{let f=(t*.37+i/3)%1;o.position.set(p.x,.018,p.z);o.scale.setScalar((.6+f*1.08)*scale);o.material.opacity=.67*(1-f)})}
 steam.forEach((o,i)=>{o.visible=k==='spring'||k==='sauna';let u=(t*.218+i*.17)%1;o.position.y=.11+u*1.35;o.material.opacity=(soaking?.36:.225)*sin(u*pi)});
 flakes.forEach((o,i)=>{o.visible=k==='spring'||k==='ice'||k==='plaza';o.position.y=4.5-(t*.51+i*.83)%4.46;o.rotation.z=t+i;o.rotation.x=i+t});
 const plaza=k==='plaza',narrow=camera.aspect<.86;
 const height=plaza?.94:k==='spring'?.76:.94;
 const distance=(plaza?11.7:8.45)+(narrow?clamp(4.74/camera.aspect-8.4,1,6.4):0);
 const ease=1-Math.exp(-dt*5);
 const drift=moving&&!data.reduced?1:0;
 sway.x+=(drift*sin(turn)-sway.x)*ease;
 sway.y+=(drift*cos(turn)-sway.y)*ease;
 const speed=sway.length();
 viewPos.set(p.x-.78*sway.x,height+distance*(plaza?(narrow?.48:.34):narrow?.362:.32)+.34*speed,p.z+distance+.86*speed+.36*sway.y);
 if(snapView||data.reduced)camera.position.copy(viewPos);
 else camera.position.lerp(viewPos,1-Math.exp(-dt*8));
 snapView=false;
 camera.lookAt(p.x+sway.x*.5,height,p.z+sway.y*.58);
 for(const gate of gates)gate.visible=gate.position.z-p.z<distance*.53;




 animateRoom(now);
  changeForm(now,scale,dt,k,soaking,closet);positionBubble(now,scale);
 if(closet){spin*=1-3.7*dt;drawPreview()}
 renderer.render(world,camera);
 requestAnimationFrame(animate)
}
renderSound();
syncAvatar();updateCollection();resize();updateEgg();setScene(data.scene);requestAnimationFrame(animate);

$('#roomInfo').onclick=()=>openOverlay('moodOverlay');
$('.brand').onclick=e=>{e.preventDefault();setScene('plaza')};
$('#soundBtn').onclick=updateSound;
document.querySelectorAll('button[aria-label]').forEach(b=>b.title=b.getAttribute('aria-label'))

