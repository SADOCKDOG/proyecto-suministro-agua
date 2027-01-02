/* Visor 3D de la finca: «Demo» (los 8 escenarios) y «Recorrer zonas» (los 28 equipos).
   Sin librerías: WebGL 2 directo. Usa los escenarios de equipos.html (window.esquemaCompleto)
   para que el esquema plano y el 3D cuenten siempre lo mismo. */
(()=>{
'use strict';
const raiz=document.getElementById('v3d');
if(!raiz||!window.esquemaCompleto)return;
const DATOS='assets/esquema-3d-datos.js';
const {ESC,WEB}=window.esquemaCompleto;
const q=s=>raiz.querySelector(s),master=document.getElementById('master');
const lienzo=q('canvas'),caja=q('.v3-vista'),capaRot=q('.v3-rot'),aviso=q('.v3-aviso'),panel=q('.v3-panel'),estadoCarga=q('.v3-carga');
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Escenarios: los 8 de la página y uno extra para la boya y el rebosadero ---------- */
const ESCENAS=[...ESC,{n:'Extra: boya del 96 % y rebosadero',
 x:'Ninguno de los 8 escenarios llega a este punto. Si fallara el corte normal del 92 %, la boya abriría su contacto al 96 % y la sonda lo comunicaría por radio. Por encima del 98 %, el agua saldría por el rebosadero.',
 f:()=>({n:99,bat:95,kw:'0,4',pf:'—',v:231,gen:1,b1:0,p2:0,casa:1,rad:1,man:'AUTO',hz:0,fuga:0,aliv:0,reb:1,av:'Nivel por encima del 98 %: evacúa el rebosadero'})}];
const DUR=7.5;
/* Narración: [hasta qué punto del escenario llega (0–1), texto, equipos que intervienen] */
const NARRA=[
 [[.25,'La batería está al 92 por ciento y Home Assistant autoriza el bombeo. El inversor Deye alimenta las bombas desde su salida LOAD, en un circuito propio. El protector vigila que la tensión sea correcta.',['S1','S2']],
  [.5,'El diferencial 1 y el contactor K1 alimentan la Bomba 1. El contactor K2 queda bloqueado para que no trabajen las dos a la vez.',['S3','S6','B1']],
  [.75,'El agua abre su antirretorno, llega a la Te de unión y sube al depósito pasando por el contador. El segundo antirretorno evita que vuelva hacia el Pozo 2.',['B2','B4','D3']],
  [1,'La sonda envía por radio el nivel y los litros a la antena del tejado, y la central lo recibe todo sin depender de la nube.',['D1','S9','S8']]],
 [[.25,'Ahora le toca al Pozo 2. La central cambia el turno: el Shelly Pro 2 activa el contactor K2, y K1 queda bloqueado.',['S8','S5','S6']],
  [.5,'Los 230 voltios pasan por el diferencial 2 y viajan por el cable enterrado, dentro del tubo corrugado rojo, hasta el variador.',['S3','Z2','Z3','P1']],
  [.75,'El variador arranca la bomba poco a poco, para evitar golpes. El agua pasa su antirretorno y recorre los 188 metros de tubería nueva, junto a la arqueta.',['P1','P2','P3','Z1']],
  [1,'En la unión atraviesa el filtro y abre el segundo antirretorno. Desde ahí sube al depósito por la tubería compartida.',['B4','D3']]],
 [[.18,'El nivel del agua baja en el pozo de la Bomba 1, y la bomba empieza a trabajar en vacío.',['B1']],
  [.375,'El medidor EM-50 lo nota, porque caen la potencia y el coseno de fi, y se corta el contactor K1. Ese pozo descansa 3 horas.',['S4','S6']],
  [.7,'La central da el relevo al Pozo 2. Se cierra el contactor K2 y el variador arranca la segunda bomba.',['S8','S6','P1','P2']],
  [1,'El agua llega ahora por la zanja hasta la unión, y el depósito sigue llenándose.',['Z1','B4']]],
 [[.345,'El Pozo 2 está terminando de llenar el depósito, que se acerca al 92 por ciento.',['P2','D3']],
  [.55,'La sonda mide el nivel y lo envía por radio. La boya del 96 por ciento queda como respaldo, por si falla el corte normal.',['D1','D2','S9']],
  [.8,'Home Assistant abre el Shelly Pro 2, la bomba se para y llega un aviso al móvil.',['S8','S5']],
  [1,'La casa sigue teniendo agua, porque baja del depósito por su propio peso.',[]]],
 [[.25,'En la casa se encienden aparatos potentes y el consumo total pasa de 5,3 kilovatios. El medidor EM-50 lo detecta.',['S4']],
  [.495,'La bomba queda en pausa para dar prioridad a la vivienda.',['S5','S6']],
  [.75,'Más tarde la batería baja del 80 por ciento. Home Assistant lo lee y mantiene paradas las bombas, para guardar energía para la noche.',['S1','S8']],
  [1,'El control sigue vivo las 24 horas, en su propio circuito. La central, los Shelly y el receptor de radio no se apagan.',['S3','S4','S5','S8','S9']]],
 [[.3,'La Bomba 1 tiene una fuga a tierra, y salta su diferencial, el número 1.',['B1','S3']],
  [.65,'Cada pozo tiene su propio diferencial. El número 2 sigue conectado y el Pozo 2 puede trabajar.',['S3','S6','P1']],
  [1,'El agua llega por la zanja, y la finca sigue abastecida mientras se repara la Bomba 1.',['P2','Z1','B4']]],
 [[.35,'El Pozo 2 está bombeando, y una obstrucción hace subir la presión en la unión.',['P2','B4']],
  [.7,'Al llegar a 8 bares, la válvula de seguridad suelta agua. Está pensada para proteger la tubería antigua.',['B5']],
  [1,'A su lado, la ventosa expulsa el aire y amortigua los golpes de ariete. Los manómetros permiten comprobar la presión.',['B5','B3','P4']]],
 [[.3,'Si fallara la informática, se puede usar el conmutador manual. Aquí está en la posición de la Bomba 1.',['S7']],
  [.65,'La orden pasa por el bloqueo de los contactores, y la Bomba 1 sube agua al depósito.',['S6','B1','D3']],
  [1,'Atención: en manual, nada para la bomba si el pozo se seca o el depósito se llena. Hay que vigilarla.',['S7','B1']]],
 [[.5,'Si fallara el corte normal, la boya del 96 por ciento avisaría por medio de la sonda.',['D2','D1']],
  [1,'Por encima del 98 por ciento, el agua sale al exterior por el rebosadero.',['D4']]]
];
// Las mismas condiciones que showFl() en el esquema plano
const activos=v=>{const sube=!!(v.b1||v.p2),auto=v.man==='AUTO';return{
 grav:v.casa,agB1:v.b1,agP2:v.p2,agSub:sube&&!v.aliv,aliv:v.aliv,reb:v.reb,
 genC:v.gen,gen1:v.gen&&v.b1&&!v.fuga,gen2:v.gen&&v.p2,
 casa:1,ctrl:1,mK1:v.b1&&auto,mK2:v.p2&&auto,mMan:v.man&&!auto,
 sol:!v.noche,rs:1,lan:1,pul:sube,boya:v.n>=95,coax:v.rad,radio:v.rad}};
const COLOR={agua:'#5fd0ff',grav:'#b9e6fa',gen:'#ff7a2a',ctrl:'#16a8f5',mor:'#9b5cf0',ok:'#22b85f',sol:'#ffc02e',err:'#f03e3e'};
const VEL={agua:1100,grav:800,gen:2200,ctrl:800,mor:800,ok:700,sol:800,err:700};

/* ---------- Estado ---------- */
let D=null,gl=null,modo='demo',capa='all',t=0,marcha=!quieto,zona=0,equipo=-1,visible=false,cargando=false,ultimo=0,sucio=true,prevEsc=-1;
const INICIO={c:[100,-1500,1950],az:8,el:14,d:25500};
const cam={c:[...INICIO.c],az:INICIO.az,el:INICIO.el,d:INICIO.d};let meta=null;

/* ---------- Matrices ---------- */
const resta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],esc=(a,k)=>a.map(v=>v*k),suma=(a,b)=>a.map((v,i)=>v+b[i]);
const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],punto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norma=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const FOV=30*Math.PI/180;
function base(){
 const a=cam.az*Math.PI/180,e=cam.el*Math.PI/180;
 const atras=[Math.sin(a)*Math.cos(e),-Math.cos(a)*Math.cos(e),Math.sin(e)];
 const der=norma(cruz([0,0,1],atras)),arr=cruz(atras,der);
 return{atras,der,arr,ojo:suma(cam.c,esc(atras,cam.d))};
}
function matriz(){
 const{atras,der,arr,ojo}=base(),asp=caja.clientWidth/caja.clientHeight||1.6;
 // en pantallas estrechas se abre el campo para que quepa todo el ancho
 const f=1/Math.tan(FOV/2)*Math.min(1,asp/1.6),n=Math.max(60,cam.d*.04),l=cam.d+40000;
 const X=esc(der,f/asp),Y=esc(arr,f),A=(l+n)/(n-l),B=2*l*n/(n-l),tr=[punto(der,ojo),punto(arr,ojo),punto(atras,ojo)];
 return[X[0],Y[0],A*atras[0],-atras[0],X[1],Y[1],A*atras[1],-atras[1],X[2],Y[2],A*atras[2],-atras[2],
  -tr[0]*f/asp,-tr[1]*f,-A*tr[2]+B,tr[2]];
}

/* ---------- WebGL ---------- */
const VS=`#version 300 es
in vec3 p;in vec4 nc;uniform mat4 m;uniform vec2 agua;uniform vec3 pal[64];out vec3 n,c;
void main(){vec3 q=p;q.z=agua.x+(q.z-agua.x)*agua.y;gl_Position=m*vec4(q,1.);n=nc.xyz;c=pal[int(nc.w+.5)];}`;
const FS=`#version 300 es
precision mediump float;in vec3 n,c;uniform vec4 tinte;uniform float op;uniform vec3 ojo;out vec4 o;
void main(){vec3 N=normalize(n);float l=.62+.34*max(dot(N,normalize(vec3(-.35,-.75,.9))),0.)+.1*N.z;
vec3 k=mix(c,tinte.rgb,tinte.a);o=vec4(k*l*op,op);}`;
const VF=`#version 300 es
in vec4 p;in vec3 n;uniform mat4 m;out float s;out vec3 N;void main(){gl_Position=m*vec4(p.xyz,1.);s=p.w;N=n;}`;
const FF=`#version 300 es
precision highp float;in float s;in vec3 N;uniform vec3 c;uniform float fase,paso,radio;out vec4 o;
void main(){float u=fract((s-fase)/paso);if(radio>.5&&u>.55)discard;
float b=smoothstep(.0,.12,u)*(1.-smoothstep(.45,.6,u));float l=.8+.2*normalize(N).z;
o=vec4(mix(c*.72,mix(c,vec3(1.),.55),b)*l,1.);}`;
let pM,pF,vaoM,vaoF,uM={},uF={},rangos={};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function programa(v,f,attrs){
 const p=gl.createProgram();
 for(const[tipo,src]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(tipo);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
 attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 return p;
}
const bufer=(tipo,d)=>{const b=gl.createBuffer();gl.bindBuffer(tipo,b);gl.bufferData(tipo,d,gl.STATIC_DRAW)};

function tubo(pts,diam,out,idx){ // un cilindro por tramo, con un poco de solape en los codos
 const r=diam/2,L=8;let s=0;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],v=resta(b,a),l=Math.hypot(...v);if(!l)continue;const u=esc(v,1/l);
  const e1=norma(cruz(u,Math.abs(u[2])>.9?[1,0,0]:[0,0,1])),e2=cruz(u,e1),b0=out.length/7;
  for(const[c,k,sg]of[[a,0,-1],[b,l,1]])for(let j=0;j<L;j++){const w=j/L*2*Math.PI,n=suma(esc(e1,Math.cos(w)),esc(e2,Math.sin(w)));
   out.push(...suma(suma(c,esc(u,sg*r*.8)),esc(n,r)),s+k+sg*r*.8,...n)}
  for(let j=0;j<L;j++){const k=(j+1)%L;idx.push(b0+j,b0+k,b0+L+j,b0+k,b0+L+k,b0+L+j)}
  s+=l;
 }
}
async function prepararGL(){
 const bin=Uint8Array.from(atob(D.malla),c=>c.charCodeAt(0));
 const raw=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 delete D.malla;
 const{nv,ni}=D,dI=new Int32Array(raw,0,ni),dP=new Int16Array(raw,ni*4,nv*3),dN=new Int8Array(raw,ni*4+nv*6,nv*4);
 const I=new Uint32Array(ni);for(let i=0,a=0;i<ni;i++)I[i]=a+=dI[i];
 const V=new ArrayBuffer(nv*12),vp=new Int16Array(V),vn=new Int8Array(V);
 for(let r=0;r<3;r++)for(let v=0,a=0;v<nv;v++)vp[v*6+r]=a+=dP[r*nv+v];
 for(let r=0;r<4;r++)for(let v=0;v<nv;v++)vn[v*12+8+r]=dN[r*nv+v];
 pM=programa(VS,FS,['p','nc']);pF=programa(VF,FF,['p','n']);
 for(const n of['m','agua','pal','tinte','op'])uM[n]=gl.getUniformLocation(pM,n);
 for(const n of['m','c','fase','paso','radio'])uF[n]=gl.getUniformLocation(pF,n);
 vaoM=gl.createVertexArray();gl.bindVertexArray(vaoM);bufer(gl.ARRAY_BUFFER,V);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,12,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,false,12,8);
 bufer(gl.ELEMENT_ARRAY_BUFFER,I);
 const out=[],idx=[];
 for(const[k,[,,d,tramos]]of Object.entries(D.flujos)){const a=idx.length;tramos.forEach(p=>tubo(p,d,out,idx));rangos[k]=[a,idx.length-a]}
 vaoF=gl.createVertexArray();gl.bindVertexArray(vaoF);bufer(gl.ARRAY_BUFFER,new Float32Array(out));
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,28,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,16);
 bufer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx));gl.bindVertexArray(null);
 const pal=new Float32Array(64*3);D.pal.forEach((h,i)=>pal.set(hex(h),i*3));
 gl.useProgram(pM);gl.uniform3fv(uM.pal,pal);
}

/* ---------- Dibujo ---------- */
const escena=()=>{const i=Math.min(ESCENAS.length-1,Math.floor(t/DUR));return{i,v:ESCENAS[i].f((t-i*DUR)/DUR)}};
function dibujar(seg){
 const w=Math.round(caja.clientWidth*Math.min(2,devicePixelRatio)),h=Math.round(caja.clientHeight*Math.min(2,devicePixelRatio));
 if(!w||!h)return;
 if(lienzo.width!==w||lienzo.height!==h){lienzo.width=w;lienzo.height=h}
 const M=matriz(),{v}=escena(),demo=modo==='demo',z=D.zonas[zona];
 const oculto=new Set(demo?[]:z.ocultar),tenue=new Set(demo?[]:z.tenue),sel=!demo&&equipo>=0?z.e[equipo].p:null;
 gl.viewport(0,0,w,h);gl.clearColor(.91,.945,.953,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(pM);gl.uniformMatrix4fv(uM.m,false,M);gl.bindVertexArray(vaoM);
 const pieza=([n,a,c],op)=>{
  let T=[0,0,0,0];
  if(demo){
   if(n==='b1_bomba')T=v.fuga||v.seco1?[.94,.24,.24,.8]:v.b1?[.13,.72,.37,.75]:T;
   if(n==='p2_bomba'&&v.p2)T=[.13,.72,.37,.75];
   if(frase&&marca.has(n))T=[1,.55,.1,.38+.2*Math.sin(seg*5)];
  }else if(n===sel)T=[1,.55,.1,.34+.16*Math.sin(seg*4)];
  gl.uniform4fv(uM.tinte,T);gl.uniform1f(uM.op,op);
  // el agua del depósito sube y baja desde su fondo
  gl.uniform2f(uM.agua,D.box.agua_deposito[2],n==='agua_deposito'?(demo?v.n:82)/82:1);
  gl.drawElements(gl.TRIANGLES,c,gl.UNSIGNED_INT,a*4);
 };
 for(const p of D.parts)if(!oculto.has(p[0])&&!tenue.has(p[0]))pieza(p,1);
 if(demo){
  const on=activos(v);gl.useProgram(pF);gl.uniformMatrix4fv(uF.m,false,M);gl.bindVertexArray(vaoF);
  for(const[k,[grupo,col]]of Object.entries(D.flujos)){
   if(!on[k]||(capa!=='all'&&capa!==(grupo)))continue;
   const radio=k==='radio',d=D.flujos[k][2];
   gl.uniform3fv(uF.c,hex(COLOR[col]));gl.uniform1f(uF.paso,radio?900:Math.max(260,d*4));gl.uniform1f(uF.radio,radio?1:0);
   gl.uniform1f(uF.fase,(seg*(radio?3200:VEL[col]))%(1e6));
   gl.drawElements(gl.TRIANGLES,rangos[k][1],gl.UNSIGNED_INT,rangos[k][0]*4);
  }
 }
 if(tenue.size){gl.useProgram(pM);gl.bindVertexArray(vaoM);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  for(const p of D.parts)if(tenue.has(p[0]))pieza(p,.16);
  gl.depthMask(true);gl.disable(gl.BLEND)}
 colocarRotulos(M);
}

/* ---------- Rótulos sobre el dibujo ---------- */
let rotulos=[];
function ponerRotulos(){
 const z=D.zonas[zona];
 const lista=modo==='demo'&&frase?NARRA[frase.i][frase.k][2].map(id=>({at:EQ3[id].at,txt:id,ir:EQ3[id].ir,cl:'sel'})):modo==='demo'?D.zonas.map((a,i)=>({at:i===1?[-3500,-5600,250]:a.at,txt:caja.clientWidth<620?a.n.split(':')[0]:a.n,ir:`z${i}`,cl:'zona'}))
  :z.e.map((e,i)=>({at:e.at,txt:i===equipo?`${e.id} · ${e.n}`:e.id,ir:`e${i}`,cl:i===equipo?'sel':''}));
 capaRot.replaceChildren(...(rotulos=lista.map(r=>{const b=document.createElement('button');b.type='button';b.textContent=r.txt;b.className=r.cl;b.dataset.ir=r.ir;
  if(modo==='demo')b.title=frase?`Ver ${r.txt} de cerca`:'Recorrer esta zona';else b.setAttribute('aria-label',`${z.e[+r.ir.slice(1)].id}: ${z.e[+r.ir.slice(1)].n}`);
  r.b=b;return r})).map(r=>r.b));
 for(const r of rotulos)r.m=r.b.offsetWidth/2+4; // medio ancho, para que no se salgan del dibujo
}
function colocarRotulos(M){
 const w=caja.clientWidth,h=caja.clientHeight;
 for(const r of rotulos){const[x,y,z]=r.at,k=M[3]*x+M[7]*y+M[11]*z+M[15],px=((M[0]*x+M[4]*y+M[8]*z+M[12])/k+1)*w/2,py=(1-(M[1]*x+M[5]*y+M[9]*z+M[13])/k)*h/2;
  const ve=k>0&&px>0&&px<w&&py>12&&py<h;r.b.style.visibility=ve?'visible':'hidden';
  if(ve)r.b.style.transform=`translate(${Math.max(r.m,Math.min(w-r.m,px)).toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`}
}

/* ---------- Cámara ---------- */
function volar(d){meta={de:{...cam,c:[...cam.c]},a:{...cam,...d},t:quieto?1:0};sucio=true}
function encuadrar(piezas,az,el,min){
 const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
 for(const p of piezas){const x=D.box[p];if(x)for(let i=0;i<3;i++){b[i]=Math.min(b[i],x[i]);b[i+3]=Math.max(b[i+3],x[i+3])}}
 const r=Math.max(min,Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])/2);
 volar({c:[0,1,2].map(i=>(b[i]+b[i+3])/2),d:r/Math.sin(FOV/2)*.95,az,el});
}
const angulos=l=>[Math.atan2(l[0],-l[1])*180/Math.PI,Math.atan2(l[2],Math.hypot(l[0],l[1]))*180/Math.PI];
function vistaInicial(){
 if(modo==='demo')capa==='ctrl'?encuadrar(['cuadro','s1_deye','vivienda_load'],4,5,2300):volar({...INICIO,c:[...INICIO.c]});
 else verZona(zona,equipo);
}
function verZona(i,e=-1){
 zona=(i+D.zonas.length)%D.zonas.length;equipo=e;const z=D.zonas[zona],[az,el]=angulos(z.look);
 // la zanja mide varios metros: sus piezas se ven mejor con la zona entera
 if(e<0)encuadrar(z.piezas,az,el,1500);else encuadrar([z.e[e].p],az,el,zona===1?3000:900);
 ponerRotulos();pintarPanel();
}

/* ---------- Voz ---------- */
let voz=false,frase=null,marca=new Set(),EQ3={};
const hay='speechSynthesis'in window,barra=q('.v3-barra'),bVoz=q('[data-v3=voz]'),avVoz=q('.v3-avoz');
// voz preferida: Microsoft Manuel Online (Natural) - Spanish (Cuba); si el navegador no la tiene, otra masculina en español
const PREFERIDA=/manuel/i;
const HOMBRE=/(^|[^a-záéíóúñ])(manuel|pablo|[aá]lvaro|jorge|diego|enrique|carlos|juan|ra[uú]l|dar[ií]o|arnau|el[ií]as|sa[uú]l|teo|gerardo|alonso|tom[aá]s|lorenzo|emilio|gonzalo|male|hombre|masculin[ao])(?![a-záéíóúñ])/i;
function elegirVoz(){
 const es=speechSynthesis.getVoices().filter(v=>/^es\b/i.test(v.lang.replace('_','-')));
 const nota=v=>(PREFERIDA.test(v.name)?20:0)+(HOMBRE.test(v.name)?10:0)+(/^es[-_]ES/i.test(v.lang)?4:0)+(/natural|neural|premium|enhanced|mejorad/i.test(v.name)?2:0);
 return es.sort((a,b)=>nota(b)-nota(a))[0]||null;
}
if(hay)speechSynthesis.getVoices(); // algunos navegadores cargan la lista la primera vez que se pide
function callar(){const habia=frase;frase=null;marca=new Set();if(hay)speechSynthesis.cancel();if(habia&&D){if(modo==='demo')ponerRotulos();pintarBarra()}}
function decir(i,k){
 if(hay&&(speechSynthesis.speaking||speechSynthesis.pending))speechSynthesis.cancel();
 const[,txt,ids]=NARRA[i][k],f=frase={i,k,ini:k?NARRA[i][k-1][0]:0,dur:txt.length/15+.8,fin:false,seg:0};
 marca=new Set(ids.map(id=>EQ3[id].p));
 const u=f.u=new SpeechSynthesisUtterance(txt),v=elegirVoz();
 u.lang=v?v.lang:'es-ES';if(v)u.voice=v;u.rate=1.02;
 const varon=v&&HOMBRE.test(v.name);u.pitch=varon?1:.6;
 avVoz.textContent=!v?'Este dispositivo no tiene ninguna voz en español: verás la explicación solo por escrito.':varon?'':'Este dispositivo no tiene voz masculina en español: uso la disponible, en un tono más grave.';
 avVoz.hidden=varon;
 // si el navegador no llega a hablar, la explicación sigue por escrito a ritmo de lectura
 const sinVoz=()=>{setTimeout(()=>{f.fin=true},Math.max(0,f.dur-f.seg)*1000)};
 u.onstart=()=>{f.suena=true};u.onend=()=>{f.suena?f.fin=true:sinVoz()};u.onerror=e=>{f.error=e.error;sinVoz()};
 // pequeña espera: Chrome descarta la frase si se pide justo después de cancelar otra
 if(v)setTimeout(()=>{if(frase===f)speechSynthesis.speak(u)},80);else setTimeout(()=>{f.fin=true},f.dur*1000);
 ponerRotulos();pintarBarra();
}
function narrar(dt){ // el escenario avanza al paso de la voz y nunca se adelanta a la frase
 const i=Math.min(ESCENAS.length-1,Math.floor(t/DUR+1e-6)),p=t/DUR-i;
 if(!frase||frase.i!==i){let k=NARRA[i].findIndex(s=>p<s[0]-.004);if(k<0)k=NARRA[i].length-1;decir(i,k);return}
 const f=frase,meta=NARRA[i][f.k][0]-.004;f.seg+=dt;
 if(f.seg>f.dur*2.5+5)f.fin=true;                          // por si el navegador no avisa del final
 const np=f.fin?meta:Math.min(meta,p+dt*(meta-f.ini)/f.dur);t=(i+np)*DUR;
 if(f.fin&&np>=meta-1e-4){if(f.k+1<NARRA[i].length)decir(i,f.k+1);else{t=((i+1)%ESCENAS.length)*DUR;decir((i+1)%ESCENAS.length,0)}}
}
function pintarBarra(){
 barra.hidden=modo!=='demo';if(barra.hidden||!D)return;
 const{i}=escena(),f=frase&&frase.i===i?NARRA[i][frase.k]:null,ids=f?f[2]:[...new Set(NARRA[i].flatMap(s=>s[2]))];
 q('.v3-puntos').innerHTML=ESCENAS.map((e,j)=>`<button type="button" data-esc="${j}" aria-pressed="${j===i}" title="${texto(e.n)}" aria-label="${j<8?`Escenario ${j+1}`:'Extra'}: ${texto(e.n)}">${j<8?j+1:'+'}</button>`).join('');
 textoSobre(ESCENAS[i].n,f&&f[1]);
 q('.v3-sub').textContent=f?f[1]:'Equipos que intervienen en este punto:';
 q('.v3-int').innerHTML=ids.map(id=>`<button type="button" data-ir="${EQ3[id].ir}"><span class="pill">${id}</span>${texto(EQ3[id].n)}</button>`).join('');
 const tx=voz?'Quitar la voz':'Explicar con voz';if(bVoz.textContent!==tx)bVoz.textContent=tx;bVoz.setAttribute('aria-pressed',voz);
}
if(!hay)bVoz.hidden=true;
addEventListener('pagehide',()=>hay&&speechSynthesis.cancel());
document.addEventListener('visibilitychange',()=>{if(document.hidden)callar()});

// la explicación también se ve sobre el dibujo, sin tener que bajar hasta el texto
const sobre=q('.v3-texto');
function textoSobre(t,x){sobre.hidden=!x;if(x)sobre.innerHTML=`<b>${texto(t)}</b>${texto(x)}`}

/* ---------- Panel ---------- */
const texto=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function pintarPanel(){
 if(modo==='demo'){
  panel.innerHTML=`<div class="m-est" data-est></div><div class="v3-txt"><div class="m-kicker" data-k></div><h3 data-t></h3><p data-x></p></div>
   <div class="m-ctl"><button type="button" data-v3="prev">Anterior</button><button type="button" data-v3="play"></button><button type="button" data-v3="next">Siguiente</button></div>
   <div class="m-pasos">${ESCENAS.map((e,i)=>`<button type="button" data-esc="${i}">${i<8?`${i+1}. `:''}${texto(e.n)}</button>`).join('')}</div>`;
  prevEsc=-1;pintarEstado();
 }else{
  const z=D.zonas[zona],e=z.e[equipo],w=e&&WEB[e.id];
  panel.innerHTML=`<div class="m-pasos" role="group" aria-label="Zonas, en el orden del agua">${D.zonas.map((a,i)=>`<button type="button" data-ir="z${i}" aria-pressed="${i===zona}">${i+1}.ª parada · ${texto(a.n.split(': ')[1])}</button>`).join('')}</div>
   <div class="v3-txt"><div class="m-kicker">Parada ${zona+1} de ${D.zonas.length} · siguiendo el agua</div><h3>${texto(z.n)}</h3><p>${texto(z.nota)}</p></div>
   <div class="v3-ficha" aria-live="polite">${e?`<h4>${e.id} · ${texto(e.n)}</h4><p>${texto(e.d)}</p>${w?`<p><a href="${texto(w[0][1])}" target="_blank" rel="noopener noreferrer">${texto(w[0][0])} ↗</a></p>`:''}`:'<p>Pulsa un equipo para acercarte y ver qué hace.</p>'}</div>
   <div class="v3-eqs">${z.e.map((a,i)=>`<button type="button" data-ir="e${i}" aria-pressed="${i===equipo}"><span class="pill">${a.id}</span><span>${texto(a.n)}</span></button>`).join('')}</div>
   <div class="m-ctl"><button type="button" data-v3="prev">Parada anterior</button><button type="button" data-v3="next">Parada siguiente</button></div>`;
  aviso.hidden=true;textoSobre(e?`${e.id} · ${e.n}`:z.n,e?e.d:z.nota);
 }
}
function pintarEstado(){
 if(modo!=='demo'||!D)return;
 const{i,v}=escena(),pct=Math.round(v.n);
 const est=[['Nivel depósito',`${pct} % (${Math.round(v.n*377).toLocaleString('es-ES')} L)`],['Batería Deye',`${v.bat} %${v.bat<80?' (bombeo parado)':''}`],['Tensión bombas',v.gen?`${v.v} V`:'Cortada'],
  ['Medidor EM-50',`${v.kw} kW · cos φ ${v.pf}`],['Bomba 1',v.fuga?'Dif. 1 saltado':v.seco1?'En descanso (vacío)':v.b1?'Bombeando':'En espera'],['Pozo 2 (VFD)',v.p2?`Bombeando (${v.hz} Hz)`:'En espera'],['Selector',v.man]];
 const h=est.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join(''),n=panel.querySelector('[data-est]');
 if(n&&n.innerHTML!==h)n.innerHTML=h;
 const av=v.av||'';if(aviso.textContent!==av)aviso.textContent=av;aviso.hidden=!av;
 if(i!==prevEsc){prevEsc=i;pintarBarra();
  panel.querySelector('[data-k]').textContent=i<8?`Escenario ${i+1} de 8`:'Escenario extra';
  panel.querySelector('[data-t]').textContent=ESCENAS[i].n;panel.querySelector('[data-x]').textContent=ESCENAS[i].x;
  panel.querySelectorAll('[data-esc]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
 const pl=panel.querySelector('[data-v3=play]'),tx=marcha?'Pausa':'Reproducir';if(pl.textContent!==tx)pl.textContent=tx;
}
function marcarVista(m){master.dataset.vista=m;raiz.hidden=m==='2d';master.querySelectorAll('[data-vista]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vista===m))}
function ponerModo(m){
 callar();modo=m;equipo=-1;
 marcarVista(m);
 ponerRotulos();pintarPanel();pintarBarra();vistaInicial();sucio=true;
}
const escenario=i=>{callar();t=((i+ESCENAS.length)%ESCENAS.length)*DUR+(marcha?0:DUR*.45);sucio=true;pintarEstado()};

/* ---------- Bucle: solo trabaja con la sección a la vista ---------- */
let reloj=0;
function cuadro(ahora){
 if(!visible||!D){bucle=0;return}
 bucle=requestAnimationFrame(cuadro);
 const dt=Math.min(.1,Math.max(0,(ahora-ultimo)/1000));ultimo=ahora;
 if(meta){meta.t=Math.min(1,meta.t+dt/.9);const k=meta.t*meta.t*(3-2*meta.t),{de,a}=meta;
  cam.c=de.c.map((v,i)=>v+(a.c[i]-v)*k);for(const x of['az','el','d'])cam[x]=de[x]+(a[x]-de[x])*k;
  if(meta.t>=1)meta=null;sucio=true}
 if(modo==='demo'&&marcha){if(voz)narrar(dt);else t=(t+dt)%(ESCENAS.length*DUR);pintarEstado()}
 const anima=marcha||(modo==='zonas'&&equipo>=0&&!quieto);
 if(anima)reloj+=dt;
 if(anima||sucio){sucio=false;dibujar(reloj)}
}
let bucle=0,preparado=false;const arrancar=()=>{if(!bucle&&visible&&preparado&&D){ultimo=performance.now();bucle=requestAnimationFrame(cuadro)}};

/* ---------- Ratón, dedos y teclado ---------- */
const dedos=new Map();let pinza=0;
const acercar=k=>{meta=null;cam.d=Math.min(60000,Math.max(1800,cam.d*k));sucio=true};
const girar=(dx,dy)=>{meta=null;cam.az-=dx*.35;cam.el=Math.min(85,Math.max(-4,cam.el+dy*.3));sucio=true};
const mover=(dx,dy)=>{meta=null;const{der,arr}=base(),k=2*cam.d*Math.tan(FOV/2)/caja.clientHeight;cam.c=suma(cam.c,suma(esc(der,-dx*k),esc(arr,dy*k)));sucio=true};
lienzo.addEventListener('pointerdown',e=>{if(!D)return;dedos.set(e.pointerId,[e.clientX,e.clientY]);lienzo.setPointerCapture(e.pointerId);pinza=0;if(e.pointerType==='mouse')lienzo.focus({preventScroll:true})});
lienzo.addEventListener('pointermove',e=>{const a=dedos.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];dedos.set(e.pointerId,[e.clientX,e.clientY]);
 if(dedos.size===2){const[p,s]=[...dedos.values()],d=Math.hypot(p[0]-s[0],p[1]-s[1]);if(pinza)acercar(pinza/d);pinza=d;mover(dx/2,dy/2)}
 else if(e.shiftKey||e.buttons&6)mover(dx,dy);else girar(dx,dy)});
for(const n of['pointerup','pointercancel'])lienzo.addEventListener(n,e=>{dedos.delete(e.pointerId);pinza=0});
lienzo.addEventListener('contextmenu',e=>e.preventDefault());
// la rueda solo acerca tras pulsar el dibujo; si no, la página se desplaza con normalidad
lienzo.addEventListener('wheel',e=>{if(!D||(document.activeElement!==lienzo&&!e.ctrlKey))return;e.preventDefault();acercar(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0025))},{passive:false});
lienzo.addEventListener('keydown',e=>{const f={ArrowLeft:()=>girar(-20,0),ArrowRight:()=>girar(20,0),ArrowUp:()=>girar(0,20),ArrowDown:()=>girar(0,-20),'+':()=>acercar(.85),'-':()=>acercar(1.18),Home:vistaInicial,Escape:()=>lienzo.blur()}[e.key];if(f&&D){e.preventDefault();f()}});

const ACC={prev:()=>modo==='demo'?escenario(escena().i-1):verZona(zona-1),next:()=>modo==='demo'?escenario(escena().i+1):verZona(zona+1),
 voz:()=>{voz=!voz;callar();if(voz)marcha=true;avVoz.hidden=true;pintarBarra()},play:()=>{marcha=!marcha;if(!marcha)callar();sucio=true;pintarEstado()},mas:()=>acercar(.8),menos:()=>acercar(1.25),inicio:vistaInicial,
 pantalla:()=>document.fullscreenElement?document.exitFullscreen():raiz.requestFullscreen&&raiz.requestFullscreen()};
raiz.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!D)return;const s=b.dataset;
 if(s.esc)escenario(+s.esc);
 else if(s.ir&&s.ir.includes('-')){const[a,c]=s.ir.split('-').map(Number);ponerModo('zonas');verZona(a,c)}
 else if(s.ir){const i=+s.ir.slice(1),f=s.ir;if(f[0]==='z'){if(modo!=='zonas')ponerModo('zonas');verZona(i)}else verZona(zona,i===equipo?-1:i);
  const n=panel.contains(document.activeElement)||document.activeElement===document.body?panel.querySelector(`[data-ir="${f}"]`):null;if(n)n.focus({preventScroll:true})}
 else if(s.v3)ACC[s.v3]()});
document.addEventListener('fullscreenchange',()=>{sucio=true});
new ResizeObserver(()=>{sucio=true}).observe(caja);

/* ---------- Carga diferida ---------- */
function fallo(m){estadoCarga.hidden=false;estadoCarga.textContent=m}
let listo;const espera=new Promise(r=>listo=r);
async function cargar(){
 if(cargando)return;cargando=true;
 try{
  gl=lienzo.getContext('webgl2',{antialias:true,alpha:false});
  if(!gl||!window.DecompressionStream)return fallo('Este navegador no puede mostrar el 3D. Tienes toda la información en el esquema animado de arriba.');
  await new Promise((ok,mal)=>{const s=document.createElement('script');s.src=DATOS;s.onload=ok;s.onerror=()=>mal(Error('no se ha podido descargar el modelo'));document.head.append(s)});
  D=window.Datos3D;D.zonas.forEach((z,a)=>z.e.forEach((e,c)=>{EQ3[e.id]={p:e.p,n:e.n,at:e.at,ir:`${a}-${c}`}}));await prepararGL();
  lienzo.addEventListener('webglcontextlost',e=>{e.preventDefault();D=null;fallo('El 3D se ha detenido. Recarga la página para volver a verlo.')});
  estadoCarga.hidden=true;raiz.classList.add('lista');preparado=true;listo();
 }catch(e){D=null;console.error(e);fallo('No se ha podido cargar el modelo 3D. Recarga la página para intentarlo otra vez.')}
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible)callar();arrancar()}).observe(caja);

/* ---------- Selector de vista: 2D, Demo 3D y Recorrer zonas 3D comparten el mismo cuadro ---------- */
const plano=window.esquemaCompleto,T2=ESC.length*DUR;let seguia=true;
async function cambiarVista(v){
 const antes=master.dataset.vista;if(v===antes)return;
 if(antes==='2d'){const r=plano.reloj();seguia=r.run;t=r.t;marcha=r.run&&!quieto;plano.poner(r.t,false)}
 if(v==='2d'){const p=modo==='demo'&&t<T2?t:plano.reloj().t;callar();marcarVista('2d');plano.poner(p,modo==='demo'?marcha:seguia);return}
 marcarVista(v);cargar();await espera;
 if(master.dataset.vista!==v)return;                       // se cambió otra vez mientras cargaba
 ponerModo(v);if(antes==='2d'&&v==='demo'&&capa!=='ctrl'){meta=null;Object.assign(cam,{...INICIO,c:[...INICIO.c]})}
 sucio=true;arrancar();
}
async function verEquipo(id){await cambiarVista('zonas');await espera;
 const i=D.zonas.findIndex(z=>z.e.some(x=>x.id===id));if(i>=0)verZona(i,D.zonas[i].e.findIndex(x=>x.id===id))}
document.getElementById('vistas').addEventListener('click',e=>{const b=e.target.closest('[data-vista]');if(b)cambiarVista(b.dataset.vista)});
document.getElementById('capas').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;
 const c=capa;capa=b.dataset.f;if(preparado&&modo==='demo'&&(c==='ctrl')!==(capa==='ctrl'))vistaInicial();sucio=true});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ver3d]');if(b){verEquipo(b.dataset.ver3d);master.scrollIntoView({behavior:quieto?'auto':'smooth',block:'start'});return}
 const k=e.target.closest('#idx [data-eq]');if(k&&master.dataset.vista!=='2d')verEquipo(k.dataset.eq)});
// enlaces directos: equipos.html#esquema-3d y equipos.html#recorrer-zonas
function porEnlace(){const v={'#esquema-3d':'demo','#recorrer-zonas':'zonas'}[location.hash];if(v){cambiarVista(v);master.scrollIntoView({block:'start'})}}
addEventListener('hashchange',porEnlace);porEnlace();

window.esquema3D={dibujar,ESCENAS,NARRA,voz:()=>({voz,frase:frase&&[frase.i,frase.k,frase.fin],quien:frase&&frase.u.voice&&frase.u.voice.name,tono:frase&&frase.u.pitch,error:frase&&frase.error,suena:!!(frase&&frase.suena)}),activos,cam,ver:(i,p=.45)=>{marcha=false;t=i*DUR+p*DUR;sucio=true;pintarEstado()},estado:()=>({modo,capa,zona,equipo,listo:preparado,...escena()})};
})();
