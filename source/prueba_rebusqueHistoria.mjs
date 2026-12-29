// node source/prueba_rebusqueHistoria.mjs
// La historia de «Vida bogotana» sin navegador: guion completo, guardado, decisiones y sus consecuencias, encargos,
// mejoras, siete días en los cuatro barrios con varias maneras de pensar (salen todos los finales y ninguna partida se
// traba) y los puntos nuevos sobre los datos reales: en el andén y alcanzables a pie desde el proveedor.
import assert from 'node:assert/strict'
import {copyFile,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {BARRIOS,INSUMOS,nueva,leer,comprar,tic,atender,cerrar,siguiente,clima} from '../dist/rebusqueLogica.js'
import {guion,PUNTOS,MEJORAS,FINALES,historia,decision,puede,elegir,amanecer,noticias,encargo,aceptar,entregar,cuidar,comprarMejora,ventaja,finalDe,invitaVuelta} from '../dist/rebusqueHistoria.js'
import ingles from '../dist/ingles.js'
import basico from '../dist/rebusqueTextos.js'
import textos from '../dist/rebusqueHistoriaTextos.js'

const barrios=Object.keys(BARRIOS)

// --- Las caras: claves que existen, con su archivo, y sólo de las que ya están publicadas (urbano*, urbana* y calle*
// llegan por otro cambio). Nadie repite cara dentro de su barrio, tampoco con quien le surte. ---
{const fuente=await readFile(new URL('../dist/rebusque.js',import.meta.url),'utf8')
 const proveedores=Object.fromEntries([...fuente.match(/PROVEEDORES=\{([^}]*)\}/)[1].matchAll(/(\w+):'(\w+)'/g)].map(m=>[m[1],m[2]]))
 const lista=await readFile(new URL('../dist/modelosPersonas.js',import.meta.url),'utf8')
 for(const b of Object.keys(PUNTOS)){
  const caras=[...guion(b).elenco,guion(b).rival].map(q=>q.persona).concat(proveedores[b])
  assert.equal(new Set(caras).size,5,b+': cara repetida '+caras)
  for(const k of caras){
   assert.doesNotMatch(k,/^(urban|calle)/,b+': '+k)
   assert.ok(lista.includes("['"+k+"'"),b+': no está en modelosPersonas.js '+k)
   assert.ok(existsSync(new URL('../dist/calle/gente/'+k+'.bin',import.meta.url)),b+': falta '+k+'.bin')
  }
 }
}

// --- El guion: tres personas, un rival y siete días completos en cada barrio; siempre hay una salida gratis. ---
const modelos=await readFile(new URL('../dist/modelosPersonas.js',import.meta.url),'utf8')
for(const b of barrios){
 const g=guion(b)
 assert.equal(g.elenco.length,3,b);assert.equal(g.dias.length,7,b);assert.equal(PUNTOS[b].length,4,b)
 for(const q of [...g.elenco,g.rival]){assert.ok(q.nombre&&q.oficio&&q.saludo,b);assert.ok(modelos.includes("['"+q.persona+"'"),b+': no hay modelo '+q.persona)}
 assert.equal(new Set([...g.elenco,g.rival].map(q=>q.persona)).size,4,b+': cuatro caras distintas')
 g.dias.forEach((d,i)=>{
  const n=b+' día '+(i+1),c=d.encargo
  assert.ok(d.cuento&&d.pregunta&&c.pide&&c.gracias,n)
  assert.ok(['llevar','traer','cubrir'].includes(c.tipo),n);assert.ok(g.elenco[c.de],n)
  if(c.tipo==='llevar')assert.ok(c.a!==c.de&&(c.a==='p'||g.elenco[c.a]),n)
  if(c.tipo==='traer')assert.ok(INSUMOS[c.insumo]&&c.n>0,n)
  assert.ok(d.o.length>=2,n);assert.ok(d.o.some(o=>!o.cuesta),n+': falta la salida gratis')
  for(const o of d.o){assert.ok(o.texto&&o.r,n);if(o.luego)assert.ok(o.luego.dia>i+1&&o.luego.dia<=7&&o.luego.msg,n+': consecuencia que nunca llega')}
 })
 assert.ok(g.dias.flatMap(d=>d.o).filter(o=>o.luego).length>=4,b+': las decisiones pesan después')
 assert.deepEqual([...new Set(g.dias.map(d=>d.encargo.tipo))].sort(),['cubrir','llevar','traer'],b)
}
assert.ok(Object.keys(FINALES()).length>=3)

// Inglés: cada texto del guion tiene traducción y ninguno pisa uno del juego con otra cosa.
for(const [es,en] of Object.entries(textos))for(const otro of [ingles,basico])if(es in otro)assert.equal(en,otro[es],'choque de traducción: '+es)
for(const s of Object.values(textos).concat(Object.keys(textos)))assert.doesNotMatch(s,/ñero|indigente|gam[ií]n/i)

// --- Guardado: lo de antes sigue sirviendo; lo dañado se limpia. ---
{const vieja='{"v":1,"barrio":"kennedy","dia":9,"plata":900}',e=leer(vieja)
 assert.ok(e&&!('historia' in e));assert.equal(invitaVuelta(e),false)
 assert.equal(historia(e).paso,0,'la historia empieza en su primer día aunque la partida vaya en el noveno');assert.equal(historia(e),e.historia)
 assert.deepEqual(leer(JSON.stringify(e)),e)}
{const e=leer('{"v":1,"barrio":"centro","dia":3,"plata":5,"historia":{"barrio":"centro","paso":99,"elegidas":"x","mejoras":["termo","cohete","termo"],"lazo":1e99,"gente":9,"encargo":7,"final":"rey"}}')
 assert.equal(e.historia.paso,7);assert.deepEqual(e.historia.elegidas,[]);assert.deepEqual(e.historia.mejoras,['termo'])
 assert.ok(e.historia.lazo<=50&&e.historia.gente<=.25);assert.equal(e.historia.encargo,null);assert.equal(e.historia.final,'')
 assert.doesNotThrow(()=>{finalDe(e);decision(e);encargo(e);noticias(e);amanecer(e)})}
for(const mal of [5,'x',[],{barrio:'marte'},null])assert.doesNotThrow(()=>leer(JSON.stringify({v:1,barrio:'centro',dia:1,plata:0,historia:mal})))
{const e=nueva(1,'centro');e.barrio='usaquen' // un barrio sin historia (llegará con la ciudad): nada se rompe
 assert.equal(historia(e),null);assert.equal(decision(e),null);assert.equal(encargo(e),null);assert.equal(amanecer(e),null);assert.equal(ventaja(e,'gente','sol'),1)}

// --- Decisiones: sólo de noche, una por noche, con plata si cuestan; lo de después llega una vez. ---
{const e=nueva(3,'centro');historia(e)
 assert.equal(elegir(e,0),null,'de día no se decide')
 cerrar(e)
 const g=guion('centro'),caro=g.dias[0].o.findIndex(o=>o.cuesta)
 if(caro>=0){e.plata=0;assert.equal(puede(e,caro),false);assert.equal(elegir(e,caro),null);assert.equal(e.historia.paso,0)}
 assert.equal(elegir(e,9),null)
 assert.ok(elegir(e,g.dias[0].o.findIndex(o=>!o.cuesta)));assert.equal(e.historia.paso,1)
 assert.equal(decision(e),null,'ya decidió esta noche');assert.equal(elegir(e,0),null)
 siguiente(e);cerrar(e);assert.ok(decision(e))}
for(const b of barrios){
 const g=guion(b),i=g.dias.findIndex(d=>d.o.some(o=>o.luego?.plata>0)),j=g.dias[i].o.findIndex(o=>o.luego?.plata>0),l=g.dias[i].o[j].luego
 const e=nueva(3,b);historia(e);e.historia.paso=i;e.plata=200000
 e.historia.elegidas=g.dias.slice(0,i).map(d=>d.o.findIndex(o=>!o.luego))
 cerrar(e);elegir(e,j)
 for(let d=i+1;d<7;d++){
  siguiente(e);const antes=e.plata,a=amanecer(e)
  if(d+1===l.dia){assert.equal(e.plata,antes+l.plata,b);assert.ok(a.noticias.includes(l.msg));assert.deepEqual(noticias(e),a.noticias)}
  assert.equal(amanecer(e),null,'amanecer dos veces no paga dos veces')
  cerrar(e);elegir(e,g.dias[d].o.findIndex(o=>!o.cuesta&&!o.luego))
  if(d+1===l.dia)break
 }
}

// --- Encargos: de 10 a 17; traer gasta mercancía; cubrir pide estar allá un rato. ---
for(const b of barrios)for(const [i,d] of guion(b).dias.entries()){
 const e=nueva(4,b);historia(e);e.historia.paso=i;const c=d.encargo
 e.hora=8;assert.equal(aceptar(e),false,'antes de las 10 no hay encargo')
 e.hora=10;assert.equal(encargo(e).estado,'nuevo');assert.equal(entregar(e),null,'sin aceptar no se entrega')
 assert.equal(aceptar(e),true);assert.equal(encargo(e).estado,'andando');assert.equal(aceptar(e),false)
 const plata=e.plata,lazo=e.historia.lazo
 if(c.tipo==='traer'){e.inventario[c.insumo]=c.n-1;assert.equal(entregar(e),null);e.inventario[c.insumo]=c.n+2}
 if(c.tipo==='cubrir'){assert.equal(entregar(e),null);assert.equal(cuidar(e,1,false),null);assert.equal(cuidar(e,1,true),null);assert.ok(cuidar(e,999,true))}
 else assert.ok(entregar(e))
 if(c.tipo==='traer')assert.equal(e.inventario[c.insumo],2)
 assert.equal(encargo(e).estado,'hecho');assert.equal(e.plata,plata+c.pago);assert.ok(e.historia.lazo>lazo);assert.equal(entregar(e),null);assert.equal(cuidar(e,999,true),null)
 // Aceptar y no cumplir enfría la relación; no aceptar no cobra nada.
 const f=nueva(4,b);historia(f);f.historia.paso=i;f.hora=16;aceptar(f);f.hora=17
 assert.equal(encargo(f).estado,'perdido');assert.equal(entregar(f),null);cerrar(f);const libre=d.o.findIndex(o=>!o.cuesta)
 const h=nueva(4,b);historia(h);h.historia.paso=i;cerrar(h);assert.equal(elegir(f,libre),d.o[libre].r);elegir(h,libre);assert.ok(f.historia.lazo<h.historia.lazo)
}

// --- Mejoras: se compran con la caja, una vez, y se notan en el puesto. ---
{const e=nueva(5,'kennedy');historia(e);e.plata=0;assert.equal(comprarMejora(e,'termo'),false)
 e.plata=1e6;assert.equal(comprarMejora(e,'cohete'),false)
 for(const k in MEJORAS){const antes=e.plata;assert.equal(comprarMejora(e,k),true);assert.equal(e.plata,antes-MEJORAS[k].precio);assert.equal(comprarMejora(e,k),false)}
 assert.ok(ventaja(e,'servir')<1&&ventaja(e,'paciencia')>0&&ventaja(e,'gente','lluvia')>ventaja(e,'gente','frio')&&ventaja(e,'gente','frio')>1)
 const f=nueva(5,'kennedy');for(const q of [e,f]){q.inventario={cafe:9,vasos:9,agua:0,pan:0};q.cola=[{pide:'tinto',espera:9,paciencia:9}];atender(q)}
 assert.ok(e.ocupado<f.ocupado,'con termo grande se sirve más rápido')}

// --- Siete días, cuatro barrios, varias maneras de pensar. ---
const PASO=.5
function surtir(e,quiero){
 const quedan=Object.keys(quiero),lleno=k=>e.inventario[k]/(quiero[k]||1)
 while(quedan.length){
  const k=quedan.reduce((a,b)=>lleno(b)<lleno(a)?b:a)
  if(lleno(k)>=1||!comprar(e,k))quedan.splice(quedan.indexOf(k),1)
 }
}
const COMPRA={frio:{cafe:80,vasos:80,agua:12,pan:30},sol:{cafe:50,vasos:50,agua:42,pan:20},lluvia:{cafe:60,vasos:60,agua:6,pan:20}}
// vender: cuánto se atiende el puesto; encargos: si se hacen; elige: qué opción de noche; compra: mejoras que quiere.
function jugar({vender,encargos,elige,mejoras},semilla,barrio){
 const e=nueva(semilla,barrio),h=historia(e),g=guion(barrio);let noches=0
 for(let d=0;d<7;d++){
  amanecer(e)
  if(vender)surtir(e,COMPRA[clima(e)])
  for(const k of mejoras)if(e.plata>MEJORAS[k].precio+25000)comprarMejora(e,k)
  const tipos=BARRIOS[barrio].esquinas.map(q=>q.tipo)
  while(e.hora<22){
   if(vender){const q=tipos.indexOf(e.hora<10?'paradero':e.hora<16.5?'oficinas':'parque');if(q!==e.esquina){e.esquina=q;e.cola=[]};e.precio=tipos[q]==='oficinas'?2:1}
   const fuera=encargos&&e.hora>=10&&e.hora<11
   tic(e,PASO,vender&&!fuera);if(vender&&!fuera)atender(e)
   if(encargos&&e.hora>=10&&encargo(e)?.estado==='nuevo'){
    aceptar(e);const c=encargo(e).def
    if(c.tipo==='traer'&&e.inventario[c.insumo]<c.n)comprar(e,c.insumo)
    if(c.tipo==='cubrir')cuidar(e,999,true);else entregar(e)
   }
  }
  cerrar(e)
  const op=g.dias[h.paso].o
  let i=elige(op,o=>puede(e,op.indexOf(o)))
  if(!puede(e,i))i=op.findIndex((o,k)=>puede(e,k))
  assert.ok(i>=0,barrio+': noche sin salida el día '+(d+1))
  assert.ok(elegir(e,i),barrio+': no se pudo decidir el día '+(d+1));noches++
  assert.ok(e.plata>=0);siguiente(e)
 }
 assert.equal(noches,7);assert.equal(h.paso,7);assert.ok(h.final,barrio+': sin final');assert.equal(invitaVuelta(e),true)
 // Después del día 7 se sigue jugando: sin decisiones ni encargos, con las mejoras puestas.
 cerrar(e);assert.equal(decision(e),null);siguiente(e);e.hora=11;assert.equal(encargo(e),null);assert.equal(amanecer(e),null);assert.equal(e.dia,9);assert.equal(invitaVuelta(leer(JSON.stringify(e))),true)
 return e
}
const mejor=(f)=>(op,p)=>{let m=-1,v=-1e9;op.forEach((o,i)=>{const n=f(o);if(p(o)&&n>v){v=n;m=i}});return m}
const amable=mejor(o=>(o.lazo||0)+(o.luego?.lazo||0))
const agarrado=mejor(o=>(o.plata||0)+(o.luego?.plata||0)-(o.cuesta||0))
const TODAS=['termo','sombrilla','carrito']
const MANERAS={
 'vende bien y cuida a la gente':{vender:true,encargos:true,elige:amable,mejoras:TODAS},
 'vende bien y mira la plata':{vender:true,encargos:false,elige:agarrado,mejoras:TODAS},
 'no vende, pero está para todo':{vender:false,encargos:true,elige:amable,mejoras:[]},
 'ni vende ni ayuda':{vender:false,encargos:false,elige:agarrado,mejoras:[]},
 'primera opción siempre':{vender:true,encargos:true,elige:()=>0,mejoras:['termo']},
 'segunda opción siempre':{vender:true,encargos:true,elige:()=>1,mejoras:['carrito']}
}
const tabla=[]
for(const b of barrios){
 const salen=new Set()
 for(const [n,m] of Object.entries(MANERAS))for(let s=1;s<=5;s++){
  const e=jugar(m,s,b);salen.add(e.historia.final)
  if(s===1)tabla.push({barrio:b,manera:n,final:e.historia.final,lazo:e.historia.lazo,caja:e.plata-e.deuda,mejoras:e.historia.mejoras.length})
 }
 assert.deepEqual([...salen].sort(),Object.keys(FINALES()).sort(),b+': hay finales que no salen')
}
console.table(tabla)

// --- Los puntos nuevos, sobre los datos reales: en el andén, despejados y a pie desde el proveedor. ---
const dist=new URL('../dist/',import.meta.url),tmp=await mkdtemp(join(tmpdir(),'historia-'))
const modelo=await readFile(new URL('prueba_bordillo.mjs',import.meta.url),'utf8')
const render=modelo.slice(modelo.indexOf('const render = `')+16,modelo.indexOf('`\n\ntry'))
try{
 await Promise.all((await readdir(dist)).filter(n=>n.endsWith('.js')&&n!=='render.js').map(n=>copyFile(new URL(n,dist),join(tmp,n))))
 await writeFile(join(tmp,'package.json'),'{"type":"module"}');await writeFile(join(tmp,'render.js'),render)
 globalThis.fetch=async r=>new Response(await readFile(new URL(r,dist)))
 const esp=await import(pathToFileURL(join(tmp,'espacio.js')))
 const metros=a=>{for(const p of a){p[0]/=10;p[1]/=10}},puestas=new Set()
 for(const [id,puntos] of Object.entries(PUNTOS)){
  const v=BARRIOS[id].proveedor,I=Math.round(v.x/256),J=Math.round((v.z+115)/256)
  for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++){
   const f=['urbana/','norte/',''].map(c=>new URL('ciudad/'+c+i+'_'+j+'.bin',dist)).find(u=>existsSync(u))
   if(!f||puestas.has(i+'_'+j))continue
   puestas.add(i+'_'+j)
   const d=JSON.parse(gunzipSync(await readFile(f)))
   for(const q of d[0])metros(q[3]);for(const p of d[1])metros(p[3]);for(const p of d[2])metros(p[1]);metros(d[3])
   esp.registrar(i+'_'+j,d)
  }
  // A pie: inundación en cuadrícula de 1 m desde el proveedor, sin atravesar muros.
  const visto=new Set(['0,0']),cola=[[0,0]]
  while(cola.length){
   const [a,c]=cola.pop()
   for(const [x,z] of [[a+1,c],[a-1,c],[a,c+1],[a,c-1]]){
    const k=x+','+z
    if(visto.has(k)||Math.abs(x)>130||Math.abs(z)>130)continue
    visto.add(k);if(!esp.bloqueo(v.x+x,v.z+z,.25,null,false))cola.push([x,z])
   }
  }
  const llega=new Set([...visto])
  puntos.forEach(([x,z],n)=>{
   const quien=id+' punto '+n+' ('+x+','+z+')'
   assert.ok(esp.calleCercana(x,z)[0]>.3,quien+': en la calzada')
   assert.ok(!esp.bloqueo(x,z,.6,null,false),quien+': contra un muro o un árbol')
   assert.ok(llega.has(Math.round(x-v.x)+','+Math.round(z-v.z)),quien+': no se llega a pie')
   assert.ok(Math.hypot(x-v.x,z-v.z)<110,quien+': queda lejos')
   for(const q of BARRIOS[id].esquinas)assert.ok(Math.hypot(x-q.x,z-q.z)>8,quien+': encima del puesto en '+q.nombre)
  })
 }
}finally{await rm(tmp,{recursive:true,force:true})}

// --- Las reglas no dibujan ni tocan la plata del juego. ---
const fuente=await readFile(new URL('rebusqueHistoria.js',dist),'utf8')
assert.doesNotMatch(fuente,/document|three|localStorage|arsenal/)
console.log('Historia de Vida bogotana: guion, guardado, decisiones, encargos, mejoras, finales y puntos, bien')
