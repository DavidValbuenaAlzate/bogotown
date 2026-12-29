// Puestos de «Vida bogotana» sobre las celdas reales: andén, fila, cámara y nombre de las calles.
// Lo usa prueba_rebusqueCiudad.mjs; corrido a mano busca puntos cerca de un sitio para rebusqueCiudad.js:
//   node source/rebusqueSitios.mjs x z [radio]
import {copyFile,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

export async function abrirSitios(){
 const dist=new URL('../dist/',import.meta.url),tmp=await mkdtemp(join(tmpdir(),'rebusque-'))
 const modelo=await readFile(new URL('prueba_bordillo.mjs',import.meta.url),'utf8')
 const render=modelo.slice(modelo.indexOf('const render = `')+16,modelo.indexOf('`\n\ntry'))
 await Promise.all((await readdir(dist)).filter(n=>n.endsWith('.js')&&n!=='render.js').map(n=>copyFile(new URL(n,dist),join(tmp,n))))
 await writeFile(join(tmp,'package.json'),'{"type":"module"}');await writeFile(join(tmp,'render.js'),render)
 globalThis.fetch=async r=>new Response(await readFile(new URL(r,dist)))
 const esp=await import(pathToFileURL(join(tmp,'espacio.js')))
 const {LENTE}=await import(pathToFileURL(join(tmp,'lente.js'))),CAMARA=2.10/Math.tan(LENTE.pie*Math.PI/360)
 const metros=a=>{for(const p of a){p[0]/=10;p[1]/=10}},puestas=new Set(),vias=[]
 async function cargar(x,z,r=1){
  const I=Math.round(x/256),J=Math.round((z+115)/256)
  for(let i=I-r;i<=I+r;i++)for(let j=J-r;j<=J+r;j++){
   const f=['urbana/','norte/',''].map(c=>new URL('ciudad/'+c+i+'_'+j+'.bin',dist)).find(u=>existsSync(u))
   if(!f||puestas.has(i+'_'+j))continue
   puestas.add(i+'_'+j)
   const d=JSON.parse(gunzipSync(await readFile(f)))
   for(const v of d[0])metros(v[3]);for(const p of d[1])metros(p[3]);for(const p of d[2])metros(p[1]);metros(d[3])
   for(const [cm,,nombre,path] of d[0])for(let k=1;k<path.length;k++)if(nombre)vias.push({nombre,ancho:cm*.01,a:path[k-1],b:path[k]})
   esp.registrar(i+'_'+j,d)
  }
 }
 const lejos=(s,x,z)=>{
  const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/l)):0
  return Math.hypot(x-s.a[0]-t*dx,z-s.a[1]-t*dz)
 }
 // Las calles con nombre a menos de r metros, de la más cercana a la más lejana.
 function calles(x,z,r=45){
  const m=new Map()
  for(const s of vias){const d=lejos(s,x,z);if(d<r&&d<(m.get(s.nombre)??Infinity))m.set(s.nombre,d)}
  return [...m].sort((a,b)=>a[1]-b[1])
 }
 const libre=(x,z,r)=>{
  const c=esp.calleCercana(x,z)[0]
  return c<=.3?'en la calzada':esp.bloqueo(x,z,r,null,false)?'contra un muro o un árbol':null
 }
 // La fila y el carrito se corren cerca de 1 m a un lado para que quien atiende no tape a la clientela: lado 1 es a
 // su derecha y -1 a su izquierda. Sirve el lado que aguanta todo el margen, de 0,8 a 1,2 m.
 function corrido(q,lado){
  const fx=Math.sin(q.a),fz=-Math.cos(q.a)
  for(const m of [.8,1,1.2]){
   const x=q.x+Math.cos(q.a)*lado*m,z=q.z+Math.sin(q.a)*lado*m
   if(libre(x+fx*.55,z+fz*.55,.45))return false
   for(let k=0;k<3;k++)if(libre(x+fx*(1.3+.85*k),z+fz*(1.3+.85*k),.3))return false
  }
  return true
 }
 // Lo que le falla a un sitio; vacío si sirve. Con camara, además el brazo de la cámara detrás de quien atiende.
 function revisar(q,camara){
  const mal=[],en=(x,z,r,que)=>{const e=libre(x,z,r);if(e)mal.push(que+' '+e)}
  en(q.x,q.z,.6,'el puesto')
  for(let k=0;k<4;k++)en(q.x+Math.sin(q.a)*(1.2+.8*k),q.z-Math.cos(q.a)*(1.2+.8*k),.3,'la fila')
  // La cámara a pie va detrás de quien atiende (seguimiento.js), que no mira clavado a la fila: se prueba
  // de frente y un poco a cada lado. El brazo entero libre y, en lo que abarca la pantalla (±40°),
  // nada más cerca de la cámara que la propia persona: un muro ahí se come un tercio del cuadro.
  if(camara)mira:for(const g of [0,.75,-.75]){
   const a=q.a+g,cx=q.x-Math.sin(a)*CAMARA,cz=q.z+Math.cos(a)*CAMARA
   for(const v of [0,.23,-.23,.46,-.46,.69,-.69])for(let d=v?.2:0;d<CAMARA;d+=.2)
    if(esp.bloqueo(cx+Math.sin(a+v)*d,cz-Math.cos(a+v)*d,v?.1:.3,null,false)){mal.push('muro a '+d.toFixed(1)+' m de la cámara (giro '+g+')');break mira}
  }
  return mal
 }
 return {cargar,calles,revisar,corrido,libre,CAMARA,calzada:(x,z)=>esp.calleCercana(x,z)[0],vias,cerrar:()=>rm(tmp,{recursive:true,force:true})}
}

const VIA=/^(Avenida|Calle|Carrera|Transversal|Diagonal)\b/
// Puestos posibles sobre los andenes alrededor de (x,z): en una esquina, con fila y cámara libres.
export function buscar(s,x,z,radio=220){
 const hallados=[]
 for(const v of s.vias){
  if(!VIA.test(v.nombre))continue
  const dx=v.b[0]-v.a[0],dz=v.b[1]-v.a[1],l=Math.hypot(dx,dz)
  if(!l)continue
  const ux=dx/l,uz=dz/l
  for(let t=1;t<l;t+=2.5)for(const lado of [1,-1])for(const sale of [1.6,2.4]){
   const q={x:+(v.a[0]+ux*t-uz*lado*(v.ancho+sale)).toFixed(1),z:+(v.a[1]+uz*t+ux*lado*(v.ancho+sale)).toFixed(1)}
   const d=Math.hypot(q.x-x,q.z-z)
   if(d>radio||s.calzada(q.x,q.z)>3.5||s.calzada(q.x,q.z)<.6)continue
   const cruce=s.calles(q.x,q.z,26).find(([n])=>n!==v.nombre&&VIA.test(n))
   if(!cruce||s.calles(q.x,q.z,12)[0]?.[0]!==v.nombre)continue
   for(const sentido of [1,-1]){
    q.a=+Math.atan2(ux*sentido,-uz*sentido).toFixed(2)
    if(s.revisar(q,true).length)continue
    q.lado=[1,-1].find(l=>s.corrido(q,l))
    if(!q.lado)continue
    hallados.push({...q,nombre:v.nombre+' con '+cruce[0],d,cruce:cruce[0]});break
   }
  }
 }
 return hallados.sort((a,b)=>a.d-b.d)
}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [x,z,radio]=process.argv.slice(2).map(Number),s=await abrirSitios()
 await s.cargar(x,z,1)
 const todos=buscar(s,x,z,radio||220),puestos=[]
 // Tres esquinas apartadas y de cruces distintos, y el proveedor cerca de la primera.
 for(const q of todos)if(puestos.length<3&&puestos.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>30&&o.nombre!==q.nombre))puestos.push(q)
 const prov=todos.find(q=>puestos.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>14)&&puestos[0]&&Math.hypot(puestos[0].x-q.x,puestos[0].z-q.z)<90&&!s.libre(q.x+Math.sin(q.a)*2.6,q.z-Math.cos(q.a)*2.6,.5))
 const P=q=>q&&`P(${q.x},${q.z},${q.a},'${q.nombre}',{lado:${q.lado}}) d=${q.d.toFixed(0)}`
 console.log(todos.length,'candidatos');for(const q of puestos)console.log(' E',P(q));console.log(' V',P(prov))
 await s.cerrar()
}
