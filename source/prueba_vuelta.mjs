// node source/prueba_vuelta.mjs
// «La Vuelta a Bogotá» sin navegador: las tres rutas sobre calzadas reales, el reloj de salida, la energía, correr con
// cabeza contra ir a fondo, el guardado y los niños de la ciclovía.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {ETAPAS,META,RIVALES,CADA,trazar,perfil,avance,pendienteEn,corredor,tope,fatiga,comer,beber,correr,piloto,carrera,sEn,posiciones,salidaReloj,
 nuevo,leer,anotar,general,premio} from '../dist/vueltaLogica.js'
import {lineas,punto} from '../dist/cicloviaRuta.js'
import {crearRed,celdasDe,celda} from './ciclovia/red.mjs'
const {hypot,abs,cos,sin,min,max,round}=Math
const leerArchivo=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')

// Alturas de dist/ciudad, como en el juego.
globalThis.fetch=async u=>{const f=new URL('../dist/'+u.split('?')[0],import.meta.url);return existsSync(f)?new Response(readFileSync(f)):new Response('',{status:404})}
const {cargarRelieve,cargarPagina,altura}=await import('../dist/relieve.js')
await cargarRelieve()

assert.equal(ETAPAS.length,3)
const rutas=ETAPAS.map((e,i)=>trazar(i,lineas,punto))
for(const r of rutas)for(let k=0;k<r.n;k+=20)await cargarPagina(r.p[2*k],r.p[2*k+1])
const perfiles=rutas.map(r=>perfil(r,altura))

// La ruta es continua, va por calzada (su eje y un carril a cada lado) y no atraviesa predios.
const dentroDe=(x,z,a)=>{let d=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const [xi,zi]=a[i],[xj,zj]=a[j];if((zi>z)!==(zj>z)&&x<xi+(xj-xi)*(z-zi)/(zj-zi))d=!d}return d}
for(const [i,r] of rutas.entries()){
 const xz=Array.from({length:r.n},(_,k)=>[r.p[2*k],r.p[2*k+1]]),red=crearRed(celdasDe([xz])),ids=celdasDe([xz])
 const muros=ids.flatMap(id=>(celda(id)?.[1]||[]).map(q=>q[3].map(([a,b])=>[a/10,b/10])))
 let fuera=0,muro=0,n=0
 for(let k=0;k<r.n;k++){
  const [x,z]=xz[k]
  if(k){const d=hypot(x-xz[k-1][0],z-xz[k-1][1]);assert.ok(d>.5&&d<=r.paso+.5,`etapa ${i}: salto de ${d.toFixed(1)} m en ${k*r.paso}`)}
  const [u,v]=xz[min(r.n-1,k+1)],[a,b]=xz[max(0,k-1)],L=hypot(u-a,v-b)||1,nx=-(v-b)/L,nz=(u-a)/L
  for(const lado of [0,-1.2,1.2]){
   const X=x+nx*lado,Z=z+nz*lado;n++
   if(!red.cerca(X,Z,9).some(c=>c.d<=c.e.w+.8))fuera++
   if(muros.some(m=>dentroDe(X,Z,m)))muro++
  }
 }
 assert.ok(fuera/n<.01,`etapa ${i}: ${(100*fuera/n).toFixed(1)} % fuera de calzada`)
 assert.equal(muro,0,`etapa ${i}: atraviesa ${muro} muros`)
}
// Ningún pretil de los pasos a desnivel queda en el camino: la bicicleta cabe por el eje y medio metro a cada lado.
{const {offsetPaso,excavado,permitePaso}=await import('../dist/desniveles.js')
 for(const [i,r] of rutas.entries())for(const lado of [-.5,0,.5])for(let s=0,n=0;s<r.largo-1;s+=.25){
  const u=s/r.paso,k=min(r.n-2,Math.floor(u)),f=u-k,dx=r.p[2*k+2]-r.p[2*k],dz=r.p[2*k+3]-r.p[2*k+1],L=hypot(dx,dz)
  const x=r.p[2*k]+dx*f-dz/L*lado,z=r.p[2*k+1]+dz*f+dx/L*lado,a=Math.atan2(dx,-dz)
  n=offsetPaso(x,z,a,n)
  if(n>-.3)assert.ok(!excavado(x,z,.61)||permitePaso(x,z,a,n,false,.61),`etapa ${i}: pretil en ${s} m, ${lado} m al lado`)
 }}
// La etapa reina sube y llega a la base de Monserrate, no más arriba: el sendero es de escalones.
{const r=rutas[2],x=r.p[2*r.n-2],z=r.p[2*r.n-1];assert.ok(hypot(x-2960,z-7725)<30,'meta en la base del cerro')
 assert.ok(altura(x,z)-altura(r.p[0],r.p[1])>60,'sube más de 60 m')}

// Progreso: sólo se avanza recorriendo; un atajo no cuenta.
{const r=rutas[0],m={k:0,s:0,lejos:0}
 for(let k=0;k<200;k+=2)avance(r,m,r.p[2*k],r.p[2*k+1])
 assert.ok(abs(m.s-198*r.paso)<=r.paso*2&&m.lejos<1,'sigue la ruta')
 const s=m.s;avance(r,m,r.p[2*r.n-2],r.p[2*r.n-1]);assert.ok(m.s-s<=80&&m.lejos>30,'sin atajos')}

// Rivales y jugador cruzan la misma raya: 8 m antes del final de la ruta.
for(const [i,r] of rutas.entries())for(const q of carrera(r,perfiles[i],i,7)){
 const s=sEn(q,q.fin-.01);assert.ok(s>r.largo-META-12&&s<r.largo-META+2,`etapa ${i}: ${q.nombre} termina en ${s.toFixed(0)} de ${r.largo.toFixed(0)}`)
}

// El reloj: cada 15 minutos exactos de UTC, la misma etapa y la misma semilla para todos.
{const t=Date.UTC(2026,11,29,13,2,11),a=salidaReloj(t),b=salidaReloj(t+9*6e4)
 assert.deepEqual(a,b);assert.equal(a.t,Date.UTC(2026,11,29,13,15));assert.equal(a.t%CADA,0)
 const c=salidaReloj(a.t+1);assert.equal(c.t,a.t+CADA);assert.equal(c.etapa,(a.etapa+1)%3);assert.notEqual(c.semilla,a.semilla)
 assert.equal(salidaReloj(a.t-1000).t,a.t,'un segundo antes todavía es esa salida')}

// Energía: a fondo cansa más, la rueda ahorra, la subida pesa, comer y beber recuperan y el cuerpo vacío anda despacio.
{const gasto=(o)=>{const c=corredor();for(let i=0;i<600;i++)fatiga(c,.1,o);return 1-c.energia}
 const ritmo=gasto({v:tope(corredor(),{}),g:0}),fondo=gasto({v:tope(corredor(),{fondo:true}),g:0})
 assert.ok(fondo>3*ritmo,`fondo ${fondo} ritmo ${ritmo}`)
 assert.ok(gasto({v:7,g:0,rueda:true})<gasto({v:7,g:0})*.8,'la rueda ahorra')
 assert.ok(gasto({v:5,g:.07})>gasto({v:5,g:0}),'subir pesa')
 assert.ok(tope(corredor(),{g:.07})<tope(corredor(),{})*.75,'subiendo se va más despacio')
 assert.ok(tope(corredor(),{fondo:true})<=10,'la bicicleta no pasa de 36 km/h')
 const c=corredor();c.energia=0;assert.ok(tope(c,{fondo:true})<4,'la pájara')
 c.agua=.2;assert.ok(comer(c)&&beber(c));assert.ok(c.agua>.6)
 for(let i=0;i<300;i++)fatiga(c,.1,{v:5,g:0})
 assert.ok(c.energia>.15,'el bocadillo llega de a poco')
 c.bocadillos=0;assert.equal(comer(c),false);c.botellas=0;assert.equal(beber(c),false)}

// Rivales: seis caracteres distintos, sin género en quien juega, y la misma semilla da la misma carrera.
assert.equal(RIVALES.length,6);assert.equal(new Set(RIVALES.map(r=>r.modo)).size,6)
assert.deepEqual(carrera(rutas[0],perfiles[0],0,5).map(c=>c.fin),carrera(rutas[0],perfiles[0],0,5).map(c=>c.fin))
assert.notDeepEqual(carrera(rutas[0],perfiles[0],0,5).map(c=>c.fin),carrera(rutas[0],perfiles[0],0,6).map(c=>c.fin))

// Correr con cabeza gana a ir a fondo, en las tres etapas y con cualquier semilla; y todo dura entre 4 y 8 minutos.
for(let e=0;e<3;e++){
 const cabeza=piloto(rutas[e],perfiles[e],e,'cabeza'),fondo=piloto(rutas[e],perfiles[e],e,'fondo')
 console.log(`${ETAPAS[e].id}: ${round(rutas[e].largo)} m · cabeza ${cabeza.fin.toFixed(0)} s · a fondo ${fondo.fin.toFixed(0)} s`)
 assert.ok(cabeza.fin<fondo.fin-10,`etapa ${e}: a fondo no puede ganar`)
 assert.ok(cabeza.fin>240&&cabeza.fin<480,`etapa ${e}: ${cabeza.fin} s`)
 for(let s=1;s<=10;s++){
  const R=carrera(rutas[e],perfiles[e],e,s),t=R.map(c=>c.fin).sort((a,b)=>a-b)
  assert.ok(t[0]>240&&t[5]<600,`etapa ${e} semilla ${s}: ${t[0]}…${t[5]}`)
  assert.ok(cabeza.fin<t[5],'se le puede ganar a alguien')
  assert.ok(fondo.fin>t[0],`etapa ${e} semilla ${s}: a fondo no gana la carrera`)
  for(const c of R){let ant=0;for(let q=0;q<=c.fin;q+=7){const x=sEn(c,q);assert.ok(x>=ant&&x<=rutas[e].largo);ant=x}}
 }
}

// Posiciones: llegados por tiempo, los demás por distancia.
assert.deepEqual(posiciones([{n:'a',s:100},{n:'b',s:500,fin:300},{n:'c',s:400},{n:'d',s:500,fin:290}]).map(q=>q.n),['d','b','c','a'])

// Guardado: ida y vuelta, lo dañado no se carga, la general suma etapas y el premio no se cobra dos veces.
{const g=nuevo();anotar(g,0,300,[310,290,320,330,340,350]);assert.deepEqual(leer(JSON.stringify(g)),g)
 for(const mal of [null,'','{','[]','null','{"v":0}','{"v":1,"etapas":3}','{"v":1,"etapas":{"0":{"yo":"x","r":[]}}}'])assert.equal(leer(mal),null,String(mal))
 anotar(g,1,400,[390,410,420,430,440,450])
 const t=general(g);assert.equal(t.etapas,2);assert.equal(t.filas.length,7)
 assert.equal(t.filas.find(f=>f.i===-1).t,700);assert.ok(t.filas.every((f,i,a)=>!i||a[i-1].t<=f.t))
 const p=premio(g,0,2);assert.ok(p>0);assert.equal(premio(g,0,2),0);assert.ok(premio(g,0,1)>0);assert.equal(premio(g,0,3),0)
 assert.equal(leer(JSON.stringify(g)).premios[0],g.premios[0])}

// --- Los niños de la ciclovía no corren peligro ---
// Con la ciclovía abierta, quien juega y cada rival cuentan como peligro: ningún niño a menos de 80 m de la carrera.
{const {flujo}=await import('../dist/cicloviaFlujo.js')
 for(const e of [0,1]){
  const r=rutas[e],R=carrera(r,perfiles[e],e,3),ids=new Set(ETAPAS[e].trozos.map(t=>t[0]))
  const ls=lineas.filter(l=>ids.has(l.id)),F=flujo({lineas:ls,semilla:7,cupo:140,hora:10.5}),riesgos=[{},{},{},{},{},{},{}]
  let cerca=0,ninos=0
  for(let q=0;q<120;q+=.1){
   for(let i=0;i<7;i++){const s=i<6?sEn(R[i],q):min(r.largo,q*7),k=min(r.n-1,round(s/r.paso));riesgos[i].x=r.p[2*k];riesgos[i].z=r.p[2*k+1]}
   const yo=riesgos[6];F.avanzar(.1,{x:yo.x,z:yo.z,a:0,v:7,seat:{ride:true,tipo:'bike'}},false,riesgos)
   if(q<2)continue
   for(const a of F.actores)if(a.vivo&&(a.clase==='biciNino'||a.clase==='biciSilla')){ninos++;if(riesgos.some(p=>hypot(a.x-p.x,a.z-p.z)<60))cerca++}
  }
  assert.equal(cerca,0,`etapa ${e}: ${cerca} muestras con niños junto a la carrera (${ninos} con niños)`)
 }}
// Sin motores ni balas: la carrera sólo presta bicicletas, cierra la vía a los carros, y en el juego no se dispara.
{const s=leerArchivo('dist/vueltaBogota.js'),j=leerArchivo('dist/juego.js')
 assert.match(s,/montura\(BICIS\[/);assert.equal(s.match(/monturaAjena\(/g).length,1);assert.match(s,/const BICIS=\[0,1\]/);assert.match(s,/cerrarCalzadas\(/)
 assert.doesNotMatch(s,/arsenal\.(comprar|equipar)|new T\.Mesh\w*Material/)
 assert.match(j,/habilitado:\(\)=>[^\n]*!carrera\.corriendo/,'sin disparos durante la etapa')
 assert.match(j,/motores:l=>\{red\.motores\(l\);carrera\.peligros\?\.\(l\)\}/,'la ciclovía sabe dónde va la carrera')
 assert.match(leerArchivo('dist/rebusque.js'),/import\('\.\/vueltaBogota\.js'\)/,'se trae al entrar')
 assert.doesNotMatch(j+leerArchivo('dist/index.html'),/(from |import\()'\.\/vuelta/,'no viaja con el arranque')}
console.log('La Vuelta: rutas, reloj, energía, estrategia, guardado y niños, todo bien')
