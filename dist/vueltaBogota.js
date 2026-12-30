// «La Vuelta a Bogotá» en el mundo: tres etapas en bicicleta por calzadas de la ciclovía, con rivales, público y la
// meta de la etapa reina al pie de Monserrate. Se trae desde el menú de «Vida bogotana». Las reglas están en
// vueltaLogica.js. No pone motores ni balas en la vía: presta bicicletas, la cierra a los carros y mientras dura no se
// dispara (juego.js mira `carrera.corriendo`).
import {ETAPAS,RIVALES,trazar,perfil,avance,pendienteEn,corredor,tope,fatiga,comer,beber,surtir,carrera as correrRivales,sEn,pasoPor,
 META,posiciones,salidaReloj,nuevo,leer,anotar,general,premio} from './vueltaLogica.js'
import {lineas,punto} from './cicloviaRuta.js'
import {cargarPagina} from './relieve.js'
import {monturaAjena,quitarMonturaAjena,pose,rides} from './rides.js'
import {cars,ubicarAuto,circuitosCerrados} from './cars.js'
import {pilotosTrafico} from './pilotosTrafico.js'
import {cierre,cerrarCalzadas} from './calzadaCerrada.js'
import {sueloDePie} from './personajes.js'
import {arsenal,pesos} from './arsenal.js'
import {tr,idioma,region} from './idioma.js'
if(idioma==='en')Object.assign((await import('./ingles.js')).default,(await import('./vueltaTextos.js')).default)

const CLAVE='bogotown.vuelta'
const {abs,atan2,ceil,cos,floor,hypot,max,min,round,sin,PI}=Math
// Bicicletas prestadas: la urbana y la de montaña de rides.js. Ninguna tiene motor.
const BICIS=[0,1]
const CARRIL=[-1.5,0,1.5]
const PUBLICO=['mujer05','hombre12','mujer11','oficina05','hombre04','mujer14']
const PREMIO_META={volante:2000,montana:4000}
const titulos=()=>[tr('Etapa 1 · El Norte'),tr('Etapa 2 · El Centro'),tr('Etapa reina · Monserrate')]
const lemas=()=>[tr('Plana y rápida, de la 106 hacia el sur. Aquí manda la rueda.'),tr('Por la Séptima hacia el Centro, picando para arriba.'),tr('Por la ciclovía hasta la Calle 22 y de ahí pa’l cerro. La meta es en la base: a Monserrate en bici no se sube.')]
const barras=()=>[tr('¡Hágale, que ya casi!'),tr('¡Eso, sumercé! ¡Con berraquera!'),tr('¡Tome agüita, que hace calor!'),tr('¡Qué piernas, por Dios!')]
const reloj=s=>`${floor(s/60)}:${String(floor(s%60)).padStart(2,'0')}`
const metros=m=>m<1000?tr('{n} m',{n:round(m)}):tr('{n} km',{n:(m/1000).toLocaleString(region,{maximumFractionDigits:1})})

export async function vueltaBogota({T,scene,p,altura,say,hud,gente,soltar,ir,camera,red,carrera,telefono,mats,ocupado}){
 const $=s=>document.querySelector(s)
 const probar=new URLSearchParams(location.search).has('pruebas')
 let fase='no',e=0,ruta=null,g=null,R=null,t=0,salida=0,previo=null,yo=null,antes=0,cuadroId=0,pintado=0,fondo=false,shift=false,apeado=0,rueda=false,aviso=''
 const marca={k:0,s:0,lejos:0},pasadas={},enLinea=new Map()

 const estilo=document.createElement('style')
 estilo.textContent=`#vuelta{right:max(22px,env(safe-area-inset-right));top:calc(var(--top) + 64px);width:min(292px,calc(100vw - 24px));pointer-events:auto;
  background:#152021ed;border:1px solid #ffffff2e;border-radius:18px;padding:11px 14px 12px;box-shadow:0 4px 16px #0006;font-size:14px;line-height:1.35;text-align:left;font-variant-numeric:tabular-nums}
  #vuelta header,#vuelta .fila{display:flex;justify-content:space-between;gap:8px;font-weight:700}#vuelta header span:last-child{color:var(--lime)}
  #vuelta .fila{margin-top:6px}#vuelta .quien{font-size:13px;color:#c6d2cf}#vuelta .dice{min-height:19px;margin-top:4px;color:var(--lime);font-size:13px}
  #vuelta .nivel{display:grid;grid-template-columns:52px 1fr;align-items:center;gap:8px;font-size:12px;color:#c6d2cf;margin-top:5px}
  #vuelta .nivel span{height:7px;border-radius:4px;background:#ffffff26;overflow:hidden}
  #vuelta .nivel i{display:block;height:100%;background:#7fe29a;transform-origin:left;transition:transform .2s linear}
  #vuelta .nivel i.afan{background:#ff9d8a}
  #vuelta footer{display:grid;grid-template-columns:1.3fr 1fr 1fr auto;gap:6px;margin-top:9px}
  #vuelta button,#vueltaPanel button{min-height:40px;padding:8px 10px;border-radius:20px;background:#33403e;color:#fff;font-weight:600;transition:transform .14s cubic-bezier(.23,1,.32,1)}
  #vuelta button{min-width:40px;font-size:13px;white-space:nowrap}
  #vuelta button[aria-pressed=true],#vueltaPanel button.si{background:var(--lime);color:#172322}
  #vuelta button:disabled{opacity:.45}
  #vuelta button:active,#vueltaPanel button:active{transform:scale(.97)}
  #vueltaPanel{box-sizing:border-box;width:min(460px,calc(100vw - 24px));max-height:min(88dvh,720px);overflow:auto;touch-action:pan-y;overscroll-behavior:contain;
   background:#152021fa;color:#fff;border:1px solid #ffffff2e;border-radius:22px;padding:22px;font-size:15px;line-height:1.45;font-variant-numeric:tabular-nums}
  #vueltaPanel::backdrop{background:#0b141999}
  #vueltaPanel h2{margin:0 0 6px;font-size:22px;line-height:1.2;text-wrap:balance}#vueltaPanel h3{margin:16px 0 6px;font-size:15px}#vueltaPanel p{margin:0 0 12px;color:#d5dedc;text-wrap:pretty}
  #vueltaPanel ol{margin:0;padding-left:22px}#vueltaPanel li{padding:3px 0}#vueltaPanel li span{float:right}#vueltaPanel li.yo{color:var(--lime);font-weight:700}
  #vueltaPanel .acciones{display:flex;flex-direction:column;gap:9px;margin-top:16px}#vueltaPanel .acciones button{min-height:46px;text-align:left;padding-left:18px}
  #vueltaPanel button small{display:block;font-weight:400;font-size:12px;opacity:.85}
  #vuelta :focus-visible,#vueltaPanel :focus-visible{outline:3px solid var(--lime);outline-offset:2px}
  body.vuelta #mision:not(.activa),body.vuelta #trabajo,body.vuelta #plata{display:none}
  @media(max-width:700px){#vuelta{left:12px;right:12px;width:auto;top:calc(var(--top) + 190px);padding:8px 12px;font-size:13px}#vuelta .fila{margin-top:2px}#vuelta .nivel{margin-top:3px}#vuelta footer{margin-top:6px}}
  @media(max-height:480px){#vuelta{top:calc(var(--top) + 48px);width:250px;padding:6px 10px}#vuelta .quien,#vuelta .dice:empty{display:none}#vueltaPanel{max-height:94dvh;padding:14px}}
  @media(prefers-reduced-motion:reduce){#vuelta button,#vueltaPanel button,#vuelta .nivel i{transition:none}}`
 document.head.appendChild(estilo)

 const tarjeta=document.createElement('section')
 tarjeta.id='vuelta';tarjeta.hidden=true;tarjeta.setAttribute('aria-label',tr('La Vuelta a Bogotá'))
 tarjeta.innerHTML=`<header><span class="etapa"></span><span class="crono"></span></header><div class="fila"><span class="puesto"></span><span class="falta"></span></div>
  <div class="quien"></div><div class="nivel">${tr('Energía')}<span><i class="energia"></i></span></div><div class="nivel">${tr('Agua')}<span><i class="agua"></i></span></div>
  <div class="dice" role="status"></div><footer><button type="button" class="fondo" aria-pressed="false">${tr('A fondo')}</button><button type="button" class="comer"></button><button type="button" class="beber"></button><button type="button" class="dejar" aria-label="${tr('Salir de la carrera')}">×</button></footer>`
 for(const k of ['pointerdown','click'])tarjeta.addEventListener(k,ev=>ev.stopPropagation())
 hud.appendChild(tarjeta)
 const en=s=>tarjeta.querySelector(s)
 const nEtapa=en('.etapa'),nCrono=en('.crono'),nPuesto=en('.puesto'),nFalta=en('.falta'),nQuien=en('.quien'),nDice=en('.dice'),nEnergia=en('.energia'),nAgua=en('.agua'),bFondo=en('.fondo'),bComer=en('.comer'),bBeber=en('.beber')
 bFondo.onclick=()=>{fondo=!fondo;bFondo.blur()}
 bComer.onclick=()=>{if(yo&&comer(yo))aviso=tr('Bocadillo con queso: la fuerza llega de a poco');bComer.blur()}
 bBeber.onclick=()=>{if(yo&&beber(yo))aviso=tr('Agua de panela fría, ¡qué alivio!');bBeber.blur()}
 en('.dejar').onclick=()=>menu()
 const poner=(n,v)=>{if(n.textContent!==v)n.textContent=v}
 addEventListener('keydown',ev=>{
  if(fase==='no'||tapado())return
  if(ev.key==='Shift')shift=true
  else if(!ev.repeat&&ev.code==='KeyX')bComer.click()
  else if(!ev.repeat&&ev.code==='KeyZ')bBeber.click()
 })
 addEventListener('keyup',ev=>{if(ev.key==='Shift')shift=false})
 addEventListener('blur',()=>{shift=false})

 const panel=document.createElement('dialog')
 panel.id='vueltaPanel';panel.hidden=true;panel.setAttribute('aria-labelledby','vueltaTitulo')
 for(const k of ['pointerdown','click','keyup','keydown'])panel.addEventListener(k,ev=>ev.stopPropagation())
 panel.addEventListener('cancel',ev=>{ev.preventDefault();ocultar()})
 document.body.appendChild(panel)
 function mostrar(titulo,cuerpo,acciones){
  panel.innerHTML=`<h2 id="vueltaTitulo">${titulo}</h2>${cuerpo}<div class="acciones"></div>`
  const caja=panel.querySelector('.acciones')
  for(const [texto,f,clase='',detalle=''] of acciones){
   const b=document.createElement('button')
   b.type='button';b.className=clase;b.textContent=texto;b.onclick=()=>f(b)
   if(detalle){const s=document.createElement('small');s.textContent=detalle;b.append(s)}
   caja.append(b)
  }
  panel.hidden=false
  if(!panel.open){soltar();panel.showModal()}
  panel.querySelector('button.si,button')?.focus({preventScroll:true});panel.scrollTop=0
 }
 function ocultar(){if(panel.open)panel.close();panel.hidden=true}

 const guardado=()=>{try{return leer(localStorage.getItem(CLAVE))??nuevo()}catch{return nuevo()}}
 const guardar=q=>{try{localStorage.setItem(CLAVE,JSON.stringify(q))}catch{}}
 const nombreDe=i=>i<0?tr('Usted'):RIVALES[i].nombre
 const tabla=filas=>`<ol>${filas.map(f=>`<li class="${f.yo?'yo':''}">${f.nombre}<span>${f.t?reloj(f.t):tr('en carrera')}</span></li>`).join('')}</ol>`
 function laGeneral(q){
  const c=general(q)
  return c.etapas?`<h3>${tr('General: {n} de 3 etapas. La amarilla la lleva {quien}',{n:c.etapas,quien:nombreDe(c.filas[0].i)})}</h3>${tabla(c.filas.map(f=>({nombre:nombreDe(f.i),t:f.t,yo:f.i<0})))}`:''
 }
 function menu(){
  if(fase!=='no'){
   mostrar(tr('La Vuelta a Bogotá'),`<p>${titulos()[e]}</p>`,[[tr('Seguir corriendo'),ocultar,'si'],[tr('Salir de la carrera'),()=>{ocultar();salir()}]])
   return
  }
  const q=guardado(),siguiente=[0,1,2].find(i=>!q.etapas[i])??0
  const texto=`<p>${tr('Bicicleta prestada, seis rivales y toda la ciudad haciendo barra. Guarde piernas: rueda detrás de alguien, coma y tome agua.')}</p>${laGeneral(q)}`
  let acciones
  if(red.activo){
   const s=salidaReloj(Date.now())
   acciones=[[tr('Ir a la salida de las {hora}',{hora:new Date(s.t).toLocaleTimeString(region,{hour:'numeric',minute:'2-digit'})}),()=>{const r=salidaReloj(Date.now());entrar(r.etapa,r.semilla,r.t)},'si',
    titulos()[s.etapa]+' · '+tr('Todos en la sala salen al mismo tiempo')]]
  }else acciones=[0,1,2].map(i=>[titulos()[i],()=>entrar(i,crypto.getRandomValues(new Uint32Array(1))[0],0),i===siguiente?'si':'',lemas()[i]])
  if(Object.keys(q.etapas).length)acciones.push([tr('Borrar mis tiempos'),b=>{
   if(!b.dataset.seguro){b.dataset.seguro=1;b.textContent=tr('Sí, borrar mis tiempos');return}
   guardar({...nuevo(),premios:q.premios});menu()
  }])
  acciones.push([tr('Cerrar'),ocultar])
  mostrar(tr('La Vuelta a Bogotá'),texto,acciones)
 }

 // --- La bicicleta, los rivales, el público y lo que se pinta en la calle ---
 let bici=null,rivales=null,pilotos=null,publico=null,adornos=null
 const caja=new T.BoxGeometry(1,1,1)
 function montura(spec){const q=monturaAjena(spec);q.spec=spec;q.marcha=0;q.activo=false;return q}
 function alistar(){
  if(rivales)return
  rivales=RIVALES.map((_,i)=>montura(BICIS[i%BICIS.length]))
  // La misma gente sobre bicicleta del tráfico; mientras llega queda el piloto sencillo.
  pilotosTrafico({T,scene,ligeros:rivales,telefono}).then(r=>{pilotos=r},x=>console.warn('Rivales de la Vuelta',x))
  publico=PUBLICO.map((modelo,i)=>{const q=gente.crear({nombre:'publico'+i,persona:modelo,x:0,z:0,a:0,color:0xffdb61,activo:()=>fase!=='no',alHablar:()=>say(barras()[i%4])});q.marca.visible=false;q.etiqueta=tr('Saludar a la barra');return q})
 }
 const en2=[0,0,0,0]
 // Punto de la ruta a s metros, corrido `d` metros a la derecha: deja [x, z, rumbo, índice] en en2.
 function lugar(s,d){
  const u=max(0,min(ruta.n-1.001,s/ruta.paso)),k=u|0,f=u-k,q=ruta.p
  const dx=q[2*k+2]-q[2*k],dz=q[2*k+3]-q[2*k+1],L=hypot(dx,dz)||1,lado=max(-ruta.ancho[k]+.6,min(ruta.ancho[k]-.6,d))
  en2[0]=q[2*k]+dx*f-dz/L*lado;en2[1]=q[2*k+1]+dz*f+dx/L*lado;en2[2]=atan2(dx,-dz);en2[3]=k
  return en2
 }
 const suelo=(k,x,z)=>altura(x,z)+ruta.nivel[k]+.19
 // Cinta en el piso, de a 200 m para que lo que no se ve no se dibuje, y un arco en cada punto importante.
 function adornar(){
  adornos=new T.Group();adornos.userData.sinPiso=true
  for(let desde=0;desde<ruta.n-1;desde+=40){
   const n=min(41,ruta.n-desde),pos=new Float32Array(6*n),ind=[]
   for(let i=0;i<n;i++){
    const k=desde+i,s=k*ruta.paso
    for(let lado=0;lado<2;lado++){
     const [x,z]=lugar(s,lado?.14:-.14)
     pos.set([x,suelo(k,x,z)+.035,z],6*i+3*lado)
    }
    if(i)ind.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals();geo.computeBoundingSphere()
   adornos.add(new T.Mesh(geo,mats.warm))
  }
  const et=ETAPAS[e],arcos=[1,ruta.largo,et.volante*ruta.largo,et.avituallamiento*ruta.largo]
  if(et.montana)arcos.push(et.montana*ruta.largo-12)
  arcos.forEach((s,i)=>{
   const [x,z,a,k]=lugar(s,0),ancho=ruta.ancho[k]+.2,y=suelo(k,x,z),arco=new T.Group()
   const pieza=(px,py,sx,sy,sz)=>{const m=new T.Mesh(caja,mats.warm);m.position.set(px,py,0);m.scale.set(sx,sy,sz);arco.add(m)}
   // Salida y meta, con pancarta ancha; las demás, delgadas.
   for(const lado of [-1,1])pieza(lado*ancho,2.2,.14,4.4,.14)
   pieza(0,4.4,2*ancho,i<2?.7:.22,.1)
   if(i===3)pieza(ancho+.7,.45,1,.9,1)
   arco.position.set(x,y,z);arco.rotation.y=-a;adornos.add(arco)
  })
  scene.add(adornos)
  // El público, en los dos andenes de la salida y de la meta.
  publico.forEach((q,i)=>{
   const [x,z,a,k]=lugar(i<3?6+2.6*i:ruta.largo-4-2.6*(i-3),0),lado=i%2?1:-1,d=ruta.ancho[k]+1.3
   q.x=x+cos(a)*lado*d;q.z=z+sin(a)*lado*d
   q.g.position.set(q.x,sueloDePie(altura,q.x,q.z),q.z);q.g.rotation.y=atan2(x-q.x,z-q.z)
   Object.assign(q,{orientado:true,piso:null,intentos:0,espera:0})
  })
 }
 function desadornar(){
  if(!adornos)return
  scene.remove(adornos)
  for(const o of adornos.children)if(o.isMesh)o.geometry.dispose()
  adornos=null
 }
 // Casillas de 16 m con los puntos de la ruta: así preguntar si algo cae en la vía no recorre toda la etapa.
 let casillas=null
 const casilla=(x,z)=>floor(x/16)*4096+floor(z/16)
 function enCarrera(x,z){
  for(let i=-16;i<=16;i+=16)for(let j=-16;j<=16;j+=16){
   const l=casillas.get(casilla(x+i,z+j));if(!l)continue
   for(let m=0;m<l.length;m++){const k=l[m];if((x-ruta.p[2*k])**2+(z-ruta.p[2*k+1])**2<(ruta.ancho[k]+2.5)**2)return true}
  }
  return false
 }
 function cerrarVia(){
  if(cierre.dentro)return
  cerrarCalzadas(enCarrera,circuitosCerrados?.(enCarrera)??null)
 }
 // Lo que la ciclovía real no puede tener cerca de un niño: quien juega y cada rival.
 carrera.peligros=lista=>{if(fase==='no')return;lista.push(p);for(const q of rivales)if(q.activo)lista.push(q)}

 // --- Entrar y salir ---
 const hora=h=>{const c=$('#hora');c.value=h;c.oninput();c.onchange()}
 let cargando=false
 async function entrar(etapa,semilla,enPunto){
  const c=p.seat
  if(cargando||fase!=='no')return
  if(ocupado()||c&&!c.ride&&(!cars.includes(c)||c.pool)){say(tr('Termina lo que estás haciendo y vuelve a intentarlo'));return}
  cargando=true;ocultar()
  try{
   const nueva=trazar(etapa,lineas,punto)
   const paginas=[];for(let k=0;k<nueva.n;k+=20)paginas.push(cargarPagina(nueva.p[2*k],nueva.p[2*k+1]))
   await Promise.all(paginas)
   previo={x:p.x,z:p.z,a:p.a,hora:Number($('#hora').value),seat:c}
   e=etapa;ruta=nueva;g=perfil(ruta,altura)
   casillas=new Map();for(let k=0;k<ruta.n;k++){const i=casilla(ruta.p[2*k],ruta.p[2*k+1]),l=casillas.get(i);l?l.push(k):casillas.set(i,[k])}
   const [x,z,a]=lugar(0,0)
   await ir(x,z,a,'La Vuelta a Bogotá')
   if(hypot(p.x-x,p.z-z)>30){previo=null;say(tr('No se pudo llegar a la salida'));return}
   alistar();adornar();cerrarVia();hora(9)
   bici??=montura(BICIS[0])
   Object.assign(bici,{x,z,a,nivel:0,tomado:true,px:null,pz:null});bici.obj.visible=true;pose(bici)
   if(!rides.includes(bici))rides.push(bici)
   Object.assign(p,{x,z,a,seat:bici,v:0,steer:0,aim:0,pitch:0});carrera.tablero()
   // El juego estaciona un carro junto a quien viaja: se corre detrás de la raya.
   let atras=16
   for(const q of cars)if(hypot(q.x-x,q.z-z)<14){ubicarAuto(q,x-atras*Math.sin(a),z+atras*Math.cos(a),a);atras+=7}
   R=correrRivales(ruta,g,e,semilla)
   yo=corredor();Object.assign(marca,{k:0,s:0,lejos:0});enLinea.clear()
   for(const k in pasadas)delete pasadas[k]
   fase='espera';salida=enPunto;t=enPunto?(Date.now()-enPunto)/1000:-6;fondo=false;apeado=0;aviso=''
   carrera.corriendo=true;tarjeta.hidden=false;document.body.classList.add('vuelta')
   poner(nEtapa,titulos()[e])
   say(tr('Le prestaron una bicicleta. Pedalee con W o la palanca; «A fondo» o Shift para apretar; X come y Z bebe.'))
   cancelAnimationFrame(cuadroId);antes=0;cuadroId=requestAnimationFrame(cuadro)
  }catch(x){console.warn('La Vuelta',x);say(tr('No se pudo preparar la etapa'))}
  finally{cargando=false}
 }
 async function salir(volver=true){
  if(fase==='no')return
  fase='no';carrera.corriendo=false;cancelAnimationFrame(cuadroId)
  tarjeta.hidden=true;document.body.classList.remove('vuelta');ocultar()
  for(const q of rivales){q.activo=false;q.obj.visible=false}
  pilotos?.pintar(camera,0)
  desadornar()
  if(cierre.dentro===enCarrera)cerrarCalzadas(null)
  const i=rides.indexOf(bici);if(i>=0)rides.splice(i,1)
  bici.obj.visible=false;if(p.seat===bici){p.seat=null;p.v=0}
  carrera.tablero()
  const q=previo;previo=null
  hora(q.hora)
  // Si viajó por el mapa o volvió a empezar, ya está en otra parte: no se le mueve.
  if(!volver)return
  await ir(q.x,q.z,q.a,'La Vuelta a Bogotá')
  const c=q.seat
  if(c&&hypot(p.x-q.x,p.z-q.z)<40){
   // Devolver lo que traía, donde estaba.
   Object.assign(p,{x:q.x,z:q.z,a:q.a,seat:c,v:0,steer:0})
   if(c.ride){Object.assign(c,{x:q.x,z:q.z,a:q.a,tomado:true,px:null,pz:null});c.obj.visible=true;pose(c)}
   else{ubicarAuto(c,q.x,q.z,q.a);c.obj.visible=true;c.desplazado=true}
   carrera.tablero()
  }
  say(tr('Devolvió la bicicleta. Todo quedó como estaba.'))
 }

 // --- La carrera ---
 const tapado=()=>panel.open||document.hidden||!$('#help').hidden||!$('#barrio').hidden||!$('#loading').hidden
 // Quienes en la sala salieron de la misma raya. Sus tiempos los mide este navegador: no hay árbitro.
 function mirarSala(){
  if(!salida)return
  for(const o of red.puntos()){
   let q=enLinea.get(o.id)
   if(!q){
    if(t>20||hypot(o.x-ruta.p[0],o.z-ruta.p[1])>40)continue
    enLinea.set(o.id,q={nombre:o.nombre,m:{k:0,s:0,lejos:0},s:0,fin:null,x:0,z:0})
   }
   q.x=o.x;q.z=o.z
   if(fase==='espera'||q.fin!=null)continue
   q.s=avance(ruta,q.m,o.x,o.z).s
   if(q.s>=ruta.largo-META)q.fin=t
  }
 }
 function moverRivales(){
  const salidaJunta=max(0,1-max(0,t)/8)
  for(let i=0;i<rivales.length;i++){
   const q=rivales[i],c=R[i],s=sEn(c,t),adelanto=sEn(c,t+1)-s
   // En la salida van en dos filas delante; luego cada quien por su carril.
   const [x,z,a,k]=lugar(min(ruta.largo,s+(3+2.2*floor(i/3))*salidaJunta),CARRIL[i%3])
   q.x=x;q.z=z;q.a=a;q.nivel=ruta.nivel[k];q.marcha=t>0?adelanto:0
   // Quien llegó sale de la vía.
   q.activo=t<c.fin+4
   q.obj.visible=q.activo&&(x-p.x)**2+(z-p.z)**2<260**2
   if(q.obj.visible)pose(q)
  }
  pilotos?.pintar(camera,.016)
 }
 function hayRueda(){
  for(let i=0;i<R.length;i++){const q=rivales[i],d=sEn(R[i],t)-marca.s;if(q.activo&&d>1&&d<8&&hypot(q.x-p.x,q.z-p.z)<9)return true}
  for(const q of enLinea.values()){const d=q.s-marca.s;if(d>1&&d<8&&hypot(q.x-p.x,q.z-p.z)<9)return true}
  return false
 }
 const delante=(s,cuando)=>R.filter(c=>pasoPor(c,s)<cuando).length+[...enLinea.values()].filter(q=>q.s>=s).length
 function cuadro(ahora){
  if(fase==='no')return
  cuadroId=requestAnimationFrame(cuadro)
  const dt=antes?min(.1,(ahora-antes)/1000):0
  antes=ahora
  const quieto=tapado()
  // En línea el reloj no se detiene: es el mismo para todos.
  if(salida)t=(Date.now()-salida)/1000
  if(quieto)return
  const paso=dt*(probar&&globalThis.__vueltaRapido||1)
  if(!salida)t+=paso
  if(p.seat&&p.seat!==bici){say(tr('Cambió de vehículo: abandonó la etapa'));salir(false);return}
  if(hypot(p.x-ruta.p[2*marca.k],p.z-ruta.p[2*marca.k+1])>600){say(tr('Se fue muy lejos: abandonó la etapa'));salir(false);return}
  cerrarVia()
  if(fase==='espera'){
   if(t>=0){fase='carrera';aviso=tr('¡Salieron! ¡Hágale!')}
   else if(p.seat){p.v=0;const [x,z]=lugar(0,0);if(hypot(p.x-x,p.z-z)>6)Object.assign(p,{x,z})}
  }
  moverRivales()
  if(fase==='espera'){mirarSala();pintar(ahora);return}
  avance(ruta,marca,p.x,p.z)
  const s=yo.s=marca.s,pend=pendienteEn(ruta,g,s),v=p.seat?abs(p.v):0
  if(fase==='carrera'){
   mirarSala()
   rueda=hayRueda()
   fatiga(yo,paso,{v,g:pend,rueda})
   const cap=tope(yo,{g:pend,fondo:fondo||shift,rueda})
   if(p.seat&&p.v>cap)p.v=max(cap,p.v-8*dt)
   apeado=p.seat?0:apeado+paso
   if(apeado>25){say(tr('Dejó la bicicleta: abandonó la etapa'));salir(false);return}
   metas(s)
   if(s>=ruta.largo-META)llegar()
  }
  pintar(ahora)
 }
 function metas(s){
  const et=ETAPAS[e]
  if(!pasadas.comida&&s>=et.avituallamiento*ruta.largo){pasadas.comida=true;surtir(yo);aviso=tr('Avituallamiento: bolsillos llenos otra vez')}
  for(const k of ['volante','montana']){
   if(!et[k]||pasadas[k]||s<et[k]*ruta.largo)continue
   pasadas[k]=true
   const puesto=delante(et[k]*ruta.largo,t)+1,plata=puesto===1&&!guardado().etapas[e]?PREMIO_META[k]:0
   if(plata)arsenal.sumar(plata)
   say((k==='volante'?tr('Meta volante: pasó de {n}.',{n:puesto}):tr('Premio de montaña: coronó de {n}.',{n:puesto}))+(plata?' +'+pesos(plata):''))
  }
 }
 function llegar(){
  fase='meta';yo.fin=t
  const q=guardado()
  const otros=[...enLinea.values()].map(o=>({nombre:o.nombre.replace(/[&<>"]/g,''),fin:o.fin,s:o.s,t:o.fin}))
  const filas=posiciones([{nombre:tr('Usted'),fin:t,s:ruta.largo,t,yo:true},...R.map(c=>({nombre:c.nombre,fin:c.fin,s:ruta.largo,t:c.fin})),...otros])
  const puesto=filas.findIndex(f=>f.yo)+1
  const plata=premio(q,e,puesto)
  anotar(q,e,t,R.map(c=>c.fin));guardar(q)
  if(plata)arsenal.sumar(plata)
  const dice=puesto===1?tr('¡Ganó la etapa! Se oyó el grito hasta Soacha.'):puesto<=3?tr('¡Podio, sumercé! Hoy se invita el chocolate.'):tr('Llegó, que ya es bastante. Mañana se madruga más.')
  const acciones=[]
  if(!salida&&e<2)acciones.push([tr('Correr la siguiente etapa'),async()=>{const n=e+1;await salir(false);entrar(n,crypto.getRandomValues(new Uint32Array(1))[0],0)},'si'])
  acciones.push([tr('Devolver la bicicleta'),()=>salir(),acciones.length?'':'si'])
  mostrar(tr('Puesto {n} en {tiempo}',{n:puesto,tiempo:reloj(t)}),`<p>${dice}${plata?' '+tr('Premio: {plata}.',{plata:pesos(plata)}):''}</p>${tabla(filas)}${general(q).etapas>1?laGeneral(q):''}`,acciones)
 }
 function pintar(ahora){
  if(ahora-pintado<150)return
  pintado=ahora
  let adelante=0,quien=null,d=Infinity
  const mirar=(nombre,s,llego)=>{if(llego||s>marca.s){adelante++;if(s-marca.s<d&&!llego){d=s-marca.s;quien=nombre}}}
  for(const c of R)mirar(c.nombre,sEn(c,t),t>=c.fin)
  for(const q of enLinea.values())mirar(q.nombre,q.s,q.fin!=null)
  poner(nCrono,t<0?tr('Sale en {t}',{t:reloj(ceil(-t))}):reloj(yo.fin??t))
  poner(nPuesto,tr('Puesto {n} de {m}',{n:adelante+1,m:1+R.length+enLinea.size}))
  poner(nFalta,tr('Faltan {m}',{m:metros(max(0,ruta.largo-marca.s))}))
  poner(nQuien,quien?tr('Adelante: {nombre}, a {m}',{nombre:quien,m:metros(d)}):adelante?tr('Los de adelante ya llegaron'):tr('Va de primero'))
  poner(nDice,!p.seat?tr('Vuelva a la bicicleta antes de {n} s',{n:max(0,ceil(25-apeado))}):marca.lejos>=22?tr('Fuera de ruta: vuelva a la línea por donde la dejó'):
   yo.energia<.2?tr('¡La pájara! Coma algo y baje el ritmo'):yo.agua<.25?tr('Tome agua, que se está secando'):rueda?tr('A rueda: está ahorrando'):aviso)
  nEnergia.style.transform=`scaleX(${yo.energia})`;nEnergia.className='energia'+(yo.energia<.25?' afan':'')
  nAgua.style.transform=`scaleX(${yo.agua})`;nAgua.className='agua'+(yo.agua<.25?' afan':'')
  bFondo.setAttribute('aria-pressed',fondo||shift)
  poner(bComer,tr('Comer {n}',{n:yo.bocadillos}));bComer.disabled=!yo.bocadillos
  poner(bBeber,tr('Beber {n}',{n:yo.botellas}));bBeber.disabled=!yo.botellas
 }

 if(probar)globalThis.__vuelta={get estado(){return {fase,e,t,s:marca.s,k:marca.k,lejos:marca.lejos,largo:ruta?.largo,yo,rueda,salida,sala:[...enLinea.values()].map(q=>({nombre:q.nombre,s:q.s,fin:q.fin}))}},
  get p(){return p},get ruta(){return ruta},get rivales(){return rivales},get bici(){return bici},get pilotos(){return pilotos},entrar,salir,menu,
  saltar(s){Object.assign(marca,{k:round(s/ruta.paso),s});const [x,z,a]=lugar(s,0);Object.assign(p,{x,z,a});t=max(t,s/7)}}
 return {menu,get activa(){return fase!=='no'}}
}
