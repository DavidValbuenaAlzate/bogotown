// Reglas de «La Vuelta a Bogotá», sin Three ni navegador: rutas, energía, rueda, rivales, posiciones, reloj de salida y
// clasificación. source/prueba_vuelta.mjs las prueba en Node; el mundo está en vueltaBogota.js.
const {abs,ceil,floor,hypot,max,min,round}=Math

export const CADA=15*6e4 // salida en línea: cada cuarto de hora de UTC
// La subida final va por las calles del juego (no hay ciclovía ahí): Calle 22 y avenidas 1, 2 y 5 Este hasta la base del
// cerro. A Monserrate no se sube en bicicleta: el sendero es de escalones y el juego no deja entrar vehículos.
const SUBIDA=[[1929.1,7727.2],[2099.1,7747.3],[2186.7,7757.5],[2309.8,7770.8],[2429.3,7785.4],[2449.5,7792.3],[2543.6,7848.2],[2579,7861.4],[2601.8,7865.1],
 [2614.9,7864.4],[2626.3,7860.2],[2642.5,7848.7],[2666.5,7824.9],[2691.4,7809.2],[2745.6,7781.6],[2779.2,7759.8],[2815.4,7756.8],[2908.7,7752.4],[2908.3,7742.7],[2944,7739.8]]
// trozos: [línea de cicloviaRuta.js, desde, hasta] en metros (al revés si desde > hasta) o una lista de puntos.
// metas: a qué fracción del recorrido quedan la meta volante, el premio de montaña y el avituallamiento.
export const ETAPAS=[
 {id:'norte',trozos:[['TRM03b',1800,4600]],volante:.45,avituallamiento:.55},
 {id:'centro',trozos:[['TRM08b',3000,300]],volante:.6,avituallamiento:.5},
 {id:'reina',trozos:[['TRM09b',4520,5868],SUBIDA],desvio:[335,357,368,390,.7],volante:.35,montana:.985,avituallamiento:.55}
]
const PASO=5
// La raya va antes del final de la ruta, donde está el arco, para todos por igual.
export const META=8
// La ruta de una etapa, muestreada cada 5 m: p [x,z,…], nivel sobre el terreno y medio ancho.
export function trazar(e,lineas,punto){
 const xz=[],nivel=[],ancho=[],q={}
 for(const t of ETAPAS[e].trozos){
  if(typeof t[0]==='string'){
   const [id,a,b]=t,l=lineas.find(l=>l.id===id),n=ceil(abs(b-a)/PASO)
   for(let i=0;i<=n;i++){punto(l,a+(b-a)*i/n,q);xz.push([q.x,q.z]);nivel.push(q.desnivel);ancho.push(q.ancho)}
  }else for(let i=1;i<t.length;i++){
   const [x,z]=t[i-1],[X,Z]=t[i],n=ceil(hypot(X-x,Z-z)/PASO)
   for(let j=1;j<=n;j++){xz.push([x+(X-x)*j/n,z+(Z-z)*j/n]);nivel.push(0);ancho.push(3)}
  }
 }
 // Se vuelve a repartir parejo: así `índice × paso` es la distancia.
 const s=[0];for(let i=1;i<xz.length;i++)s.push(s[i-1]+hypot(xz[i][0]-xz[i-1][0],xz[i][1]-xz[i-1][1]))
 const largo=s.at(-1),n=ceil(largo/PASO)+1,paso=largo/(n-1),p=new Float64Array(2*n),h=new Float32Array(n),w=new Float32Array(n)
 for(let k=0,i=0;k<n;k++){
  const d=min(largo,k*paso);while(i<s.length-2&&s[i+1]<d)i++
  const f=(d-s[i])/(s[i+1]-s[i]||1)
  p[2*k]=xz[i][0]+f*(xz[i+1][0]-xz[i][0]);p[2*k+1]=xz[i][1]+f*(xz[i+1][1]-xz[i][1])
  h[k]=nivel[i]+f*(nivel[i+1]-nivel[i]);w[k]=min(ancho[i],ancho[i+1])
 }
 // desvio [empieza, pleno, hasta, termina, metros a la derecha]: la reina pasaba pegada a la boca del túnel de TransMilenio.
 const v=ETAPAS[e].desvio
 if(v){const o=p.slice()
  for(let k=1;k<n-1;k++){
   const d=k*paso,t=max(0,min(1,(d-v[0])/(v[1]-v[0]),(v[3]-d)/(v[3]-v[2]))),m=v[4]*t*t*(3-2*t)
   if(!m)continue
   const dx=o[2*k+2]-o[2*k-2],dz=o[2*k+3]-o[2*k-1],L=hypot(dx,dz)
   p[2*k]-=dz/L*m;p[2*k+1]+=dx/L*m;w[k]-=m
  }}
 return {p,nivel:h,ancho:w,n,paso,largo}
}
// Pendiente cada 5 m, medida en ±20 m para que un bache no sea una montaña.
export function perfil(r,altura){
 const h=Array.from({length:r.n},(_,k)=>altura(r.p[2*k],r.p[2*k+1])+r.nivel[k])
 return Float32Array.from(h,(_,k)=>{const a=max(0,k-4),b=min(r.n-1,k+4);return max(-.15,min(.15,(h[b]-h[a])/((b-a)*r.paso||1)))})
}
export const pendienteEn=(r,g,s)=>g[max(0,min(r.n-1,round(s/r.paso)))]
// Por dónde va quien juega: se busca sólo cerca del último punto, así un atajo no cuenta. m: {k,s,lejos}
export function avance(r,m,x,z){
 let mejor=m.k,d=Infinity
 for(let k=max(0,m.k-4),fin=min(r.n-1,m.k+12);k<=fin;k++){const q=(x-r.p[2*k])**2+(z-r.p[2*k+1])**2;if(q<d){d=q;mejor=k}}
 m.lejos=Math.sqrt(d)
 if(m.lejos<22){m.k=mejor;m.s=mejor*r.paso}
 return m
}

// --- El cuerpo ---
// En plano: a ritmo 7,2 m/s (26 km/h) y a fondo 9,6 m/s (35 km/h). La bicicleta del juego llega a 10.
export const RITMO=7.2,FONDO=9.6,VACIO=3.5
export const corredor=()=>({s:0,v:0,energia:1,agua:1,digestion:0,bocadillos:2,botellas:2,fin:null})
const porPendiente=g=>g>0?1/(1+9*g):min(1.04,1-.8*g)
// Lo más rápido que dan las piernas ahora. o: {g, fondo, rueda, fuerza: talento del rival, sube: cuánto le pesa la loma}
export function tope(c,{g=0,fondo=false,rueda=false,fuerza=1,sube=1}){
 let v=(fondo?FONDO:RITMO)*porPendiente(g>0?g*sube:g)*fuerza*(rueda?1.05:1)
 if(c.energia<.25){const poco=VACIO*porPendiente(max(0,g)*.5);v=min(v,poco+max(0,v-poco)*c.energia*4)}
 if(c.agua<.1)v*=.9
 return min(10,v)
}
// Gasta según lo que de verdad se esté andando: por encima del ritmo la cuenta sube rápido.
export function fatiga(c,dt,{v,g=0,rueda=false,sube=1}){
 const loma=porPendiente(g>0?g*sube:g),base=RITMO*loma,esfuerzo=max(0,min(1,(v-base)/((FONDO-RITMO)*loma||1)))
 let gasto=v<1?0:(.0012*min(1,v/base)**2+.012*esfuerzo)*(1+7*max(0,g)*sube)*(g<-.02?.35:1)
 if(rueda)gasto*=.55
 if(c.agua<.2)gasto*=1.5
 // Quieto o rodando suave se recupera algo.
 const descanso=v<1?.004:v<base*.6?.0012:0
 const come=min(c.digestion,.008*dt);c.digestion-=come
 c.energia=max(0,min(1,c.energia+come+(descanso-gasto)*dt))
 c.agua=max(0,c.agua-(v<1?.0004:.0014+.0016*esfuerzo)*dt)
}
export function comer(c){if(c.bocadillos<1)return false;c.bocadillos--;c.digestion+=.2;return true}
export function beber(c){if(c.botellas<1)return false;c.botellas--;c.agua=min(1,c.agua+.5);return true}
export const surtir=c=>{c.bocadillos=2;c.botellas=2}

// --- Rivales: ficticios, cada quien con su maña ---
export const RIVALES=[
 {nombre:'Bocadillo Ruiz',modo:'constante',fuerza:1.01,sube:1},
 {nombre:'La Profe Changua',modo:'calculadora',fuerza:.99,sube:1},
 {nombre:'Kike Ajiaco',modo:'impulsivo',fuerza:1.02,sube:1.1},
 {nombre:'La Cabra de La Perse',modo:'escaladora',fuerza:.97,sube:.6},
 {nombre:'Don Tinto Méndez',modo:'chuparrueda',fuerza:.98,sube:1.15},
 {nombre:'Rayo Almojábana',modo:'embalador',fuerza:1,sube:1.2}
]
// ¿Va a fondo? Cada carácter decide distinto; `cabeza` y `fondo` son las dos maneras de correr que compara la prueba.
function quiere(modo,c,falta,g){
 if(modo==='fondo')return true
 if(modo==='impulsivo')return c.energia>.5||falta<200
 if(modo==='escaladora')return g>.02&&c.energia>.3||falta<250&&c.energia>.15
 if(modo==='embalador')return falta<650&&c.energia>.05
 if(modo==='chuparrueda')return falta<400&&c.energia>.1
 // Con cabeza: guardar, y gastar lo que quede en el remate.
 const resto=falta/RITMO
 return c.energia>.1&&c.energia>resto*(modo==='calculadora'?.0062:modo==='constante'?.009:.0055)
}
const antojo=(c,modo)=>{
 if(c.agua<(modo==='impulsivo'?.15:.55))beber(c)
 if(c.energia<(modo==='impulsivo'?.2:.75)&&c.digestion<.05)comer(c)
}
const DT=.25
// Un paso de un corredor que va solo (rival o piloto de prueba).
export function correr(c,r,g,e,dt,{fondo=false,rueda=false,fuerza=1,sube=1,modo}={}){
 const p=pendienteEn(r,g,c.s),meta=tope(c,{g:p,fondo,rueda,fuerza,sube})
 c.v+=max(-3*dt,min(1.6*dt,meta-c.v))
 const antes=c.s;c.s=min(r.largo,c.s+c.v*dt)
 const a=ETAPAS[e].avituallamiento*r.largo
 if(antes<a&&c.s>=a)surtir(c)
 fatiga(c,dt,{v:c.v,g:p,rueda,sube});antojo(c,modo)
}
// Una manera de correr, sola, de principio a fin. Para la prueba y para el piloto automático.
export function piloto(r,g,e,modo){
 const c=corredor();let t=0
 while(c.s<r.largo-META&&t<1500){correr(c,r,g,e,DT,{fondo:quiere(modo,c,r.largo-c.s,pendienteEn(r,g,c.s)),modo});t+=DT}
 c.fin=t;return c
}
const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// Toda la carrera de los rivales, calculada de una: misma semilla, misma carrera en cualquier navegador. Cada quien
// queda como {nombre, pos: metros cada segundo, fin: segundos}. La rueda se la cogen entre rivales.
export function carrera(r,g,e,semilla){
 const rnd=azar((semilla>>>0)*31+e+1)
 const R=RIVALES.map(q=>({...q,c:corredor(),fuerza:q.fuerza*(.96+.06*rnd()),arranque:rnd()*.8,pos:[0],fin:null}))
 for(let paso=1;paso<=4800;paso++){
  let faltan=0
  for(const q of R){
   const c=q.c
   if(q.fin==null&&paso*DT>q.arranque){
    let rueda=false
    for(const o of R)if(o!==q&&o.fin==null&&o.c.s-c.s>1&&o.c.s-c.s<7){rueda=true;break}
    correr(c,r,g,e,DT,{fondo:quiere(q.modo,c,r.largo-c.s,pendienteEn(r,g,c.s)),rueda,fuerza:q.fuerza,sube:q.sube,modo:q.modo})
    if(c.s>=r.largo-META)q.fin=paso*DT
   }
   if(q.fin==null)faltan++
   if(paso%4===0)q.pos.push(c.s)
  }
  if(!faltan&&paso%4===0)break
 }
 return R.map(({nombre,pos,fin,c})=>({nombre,pos:Float32Array.from(pos),fin:fin??1200,largo:r.largo}))
}
// Metros que llevaba un rival a los t segundos.
export function sEn(c,t){
 if(t>=c.fin)return c.largo
 const i=floor(max(0,t)),a=c.pos[min(i,c.pos.length-1)],b=c.pos[min(i+1,c.pos.length-1)]
 return min(c.largo,a+(b-a)*(max(0,t)-i))
}
// A qué segundo pasó por los s metros (para las metas volantes).
export function pasoPor(c,s){
 for(let i=1;i<c.pos.length;i++)if(c.pos[i]>=s)return i-1+(s-c.pos[i-1])/(c.pos[i]-c.pos[i-1]||1)
 return c.fin
}
// Llegados por tiempo; los demás por distancia.
export const posiciones=lista=>lista.sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||b.s-a.s)

// --- En línea ---
// La próxima salida: en punto, y cuarto, y media… de UTC. Etapa y semilla salen de la hora, iguales para todos.
export function salidaReloj(ahora){
 const n=ceil(ahora/CADA)
 return {t:n*CADA,etapa:n%3,semilla:n>>>0}
}

// --- Guardado y clasificación ---
export const nuevo=()=>({v:1,etapas:{},premios:{}})
export function leer(texto){
 try{
  const g=JSON.parse(texto)
  if(g?.v!==1||!g.etapas||typeof g.etapas!=='object')return null
  const limpio=nuevo()
  for(const k of ['0','1','2']){
   const q=g.etapas[k];if(q===undefined)continue
   if(!(q.yo>0)||!Array.isArray(q.r)||q.r.length!==RIVALES.length||!q.r.every(t=>t>0))return null
   limpio.etapas[k]={yo:q.yo,r:q.r}
  }
  for(const k of ['0','1','2'])if(g.premios?.[k]>0)limpio.premios[k]=g.premios[k]
  return limpio
 }catch{return null}
}
export function anotar(g,e,yo,rivales){g.etapas[e]={yo,r:rivales}}
// La general suma sólo las etapas que quien juega ya corrió. i: -1 quien juega, 0… el rival.
export function general(g){
 const hechas=Object.values(g.etapas)
 const filas=[-1,...RIVALES.keys()].map(i=>({i,t:hechas.reduce((a,q)=>a+(i<0?q.yo:q.r[i]),0)})).sort((a,b)=>a.t-b.t)
 return {etapas:hechas.length,filas}
}
// Plata por el puesto en una etapa. Sólo se paga lo que mejora lo ya cobrado: no sirve repetirla por plata.
export function premio(g,e,puesto){
 const toca=[20000,12000,8000][puesto-1]??3000,ya=g.premios[e]??0
 if(toca<=ya)return 0
 g.premios[e]=toca;return toca-ya
}
