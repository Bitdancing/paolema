const T=window.THREE,pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp;
const canvas=document.getElementById('world'), renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
const world=new T.Scene(), camera=new T.PerspectiveCamera(39,1,.1,80);
const room=new T.Group(),actor=new T.Group(),body=new T.Group();
world.add(room,actor);actor.add(body);
const skyLight=new T.HemisphereLight(0xfff6eb,0xffdac7,1.64),key=new T.DirectionalLight(0xffeedb,1.86),rim=new T.DirectionalLight(0x98dfff,2);
key.position.set(-3,6,5);rim.position.set(1,3,-5);world.add(key,rim,skyLight);
function mesh(parent,g,m,x,y,z){let a=new T.Mesh(g,m.isMaterial?m:mat(m));a.position.set(x,y,z);parent.add(a);return a}
const mat=color=>new T.MeshStandardMaterial({color,roughness:.77}),flat=color=>new T.MeshBasicMaterial({color});
function group(p,x=0,y=0,z=0){let o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
function ball(p,x,y,z,a,b,c,m){let o=mesh(p,new T.SphereGeometry(1,24,16),m,x,y,z);o.scale.set(a,b,c);return o}
function box(p,x,y,z,a,b,c,m){return mesh(p,new T.BoxGeometry(a,b,c),m,x,y,z)}
function cyl(p,x,y,z,a,b,h,m,n=20){return mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z)}
function ring(p,x,y,z,r,w,m){let o=mesh(p,new T.TorusGeometry(r,w,6,60),m,x,y,z);o.rotation.x=pi/2;return o}
function line(p,pts,w,m){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),20,w,7,false),m,0,0,0)}
function dispose(p){let mats=new Set();p.traverse(o=>{if(o.isMesh||o.isSprite){if(o.isMesh)o.geometry.dispose();mats.add(o.material)}});mats.forEach(m=>{if(m.map&&!m.map.shared)m.map.dispose();m.dispose()});p.clear()}
function texture(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let seed=123;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const hazeMap=texture(128,128,q=>{let g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.5,'#ffffff55');g.addColorStop(1,'#ffffff00');q.fillStyle=g;q.fillRect(0,0,128,128)});hazeMap.shared=true;
function mist(p,x,y,z,w,h,color,alpha){let o=new T.Sprite(new T.SpriteMaterial({map:hazeMap,color,transparent:true,opacity:alpha,depthWrite:false}));o.position.set(x,y,z);o.scale.set(w,h,1);p.add(o);return o}
function shadow(p,x,z,w,d,y=.013){let o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:hazeMap,color:0x152035,transparent:true,opacity:.64,depthWrite:false}),x,y,z);o.rotation.x=-pi/2;return o}
function sky(){
 return texture(2048,1024,(q,w,h)=>{
 let g=q.createLinearGradient(0,0,0,520);
 g.addColorStop(0,'#142053');g.addColorStop(.37,'#48498e');g.addColorStop(.68,'#e889ab');g.addColorStop(1,'#ffbf93');q.fillStyle=g;q.fillRect(0,0,w,h);
 for(let i=0;i<420;i++){let x=rand()*w,y=rand()*340,r=rand()*2.4;q.fillStyle='rgba(255,250,221,'+rand()+')';q.fillRect(x,y,r,r);if(i%18===0){q.fillRect(x-4,y,10,2);q.fillRect(x,y-5,2,12)}}
 q.shadowBlur=55;q.shadowColor='#ffd9a1';q.fillStyle='#fff5c8';q.beginPath();q.arc(1218,154,46,0,2*pi);q.fill();q.shadowBlur=0;
 for(let j=0;j<3;j++){
 q.fillStyle=['#746392','#464478','#292e58'][j];q.beginPath();q.moveTo(0,h);
 for(let i=0;i<=w;i+=7){let b=i*.011+j*12.2;q.lineTo(i,263+j*48+38*sin(b)+26*sin(b*1.7)+rand()*7)}q.lineTo(w,h);q.fill()}
 })
}
const skyTex=sky();skyTex.shared=true;
const wood=0x814433, dark=0x462734;
function lantern(p,x,y,z,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s);
 ball(g,0,0,0,.24,.32,.24,flat(0xffb052));
 for(let j=-1;j<2;j+=2)cyl(g,0,j*.29,0,.155,.155,.075,dark);
 for(let i=-2;i<3;i++)ring(g,0,i*.087,0,.24*Math.sqrt(1-(i*.087/.32)**2),.008,flat(0xff9043));
 cyl(g,0,.48,0,.014,.014,.36,dark);cyl(g,0,-.45,0,.025,.046,.23,0xd84738);
 mist(g,0,0,.26,1.7,1.7,0xff9036,.42);
}
function inn(p){
 let g=group(p,5.1,0,-8.35);g.rotation.y=-.33;
 box(g,0,1.5,0,5.4,3,2,wood);
 box(g,0,1.5,1.01,5.3,2.7,.03,flat(0xffbc73));
 for(let i=-9;i<=9;i++)box(g,i*.29,1.5,1.05,.034,2.7,.05,wood);
 for(let i=0;i<8;i++)box(g,0,.33+i*.32,1.06,5.35,.033,.06,wood);
 for(let i=-2;i<3;i++)box(g,i*1.3,1.47,1.15,.13,3,.21,dark);
 box(g,0,2.96,1.25,6,.21,1,dark);
 box(g,0,3.36,.34,6.15,.24,3.4,0x272746).rotation.x=.34;
 for(let i=-14;i<=14;i++)cyl(g,i*.222,3.44,.39,.085,.085,3.57,0x3e4568,9).rotation.x=1.91;
 for(let i=0;i<2;i++)box(g,i*.65-.325,2.15,1.37,.633,1.21,.055,0x964254);
 const sign=texture(256,256,q=>{q.font='bold 175px Microsoft YaHei';q.textAlign='center';q.fillStyle='#fff0bd';q.fillText('汤',128,188)});
 mesh(g,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:sign,transparent:true}),0,2.13,1.41);
 for(let i of [-1,1])lantern(g,1.8*i,2.16,1.7,1.04);
}
function tree(g,x,z,s){
 let b=group(g,x,0,z);b.scale.setScalar(s);
 line(b,[[0,-.1,0],[.24,1.4,0],[-.1,2,0],[.75,3.1,0]],.19,0x442739);
 line(b,[[0,1.8,0],[1.3,2.6,0],[2.4,2.86,0]],.102,0x45273e);
 for(let i=0;i<62;i++){let u=rand()*4.4-1.55,y=3.2+rand()*.72-u*u*.1;
 let a=mesh(b,new T.DodecahedronGeometry(.37+rand()*.39,0),[0xdb6988,0xff94ac,0xb54571,0xef84aa][i%4],u,y,rand()*1.45-.8);a.scale.set(1.16,.77,1);a.rotation.y=i}
 lantern(b,1.34,2,0,1);lantern(b,2.3,2.22,0,.72)
}
let water,duck,steam=[],flakes=[],circles=[],npc;
function buildSpring(g){
 world.background=skyTex;
 box(g,0,-.17,0,35,.25,19,0x664347);



 for(let i=-23;i<23;i++)box(g,i*.56,-.09,0,.55,.12,23,i%3===0?0xac6948:0x97543d);
 for(let i=-16;i<17;i++)box(g,i*.58,.45,-8.55,.53,.99,.2,wood);
 box(g,0,1,-8.55,20,.13,.32,dark);
 for(let i=0;i<25;i++)pine(g,rand()*20-10,-9-rand()*2,.55+rand()*.43);
 tree(g,-5.36,-7.31,1.53);inn(g);for(const sign of [-1,1])for(let j=0;j<6;j++)pine(g,12.5*sign,-5+j*2.2,1.29);
 let waterMat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 uniform float time;varying vec3 pos;
 void main(){vec2 p=pos.xy;float t=time*.65;
 float a=sin(p.y*15.+sin(p.x*7.+t)+sin(p.x*3.+p.y*4.-t)+t);
 float b=sin(p.y*23.+cos(p.x*3.+t)*3.-t);
 float c=sin(p.x*5.+p.y*6.+t)+sin(p.x*3.-p.y*13.-t);
 float r=length(p);vec3 col=mix(vec3(.10,.51,.60),vec3(.36,.84,.80),smoothstep(0.,5.,r));
 col+=.032*(a+b+c)+.15*smoothstep(1.64,2.,a+b);
 col+=vec3(.53,.25,.09)*smoothstep(.58,2.2,a+b)*(1.-smoothstep(.05,1.1,abs(abs(p.x+.35)-2.6+.22*c)));
 col+=vec3(.22,.18,.13)*smoothstep(4.25,4.54,r+.035*c);
 gl_FragColor=vec4(col,1.);}`});
 water=mesh(g,new T.CircleGeometry(4.48,96),waterMat,0,.004,0);water.rotation.x=-pi/2;water.scale.y=.75;
 for(let i=0;i<38;i++){let a=2*pi*i/38,x=4.54*cos(a),z=3.42*sin(a);
 let o=mesh(g,new T.DodecahedronGeometry(.53,0),[0x635870,0x736775,0x474959,0x817d86][i%4],x,.06,z);o.rotation.y=-a;o.rotation.x=.13;o.scale.set(.88,.15+rand()*.08,.94);
 shadow(g,x,z,1.8,1.6);

 }
 for(let side of [-1,1]){let x=side*3.45,z=-6.05;
 cyl(g,x,.43,z,.31,.45,.94,dark,6);cyl(g,x,1.07,z,.27,.27,.54,flat(0xffdc83),6);
 for(let i=0;i<4;i++)box(g,x+.194*(i%2?1:-1),1.07,z+(i<2?.194:-.194),.043,.53,.043,dark);
 cyl(g,x,1.48,z,.095,.56,.32,0x44415a,6);ball(g,x,1.7,z,.078,.108,.078,0x383448);mist(g,x,1.08,z+.27,1.65,1.65,0xffb343,.43)}
 duck=group(g,1.5,0,.62);duck.rotation.y=-.76;
 ball(duck,0,.13,0,.235,.185,.32,0xffae0b);ball(duck,0,.34,.15,.19,.19,.19,0xffbe13);ball(duck,0,.3,.335,.113,.05,.104,0xff5b12);
 for(let s of [-1,1]){ball(duck,s*.124,.37,.29,.025,.029,.023,0x352023);ball(duck,s*.19,.14,0,.08,.1,.16,0xff950a)}
 for(let i=0;i<3;i++)circles.push(ring(g,0,.017,0,1,.009,new T.MeshBasicMaterial({color:0xc9ffff,transparent:true})));
 for(let i=0;i<28;i++){let petal=ball(g,rand()*6-3,.015,rand()*4-2,.071,.009,.034,flat(0xffb4c6));petal.rotation.y=i*6.48}
}
function pine(g,x,z,s){for(let i=0;i<3;i++)cyl(g,x,(1.15+i*.63)*s,z,0,(1.1-i*.22)*s,1.91*s,0x273d55,8)}
function indoor(g,k){
 const ice=k==='ice',sand=k==='sand';
 world.background=ice?skyTex:new T.Color(sand?0xefaa79:0x542436);
 const timber=0xb96634;
 for(let i=-20;i<=20;i++){
 box(g,i*.55,-.107,0,.546,.208,25,ice?(i%2?0xc0e6fb:0xb6dff6):sand?(i%2?0xd49c6c:0xe2ad76):i%2?0xd78b4a:0xe4a469);
 if(!ice)box(g,i*.55,4,-8.25,.54,8.1,.2,sand?0xcb8053:i%3?0xbd7042:0xb86331)
 }
 for(let s of [-1,1]){
 box(g,12*s,3.5,0,.26,7.1,22,ice?0x92d4f7:sand?0xbc6448:wood);
 let l=new T.PointLight(ice?0x69eeff:sand?0xffb657:0xff8638,24,9);l.position.set(3.9*s,2.9,-5.65);g.add(l)
 }
 if(ice){
 for(let i=-15;i<=15;i++)pine(g,i*.76,-9-rand()*2,1+rand()*.7);
 for(let j=0;j<3;j++)for(let i=-9;i<=9;i++){
 const x=i*1.16+.51*(j%2);
 box(g,x,.32+j*.655,-7.25,1.125,.625,.84,j%2?0x84c3ed:0xa0d3f1);
 if(j===2)ball(g,x,1.98,-7.25,.81,.23,.61,0xeaffff)
 }
 for(let i=0;i<30;i++){
 const x=(i%2?1:-1)*(3.7+rand()*5),h=.64+rand()*3.46;
 cyl(g,x,h*.5,-6.35+rand()*.63,.04,.46,h,[0x4195cc,0x8acfff,0x6cdee9][i%3],5).rotation.z=.33*rand()-.18}
 for(const s of [-1,1]){
 for(let i=0;i<14;i++){let z=-4+i*.9;ball(g,11.6*s,.43,z,.91,.8,.84,0xe1fcff);if(i%4===0)pine(g,11.6*s,z,1.13)}
 }
 let snow=group(g,-2.52,0,-6.1);snow.scale.setScalar(1.26);
 roomTarget=snow;
 ball(snow,0,.54,0,.68,.65,.61,0xe6fbff);ball(snow,0,1.43,0,.51,.5,.5,0xe6fbff);
 ring(snow,0,1.086,0,.416,.104,0xd3314a);
 for(let i of [-1,1])ball(snow,.17*i,1.48,.476,.05,.059,.052,0x162944);
 cyl(snow,0,1.38,.58,.008,.085,.35,0xff6a13).rotation.x=pi/2;
 cyl(snow,0,1.916,0,.34,.448,.33,0x20708d);ball(snow,0,2.14,0,.135,.135,.135,0xffffff);
 for(let i=0;i<4;i++)ring(g,1.25,.012,1.2,2.8+i*.09,.026,0x84c3e2)
 }else if(sand){
 const bed=box(g,0,0,0,10,.027,6.4,0xf1b66e);
 for(const s of [-1,1]){
 box(g,0,.02,3.22*s,10.2,.06,.13,wood);box(g,5.04*s,.02,0,.13,.06,6.4,wood);
 for(let i=0;i<2;i++){
 let chair=group(g,11.35*s,0,-2+i*5);chair.rotation.y=-s*.6;
 box(chair,0,.26,0,1.1,.3,2.5,wood);
 box(chair,0,.493,0,1.06,.17,2.46,0xffe1ab);box(chair,0,.827,-.98,1,.2,.97,0xe98754).rotation.x=.75}
 let plant=group(g,s*5.92,0,-6.66);
 cyl(plant,0,.55,0,.67,.42,1.1,0x994034);
 for(let i=0;i<13;i++){let f=group(plant,0,1,0);f.rotation.y=i*2.39;ball(f,.5,.72,0,.234,1.35,.12,i%2?0x437558:0x639a58).rotation.z=-.37-i%4*.15}
 }
 for(let i=0;i<140;i++)ball(g,rand()*9.7-4.85,.016,rand()*6.1-3,.05,.008,.024,i%2?0xba8041:0xffdf98);
 let umbrella=group(g,3.12,0,-6.42);
 cyl(umbrella,0,1.46,0,.06,.07,2.92,wood);
 for(let i=0;i<12;i++)mesh(umbrella,new T.CylinderGeometry(.04,2,.82,3,1,false,i*pi/6,pi/6),i%2?0xfe9053:0xffeeb3,0,2.88,0);
 for(let i=0;i<3;i++){let x=-3.5+i*2.9;
 box(g,x,.31,-6.84,2.51,.6,1.5,0xab4f36);
 box(g,x,.655,-6.84,2.48,.183,1.44,0xffd6a1);
 ball(g,x-.72,.85,-6.84,.44,.18,.54,0xf59357)}
 for(let i=-3;i<=3;i++){box(g,2.7*i,4.8,-7.88,2.68,1,.38,i%2?0xc14935:0xffce85)}
 for(let i=0;i<3;i++){let disk=ring(g,-1.72,2.97,-8.03,1.2+i*.16,.061,0xffbd52);disk.rotation.x=0}
 mesh(g,new T.CircleGeometry(1.17,48),flat(0xffdc7e),-1.72,2.97,-8.02)
 }else{
 for(let i=0;i<3;i++){
 let z=-7.68+i*.785,y=1.2-i*.4;
 box(g,0,y/2,z,17.6,y,.774,wood);
 for(let j=-1;j<=1;j++)box(g,0,y,z+.25*j,17.65,.09,.236,0xe2a360)}
 for(let i of [-1,1]){
 lantern(g,i*3.61,3.55,-7.65,1.51);
 for(let j=0;j<2;j++){box(g,i*(11.15+j*.6),.225+j*.22,0,.59,.45+.44*j,13.3,timber)}
 for(let j=0;j<4;j++){box(g,i*11.15,.44+j*.127,1.66,.66,.144,1,j%2?0xffedd2:0xffad81)}
 }
 const stove=group(g,-3.36,0,-6.23);
 roomTarget=stove;
 cyl(stove,0,.726,0,.841,.695,1.45,0x4a2832);
 for(let i=0;i<5;i++)ring(stove,0,.28+i*.273,0,.745+i*.03,.038,0xdb955c);
 for(let i=0;i<21;i++)ball(stove,sin(i)*rand()*.53,1.485+rand()*.34,cos(i)*.553,.263,.225,.287,i%4?0x5b4548:0xff5225);
 const face=mesh(g,new T.CircleGeometry(.86,36),flat(0xffdf9d),0,3.07,-7.99);
 ring(g,0,3.07,-7.94,.86,.08,wood).rotation.x=0;
 for(let i=0;i<12;i++)box(g,.69*sin(i*pi/6),3.07+.69*cos(i*pi/6),-7.93,.037,.145,.02,wood).rotation.z=-i*pi/6;
 line(g,[[0,3.07,-7.89],[.28,3.29,-7.89],[.45,3.48,-7.89]],.033,0xac2420);
 for(let i=0;i<3;i++){cyl(g,3+i,1.56,-7.3,.42,.32,.74,wood);ring(g,3+i,1.81,-7.3,.425,.04,0xffbc57)}
 }
}
let shade,burial,roomTarget,roomBurst,projectile;
const paths=[
 ['spring',0,-9,'露天温泉',0x288b81],['sauna',-11,0,'桑拿房',0xbf5335],
 ['ice',11,0,'冰雪房',0x417ab0],['sand',0,9,'沙浴房',0xb5813f]
];
const gates=[];
function gateway(g,id,x,z,title,color){
 const a=group(g,x,0,z);
 a.userData.dest=id;gates.push(a);
 for(const side of [-1,1]){
  cyl(a,side*1.56,1.48,0,.11,.15,3,wood);
  lantern(a,side*1.55,2.06,.31,.95)
 }
 box(a,0,2.96,0,4.04,.23,.63,dark);
 box(a,0,3.12,0,4.3,.13,.78,color);
 box(a,0,2.44,0,2.55,.92,.19,color);
 const label=texture(512,176,q=>{
  q.strokeStyle='#ffe3a2';q.lineWidth=5;q.strokeRect(9,9,494,158);
  q.textAlign='center';q.fillStyle='#fff6cf';q.font='bold 93px Microsoft YaHei';q.fillText(title,256,121)
 });
 mesh(a,new T.PlaneGeometry(2.54,.9),new T.MeshBasicMaterial({map:label,transparent:true}),0,2.45,.105);
 ring(a,0,.031,0,1.34,.045,flat(0xffdc8d));
 shadow(a,0,0,5,2.5);
}
function buildPlaza(g){
 world.background=skyTex;
 box(g,0,-.22,0,52,.3,46,0x457569);
 const tiles=texture(1024,1024,q=>{
  q.fillStyle='#776776';q.fillRect(0,0,1024,1024);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   q.fillStyle=['#ceb3a4','#bd9fa1','#c7a9a2','#b8a1a4'][Math.floor(rand()*4)];
   q.fillRect(i*64,j*64,62,62)
  }
 });
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.repeat.set(2,2);
 const floor=mesh(g,new T.PlaneGeometry(29,24),new T.MeshStandardMaterial({map:tiles}),0,-.045,0);
 floor.rotation.x=-pi/2;
 for(const [id,x,z,title,color] of paths){
  const road=group(g);road.rotation.y=Math.atan2(x,z);
  for(let i=3;i<=Math.hypot(x,z)+1;i++){
   box(road,0,-.032,i,3,.065,.96,i%2?0xe1bb8a:0xeac698);
   for(const side of [-1,1]){
    box(road,side*1.53,.002,i,.074,.038,1,color);
    if(i%3===0){
     cyl(road,side*1.8,.18,i,.14,.21,.36,dark);
     ball(road,side*1.8,.42,i,.14,.19,.14,flat(0xffde87))
    }
   }
  }
  gateway(g,id,x,z,title,color)
 }
 cyl(g,0,-.04,0,3.6,3.6,.1,0xa46959,72);
 for(const r of [2.85,3.36,3.57])ring(g,0,.018,0,r,.027,flat(0xffd892));
 for(let i=0;i<16;i++)ball(g,3.1*sin(i*pi/8),.018,3.1*cos(i*pi/8),.06,.012,.12,0xffcd75).rotation.y=i*pi/8;
 for(const s of [-1,1]){
  tree(g,6*s,-7.9,1.37);
  tree(g,13.8*s,6,.95);
  for(let j=-6;j<=6;j++)pine(g,15*s,j*2.1,1.1+rand()*.7);
  for(let j=0;j<2;j++){
   const bed=group(g,6*s,0,j?5:-4);
   cyl(bed,0,.08,0,1.68,1.77,.21,0x885044,32);
   cyl(bed,0,.19,0,1.58,1.58,.08,0x588472,32);
   for(let i=0;i<30;i++){
    const a=i*2.4,r=Math.sqrt(i)*.26;
    ball(bed,r*sin(a),.29+rand()*.15,r*cos(a),.24,.21,.25,[0xffb376,0xff7e85,0xfde8b4,0x6bad77][i%4])
   }
  }
 }
 for(let i=-10;i<=10;i++)pine(g,i*1.5,-13-rand()*2,1.1+rand()*.7);
 line(g,[[-8,5.7,-8],[0,3.8,-8],[8,5.7,-8]],.026,dark);
 for(let i=-5;i<=5;i++)lantern(g,1.32*i,3.4+i*i*.052,-8,.78);
 for(let i=0;i<60;i++)ball(g,rand()*16-8,.026,rand()*13-6,.084,.012,.042,flat(0xffc0c3)).rotation.y=i;
}
function buildScene(k){
 dispose(room);seed=914;steam=[];flakes=[];circles=[];water=duck=null;
 roomTarget=null;roomBurst=null;
 gates.length=0;
 if(k==='plaza')buildPlaza(room);
 else{
  if(k==='spring')buildSpring(room);else indoor(room,k);
  gateway(room,'plaza',0,7.6,'回广场',0x674963)
 }
 if(roomTarget){
  roomBurst=group(room);roomBurst.visible=false;
  for(let i=0;i<24;i++){
   if(k==='ice')ball(roomBurst,0,0,0,.05,.05,.05,flat(0xffffff));
   else mist(roomBurst,0,0,0,1.8,1.4,0xfff6de,.5)
  }
  projectile=ball(room,0,0,0,.16,.16,.16,k==='ice'?0xf5ffff:0x72ccff);
  projectile.visible=false
 }
 shade=shadow(room,0,0,2.6,1.8,.025);burial=group(room);
 for(let i=0;i<12;i++)ball(burial,.6*cos(i*.524),.06,.64*sin(i*.524),.36,.18+rand()*.13,.36,0xdfaa64);
 for(let i=0;i<15;i++)steam.push(mist(room,rand()*7-3.5,0,-.6-rand()*1.8,1.7,1.45,0xfff7ee,.28));
 for(let i=0;i<32;i++)flakes.push(ball(room,rand()*14-7,rand()*4,rand()*10-5,.034,.018,.015,flat(k==='spring'||k==='plaza'?0xffb4c5:0xffffff)));
}

