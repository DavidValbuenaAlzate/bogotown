// node source/prueba_rebusqueCiudad.mjs
// «Vida bogotana» en toda la ciudad, sin navegador: localidades, puestos sobre datos reales, reputación, vecinos,
// eventos por hora, guardado y treinta días jugados creciendo con cabeza, sin caja y sin crecer.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {BARRIOS,INSUMOS,GANCHOS,nueva,comprar,tic,atender,cerrar,siguiente,clima,arriendo} from '../dist/rebusqueLogica.js'
import {LOCALIDADES,LOCALIDAD,LUGARES,MODELOS,PASAJE,REP_ABRIR,CUPO,ciudadDe,leerCiudad,diaSemana,eventoDe,costoAbrir,abrir,contratar,cambiarEsquina,viajar,factor} from '../dist/rebusqueCiudad.js'
import {cerca} from '../dist/cicloviaRuta.js'
import {abrirSitios} from './rebusqueSitios.mjs'

// --- Las 19 localidades urbanas (Sumapaz es rural y no tiene mapa) ---
assert.equal(LOCALIDADES.length,19);assert.equal(new Set(LOCALIDADES).size,19)
assert.deepEqual(LOCALIDADES.map(k=>LOCALIDAD[k]).sort(),['Antonio Nariño','Barrios Unidos','Bosa','Chapinero','Ciudad Bolívar','Engativá','Fontibón','Kennedy','La Candelaria','Los Mártires','Puente Aranda','Rafael Uribe Uribe','San Cristóbal','Santa Fe','Suba','Teusaquillo','Tunjuelito','Usaquén','Usme'])
for(const id of LOCALIDADES){
 const b=BARRIOS[id];assert.ok(b,id+': sin lugar de venta')
 assert.ok(b.esquinas.length>=2&&b.proveedor.nombre&&b.arriendo>0&&b.gente>0,id)
}
assert.equal(Object.keys(LUGARES).length,15)
for(const id in LUGARES)assert.ok(MODELOS[id],id+': proveedor sin figura')
// El barrio inicial sigue saliendo sólo entre los cuatro de siempre, aun con la ciudad cargada.
assert.deepEqual([...new Set(Array.from({length:200},(_,i)=>nueva(i+1).barrio))].sort(),['bolivar','centro','chapinero','kennedy'])
// Sin personas ni palabras que ofendan.
const fuente=await Promise.all(['rebusqueCiudad.js','rebusqueCiudadPanel.js','rebusqueCiudadTextos.js'].map(n=>readFile(new URL('../dist/'+n,import.meta.url),'utf8')))
for(const s of fuente){assert.doesNotMatch(s,/ñero|indigente|gam[ií]n|niñ[oa]s?\b/i);assert.doesNotMatch(s,/arsenal\.(pagar|sumar|comprar)|bogotown\./)}

// --- Guardado ---
{const e=nueva(5,'kennedy'),viejo=JSON.stringify(e);assert.ok(!viejo.includes('ciudad'))
 const d=leerCiudad(viejo);assert.ok(d,'una partida sin ciudad sirve');assert.equal(ciudadDe(d).casa,'kennedy');assert.equal(ciudadDe(d).puestos.kennedy.vecino,false)}
{const e=nueva(5,'kennedy'),c=ciudadDe(e);c.rep.kennedy=80;e.plata=1e6
 assert.equal(abrir(e,'suba'),'ok');contratar(e,'suba');assert.ok(viajar(e,'suba'));e.esquina=2
 assert.deepEqual(leerCiudad(JSON.stringify(e)),e,'ida y vuelta')}
{const d=leerCiudad('{"v":1,"barrio":"centro","dia":2,"plata":10,"ciudad":{"casa":"marte","rep":{"suba":999,"marte":3,"usme":"x"},"puestos":{"marte":{},"suba":{"esquina":99,"vecino":"sí"}},"hoy":{"marte":1}}}')
 const c=ciudadDe(d);assert.equal(c.casa,'centro');assert.equal(c.rep.suba,100);assert.ok(!('marte' in c.rep));assert.ok(c.rep.usme<50)
 assert.ok(!c.puestos.marte);assert.deepEqual(c.puestos.suba,{esquina:0,vecino:false});assert.ok(c.puestos.centro,'en la casa siempre hay puesto')}
for(const mal of [null,'','{}','{"v":1,"barrio":"marte","dia":1,"plata":0}'])assert.equal(leerCiudad(mal),null,String(mal))
// Lo que vuelve del guardado en las cuentas se pinta en el panel: nada que no sea número o localidad.
{const e=nueva(5,'kennedy');ciudadDe(e);cerrar(e);e.cuentas.puestos=[{id:'<img>',neto:'x'},{id:'suba',neto:500,riesgo:'raro'}]
 assert.deepEqual(leerCiudad(JSON.stringify(e)).cuentas.puestos,[{id:'suba',neto:500,riesgo:null}])}

// --- Abrir, contratar, viajar ---
{const e=nueva(9,'bolivar'),c=ciudadDe(e);e.plata=1e6
 assert.equal(abrir(e,'suba'),'fama','sin fama en la casa no se abre');c.rep.bolivar=REP_ABRIR
 e.plata=10;assert.equal(abrir(e,'suba'),'plata');assert.equal(e.plata,10)
 e.plata=1e6;const caro=costoAbrir(e);assert.equal(abrir(e,'suba'),'ok');assert.equal(e.plata,1e6-caro);assert.equal(abrir(e,'suba'),null);assert.equal(abrir(e,'marte'),null)
 assert.ok(costoAbrir(e)>caro,'cada puesto cuesta más')
 assert.equal(contratar(e,'usme'),null,'sin puesto no hay a quién contratar')
 assert.equal(contratar(e,'suba'),true);assert.equal(contratar(e,'suba'),false);assert.equal(contratar(e,'suba'),true)
 assert.equal(cambiarEsquina(e,'suba'),1);assert.equal(viajar(e,'usme'),false)
 const antes=e.plata,h=e.hora,renta=arriendo(e)
 e.cola=[{pide:'tinto',espera:9,paciencia:9}];assert.ok(viajar(e,'suba'));assert.equal(e.barrio,'suba');assert.equal(e.esquina,1);assert.equal(e.cola.length,0)
 assert.equal(e.plata,antes-PASAJE);assert.ok(e.hora>h);assert.equal(arriendo(e),renta,'el arriendo es el del cuarto, no el de donde vende')
 assert.equal(viajar(e,'suba'),false,'ya está ahí')
 e.hora=21;assert.equal(viajar(e,'bolivar'),false,'de noche no se viaja')}

let porVecino
// --- Vecinos: atienden donde no está, cobran, y corren riesgos ---
{const e=nueva(3,'centro'),c=ciudadDe(e);c.rep.centro=90;e.plata=1e6
 abrir(e,'suba');contratar(e,'suba');const riesgos=new Set();let gano=0,perdio=0,suma=0
 for(let d=0;d<300;d++){
  e.plata=1e6;c.rep.suba=60
  const r=cerrar(e).puestos;assert.equal(r.length,1,'sólo suba: en la casa no hay vecino contratado')
  const q=r[0];assert.equal(q.id,'suba');suma+=q.neto;q.neto>0?gano++:perdio++;riesgos.add(q.riesgo)
  assert.equal(c.ultimo.suba,q.neto,'el panel muestra lo que dejó cada puesto')
  assert.equal(e.plata,1e6+q.neto-arriendo(e));siguiente(e)
 }
 assert.ok(suma>0,'con fama rinde');assert.ok(perdio>15,'a veces sale mal: '+perdio)
 porVecino=suma/300
 for(const r of [null,'lluvia','trancon','operativo','competencia'])assert.ok(riesgos.has(r),'nunca pasó: '+r)
}
// Donde uno está atendiendo, el vecino no vende; y el mismo día da el mismo resultado.
{const uno=()=>{const e=nueva(3,'centro'),c=ciudadDe(e);c.rep.centro=90;e.plata=1e6;abrir(e,'suba');contratar(e,'suba');return e}
 const a=uno(),b=uno();assert.deepEqual(cerrar(a).puestos,cerrar(b).puestos)
 const d=uno();viajar(d,'suba');d.hora=8;tic(d,1,true);assert.equal(cerrar(d).puestos.filter(q=>q.id==='suba').length,0)}
// Sin caja el vecino surte fiado y más caro, y lo que no alcance se debe: nunca se acaba la partida.
{const e=nueva(3,'centro'),c=ciudadDe(e);c.rep.centro=90;e.plata=1e6
 abrir(e,'suba');contratar(e,'suba');abrir(e,'bosa');contratar(e,'bosa');e.plata=0;e.inventario={cafe:0,vasos:0,agua:0,pan:0}
 for(let d=0;d<40;d++){cerrar(e);assert.ok(e.plata>=0&&e.deuda<=arriendo(e)*2);siguiente(e)}
 assert.ok(e.inventario.cafe>0&&e.inventario.vasos>0)}

// --- La ciudad en 24 horas ---
const dia=(n,hora)=>({dia:n,hora,semilla:1})
assert.deepEqual([1,6,7,8].map(n=>diaSemana(dia(n,5))),[0,5,6,0])
const sube=(id,tipo,d,h,clave)=>{assert.equal(eventoDe(id,tipo,dia(d,h))?.clave,clave,id+' '+tipo+' día '+d+' '+h+' h');if(clave)assert.ok(factor(id,tipo,dia(d,h))!==1)}
sube('suba','paradero',1,8,'pico');sube('suba','oficinas',2,13,'almuerzo');sube('teusaquillo','parque',6,18,'partido');sube('chapinero','parque',5,19,'noche')
sube('martires','paradero',3,6,'mercado');sube('kennedy','oficinas',3,6,'mercado');sube('santafe','parque',7,9,'ciclovia');sube('suba','oficinas',7,13,'domingo')
sube('suba','parque',1,15,undefined)
assert.equal(eventoDe('teusaquillo','parque',dia(2,18))?.clave,'pico','los martes no hay partido')
assert.equal(eventoDe('usme','parque',dia(7,9)),null,'sin ciclovía en la esquina')
// El evento le llega a la demanda del juego por el gancho.
{const e=nueva(1,'centro');ciudadDe(e);e.hora=8;const f=GANCHOS.gente(e,'paradero');e.hora=15;assert.ok(f>GANCHOS.gente(e,'paradero'))}

// --- Treinta días: crecer con cabeza, crecer sin caja y quedarse ---
const valor=e=>e.plata-e.deuda+Object.keys(INSUMOS).reduce((a,k)=>a+(k==='pan'?0:e.inventario[k]*INSUMOS[k].precio/INSUMOS[k].paquete),0)
function surtir(e){
 const q={frio:{cafe:100,vasos:100,agua:12,pan:40},sol:{cafe:60,vasos:60,agua:48,pan:30},lluvia:{cafe:80,vasos:80,agua:6,pan:30}}[clima(e)],quedan=Object.keys(q),lleno=k=>e.inventario[k]/q[k]
 while(quedan.length){const k=quedan.reduce((a,b)=>lleno(b)<lleno(a)?b:a);if(lleno(k)>=1||!comprar(e,k))quedan.splice(quedan.indexOf(k),1)}
}
const PASO=.25
function jugar(crece,semilla,casa,dias=30){
 const e=nueva(semilla,casa),c=ciudadDe(e);let deudas=0
 for(let d=0;d<dias;d++){
  crece(e,c);surtir(e)
  const de=t=>Math.max(0,BARRIOS[e.barrio].esquinas.findIndex(q=>q.tipo===t));let lejos=0
  while(e.hora<22){
   const q=de(e.hora<10?'paradero':e.hora<16.5?'oficinas':'parque')
   if(q!==e.esquina){e.esquina=q;e.cola=[];lejos=20}
   e.precio=BARRIOS[e.barrio].esquinas[q].tipo==='oficinas'?2:1
   tic(e,PASO,lejos<=0);lejos-=PASO;if(lejos<=0)atender(e)
  }
  cerrar(e);if(e.deuda)deudas++;siguiente(e)
  assert.ok(e.plata>=0&&e.deuda<=1e6&&Number.isFinite(e.plata))
 }
 return {valor:valor(e),deudas,puestos:Object.keys(c.puestos).length,rep:c.rep[casa]}
}
const otras=LOCALIDADES.filter(k=>!['centro','chapinero','kennedy','bolivar'].includes(k))
const siguienteSin=(c)=>otras.find(k=>!c.puestos[k])
const estrategias={
 quieto:()=>{},
 'con cabeza':(e,c)=>{const k=siguienteSin(c);if(k&&e.plata>costoAbrir(e)+120000&&abrir(e,k)==='ok')contratar(e,k)},
 'sin caja':(e,c)=>{let k;while((k=siguienteSin(c))&&abrir(e,k)==='ok')contratar(e,k)},
 'abre y no contrata':(e)=>{const k=siguienteSin(ciudadDe(e));if(k&&e.plata>costoAbrir(e)+120000)abrir(e,k)}
}
const tabla=[]
for(const casa of ['centro','chapinero','kennedy','bolivar']){
 const r={casa}
 for(const [n,f] of Object.entries(estrategias)){
  const v=[1,2,3,4,5,6].map(s=>jugar(f,s,casa))
  const media=k=>Math.round(v.reduce((a,x)=>a+x[k],0)/v.length)
  r[n]=media('valor');r[n+' deudas']=media('deudas');r[n+' puestos']=media('puestos')
 }
 tabla.push(r)
}
console.table(tabla)
const propio=Math.min(...tabla.map(r=>r.quieto))/30
assert.ok(porVecino<propio*.7,'un vecino rinde menos que atender uno mismo: '+[porVecino,propio].map(Math.round))
for(const r of tabla){
 assert.ok(r['con cabeza']>r.quieto*1.15,r.casa+': crecer con cabeza no gana')
 assert.ok(r['con cabeza puestos']>=4,r.casa+': no alcanza a crecer en 30 días')
 assert.ok(r['sin caja']<r['con cabeza']*.85,r.casa+': crecer sin caja no duele')
 assert.ok(r['sin caja deudas']>r['con cabeza deudas'],r.casa+': crecer sin caja no endeuda')
 assert.ok(r['abre y no contrata']<r.quieto,r.casa+': un puesto solo debería costar')
}

// --- Los puestos nuevos, sobre los datos reales ---
const s=await abrirSitios(),mal=[]
try{
 for(const [id,b] of Object.entries(BARRIOS)){
  for(const q of [...b.esquinas,b.proveedor]){
   await s.cargar(q.x,q.z)
   const esquina=q!==b.proveedor
   mal.push(...s.revisar(q,esquina).map(m=>id+' '+q.nombre+': '+m))
   if(!LUGARES[id])continue
   // Sobre el andén, no metido en la manzana.
   if(s.calzada(q.x,q.z)>3.6)mal.push(id+' '+q.nombre+': lejos del andén')
   if(!esquina){const e=s.libre(q.x+Math.sin(q.a)*2.6,q.z-Math.cos(q.a)*2.6,.5);if(e)mal.push(id+' llegada '+e);continue}
   // Fila y carrito corridos a un lado, para que quien atiende no tape a la clientela.
   if(Math.abs(q.lado)!==1||!s.corrido(q,q.lado))mal.push(id+' '+q.nombre+': sin lado libre')
   const cerquita=s.calles(q.x,q.z).map(c=>c[0])
   for(const n of q.nombre.split(' con '))if(!cerquita.includes(n))mal.push(id+' '+q.nombre+': no hay «'+n+'» ahí ('+cerquita.join(', ')+')')
   assert.equal(!!q.ciclovia,cerca(q.x,q.z,30).length>0,id+' '+q.nombre+': ciclovía')
  }
  if(LUGARES[id]){
   assert.equal(new Set(b.esquinas.map(q=>q.nombre)).size,b.esquinas.length,id+': esquinas repetidas')
   for(const q of b.esquinas)assert.ok(Math.hypot(q.x-b.proveedor.x,q.z-b.proveedor.z)>10,id+': proveedor encima de '+q.nombre)
  }
 }
}finally{await s.cerrar()}
assert.deepEqual(mal,[])
console.log('Vida bogotana en la ciudad: localidades, puestos, vecinos, eventos y treinta días, bien')
