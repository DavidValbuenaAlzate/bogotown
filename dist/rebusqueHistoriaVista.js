// Lo que se ve de la historia de «Vida bogotana»: la gente de la cuadra, la línea de la tarjeta y los paneles. Las
// reglas están en rebusqueHistoria.js; rebusque.js presta el panel, la tarjeta y el reloj.
import {BARRIOS,INSUMOS} from './rebusqueLogica.js'
import {PUNTOS,MEJORAS,FINALES,guion,historia,hoy,noticias,amanecer,decision,puede,elegir,encargo,aceptar,entregar,cuidar,comprarMejora} from './rebusqueHistoria.js'
import {pesos} from './arsenal.js'
import {tr,idioma} from './idioma.js'
if(idioma==='en')Object.assign((await import('./ingles.js')).default,(await import('./rebusqueHistoriaTextos.js')).default)

const {hypot,atan2,ceil,round}=Math
const AMARILLO=0xffdb61,CORAL=0xff9d8a
const nombreDe=k=>k==='cafe'?tr('café'):k==='vasos'?tr('vasos'):k==='agua'?tr('agua'):tr('pan')
const mejoraDe=k=>k==='termo'?[tr('Termo grande'),tr('Se sirve mucho más rápido.')]:k==='sombrilla'?[tr('Sombrilla'),tr('Esperan más, y con sol o lluvia llega más gente.')]:[tr('Carrito'),tr('Se ve de lejos: llega más gente.')]
const lazoDe=v=>v<0?tr('fría'):v<5?tr('cordial'):v<12?tr('cercana'):tr('de familia')

export function historiaVista({p,gente,say,tarjeta,mostrar,titulo,listo,panel,guardar,pintar,partida,activo}){
 const estilo=document.createElement('style')
 estilo.textContent=`#rebusque button.historia{display:flex;align-items:center;gap:9px;width:100%;margin-top:8px;padding:7px 12px;border-radius:14px;background:#ffffff14;text-align:left;font-weight:600;line-height:1.3}
  #rebusque button.historia svg{flex:none;width:16px;height:16px;color:var(--lime)}
  #rebusquePanel .acciones button small{display:block;font-weight:400;opacity:.75}#rebusquePanel h3{margin:16px 0 4px;font-size:15px}
  @media(max-width:700px){html body.rebusque #toast{top:calc(var(--top) + 395px)}#rebusque button.historia{margin-top:6px;min-height:34px;padding:5px 12px}}
  @media(max-height:480px){#rebusque button.historia{margin-top:5px;min-height:32px;padding:4px 10px;font-size:12px}}`
 document.head.appendChild(estilo)
 const boton=document.createElement('button')
 boton.type='button';boton.className='historia';boton.hidden=true
 boton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V4m-6 6 6-6 6 6"/></svg><span></span>'
 boton.onclick=()=>verHistoria()
 tarjeta.appendChild(boton)
 const flecha=boton.firstChild,rotulo=boton.lastChild

 // --- La gente: se crea al llegar a cada barrio y se muestra sólo cuando hace falta ---
 const barrios={}
 let gentes=null,dueno=-1,recibe=-1,cubre=false,rival=false
 function crearGente(b){
  if(barrios[b])return barrios[b]
  const g=guion(b),aqui=()=>activo()&&partida().barrio===b
  const persona=(q,i,color,ver,alHablar)=>{const [x,z]=PUNTOS[b][i];return gente.crear({nombre:q.nombre,persona:q.persona,x,z,color,activo:ver,alHablar})}
  const elenco=g.elenco.map((q,i)=>persona(q,i,AMARILLO,()=>aqui()&&(dueno===i||recibe===i),()=>hablar(i)))
  const otro=persona(g.rival,3,CORAL,()=>aqui()&&rival,()=>say(g.rival.nombre+': '+g.rival.saludo))
  // La marca del puesto que se cubre: sólo el rombo, donde quedaba su dueño.
  const marca=gente.crear({nombre:'cubrir',x:0,z:0,color:AMARILLO,activo:()=>aqui()&&cubre,alHablar:()=>say(tr('Quédese un rato: ya casi vuelve.'))})
  marca.cargando=true
  return barrios[b]={elenco,otro,marca}
 }
 // Quién se ve ahora. Lo demás lo lee activo(), que corre en cada cuadro.
 function refrescar(c){
  const e=partida(),h=historia(e)
  dueno=recibe=-1;cubre=false;rival=!!h&&h.paso>0&&e.hora>=7&&e.hora<20
  if(!h)return
  gentes=crearGente(h.barrio)
  if(!c)return
  const d=c.def
  if(c.estado==='nuevo')dueno=d.de
  else if(c.estado==='andando'){
   if(d.tipo==='traer')dueno=d.de
   else if(d.tipo==='llevar'){if(d.a!=='p')recibe=d.a}
   else{
    cubre=true
    const m=gentes.marca,[x,z]=PUNTOS[h.barrio][d.de]
    if(m.x!==x||m.z!==z){m.x=x;m.z=z;m.piso=null;m.intentos=0;m.espera=0;m.g.position.x=x;m.g.position.z=z}
    m.nombre=guion(h.barrio).elenco[d.de].nombre;m.etiqueta=tr('Puesto de {nombre}',{nombre:m.nombre})
   }
  }
  gentes.elenco.forEach((q,i)=>{q.etiqueta=i===recibe?tr('Entregar a {nombre}',{nombre:q.nombre}):i===dueno&&c.estado==='andando'?tr('Entregar a {nombre}',{nombre:q.nombre}):''})
 }
 const nombre=i=>guion(partida().historia.barrio).elenco[i].nombre
 const listoEncargo=(quien,gracias)=>{say(quien+': '+gracias);guardar();pintar()}
 function hablar(i){
  const e=partida(),c=encargo(e)
  if(panel.open||!c)return
  if(c.estado==='nuevo'&&c.def.de===i)return verEncargo(c.def)
  const r=entregar(e)
  if(r)listoEncargo(nombre(i),r)
  else if(c.def.insumo)say(tr('Todavía falta: {cosa} × {n}',{n:c.def.n-e.inventario[c.def.insumo],cosa:nombreDe(c.def.insumo)}))
 }

 // --- El reloj: lo llama rebusque.js diez veces por segundo mientras no haya un panel ---
 function tic(dt){
  const e=partida(),m=amanecer(e)
  if(m){guardar();verManana(m);return}
  const c=encargo(e)
  if(c?.estado!=='andando'||p.seat)return
  if(c.def.tipo==='cubrir'){
   const [x,z]=PUNTOS[e.historia.barrio][c.def.de]
   const r=cuidar(e,dt,hypot(p.x-x,p.z-z)<6)
   if(r)listoEncargo(nombre(c.def.de),r)
  }else if(c.def.a==='p'){
   const v=BARRIOS[e.barrio].proveedor
   if(hypot(p.x-v.x,p.z-v.z)<3.5){const r=entregar(e);if(r)listoEncargo(v.nombre,r)}
  }
 }

 // --- La línea de la tarjeta: en qué va la historia y para dónde queda ---
 const metros=m=>m<1000?tr('{n} m',{n:round(m)}):tr('{n} km',{n:(m/1000).toFixed(1)})
 let dicho='',destino=null
 function pintarLinea(){
  const e=partida(),h=historia(e),c=h&&encargo(e)
  refrescar(c)
  boton.hidden=!h
  if(!h)return
  destino=null
  let dice
  if(h.paso>=7)dice=tr('La Vuelta a Bogotá le espera. Toque para ver su historia.')
  else if(!c)dice=tr('Día {n} de 7 de su historia',{n:h.paso+1})
  else{
   const d=c.def,casa=i=>PUNTOS[h.barrio][i]
   if(c.estado==='antes')dice=tr('Día {n} de 7: a las 10 sale un encargo',{n:h.paso+1})
   else if(c.estado==='hecho')dice=tr('Encargo cumplido. Falta cerrar el día.')
   else if(c.estado==='perdido')dice=tr('El encargo se quedó sin hacer.')
   else if(c.estado==='nuevo'){destino=casa(d.de);dice=tr('{nombre} tiene un encargo',{nombre:nombre(d.de)})}
   else if(d.tipo==='cubrir'){destino=casa(d.de);dice=tr('Cubra a {nombre}: {s} s',{nombre:nombre(d.de),s:ceil(d.seg-c.seg)})}
   else if(d.tipo==='traer'){
    if(e.inventario[d.insumo]<d.n){const v=BARRIOS[h.barrio].proveedor;destino=[v.x,v.z];dice=tr('Consiga para {nombre}: {cosa} × {n}',{n:d.n,cosa:nombreDe(d.insumo),nombre:nombre(d.de)})}
    else{destino=casa(d.de);dice=tr('Lleve a {nombre}: {cosa} × {n}',{n:d.n,cosa:nombreDe(d.insumo),nombre:nombre(d.de)})}
   }else{
    const v=BARRIOS[h.barrio].proveedor
    destino=d.a==='p'?[v.x,v.z]:casa(d.a);dice=tr('Encargo para {nombre}',{nombre:d.a==='p'?v.nombre:nombre(d.a)})
   }
  }
  if(destino){
   const m=hypot(destino[0]-p.x,destino[1]-p.z)
   if(m>=4)dice+=' · '+metros(m)
   flecha.style.transform=`rotate(${atan2(destino[0]-p.x,p.z-destino[1])-p.a-(p.aim||0)}rad)`
  }
  flecha.style.display=destino?'':'none'
  if(dice!==dicho){dicho=dice;rotulo.textContent=dice}
 }

 // --- Los paneles ---
 const cita=(quien,texto)=>`<blockquote><b>${quien}:</b> ${texto}</blockquote>`
 function verEncargo(d){
  const quien=nombre(d.de)
  mostrar(titulo(tr('Un encargo de {nombre}',{nombre:quien}))+cita(quien,d.pide)+`<p>${tr('Paga {plata} y queda bien. Hay plazo hasta las 5 p. m.',{plata:pesos(d.pago)})}</p>
   <div class="acciones"><button type="button" class="si" data-op="voy">${tr('Yo voy')}</button>${listo(tr('Ahora no'),'')}</div>`)
  panel.querySelector('[data-op=voy]').onclick=()=>{aceptar(partida());panel.querySelector('.salir').click()}
 }
 function verManana(m){
  const h=partida().historia,g=guion(h.barrio)
  mostrar(titulo(tr('Día {n} de 7',{n:m.dia}))+`<p>${m.cuento}</p>${m.noticias.map(t=>`<blockquote>${t}</blockquote>`).join('')}
   ${m.dia===1?g.elenco.concat(g.rival).map(q=>`<div class="fila"><div><b>${q.nombre}</b><small>${q.oficio}</small></div></div>`).join(''):''}
   <div class="acciones">${listo(tr('A la calle'))}</div>`)
 }
 function verHistoria(){
  const e=partida(),h=historia(e)
  if(!h)return
  const g=guion(h.barrio),d=hoy(e),c=encargo(e),f=h.final&&FINALES()[h.final]
  const mejoras=Object.keys(MEJORAS).map(k=>{const [n,q]=mejoraDe(k),tiene=h.mejoras.includes(k),precio=MEJORAS[k].precio
   return `<div class="fila"><div><b>${n}</b><small>${q}</small></div><button type="button" data-k="${k}" ${tiene||e.plata<precio||e.fase!=='dia'?'disabled':''} aria-label="${tiene?tr('{cosa}: ya es suyo',{cosa:n}):tr('Comprar {cosa} por {precio}',{cosa:n,precio:pesos(precio)})}">${tiene?tr('Ya es suyo'):pesos(precio)}</button></div>`}).join('')
  const cuadra=g.elenco.concat(g.rival).map(q=>`<div class="fila"><div><b>${q.nombre}</b><small>${q.oficio}</small></div></div>`).join('')
  mostrar(titulo(f?f.titulo:tr('Mi historia: día {n} de 7',{n:h.paso+1}))+`<p>${f?f.texto:d.cuento}</p>${noticias(e).map(t=>`<blockquote>${t}</blockquote>`).join('')}
   ${c&&(c.estado==='nuevo'||c.estado==='andando')?cita(g.elenco[c.def.de].nombre,c.def.pide):''}
   <h3>${tr('Mejoras del puesto')}</h3><p><b>${tr('Caja: {plata}',{plata:pesos(e.plata)})}</b></p>${mejoras}
   <h3>${tr('La cuadra')}</h3><p>${tr('Su relación con la cuadra: {c}.',{c:lazoDe(h.lazo)})}</p>${cuadra}
   <div class="acciones fijas">${listo()}</div>`)
  for(const b of panel.querySelectorAll('[data-k]'))b.onclick=()=>{
   if(!comprarMejora(e,b.dataset.k))return
   say(tr('Mejora puesta: {cosa}',{cosa:mejoraDe(b.dataset.k)[0]}));guardar();pintar();verHistoria()
  }
 }
 // Antes de dormir: la decisión del día y, el séptimo, el final. dormir() es lo que ya hacía rebusque.js.
 function noche(dormir){
  const e=partida(),d=decision(e)
  if(!d)return dormir()
  const opciones=d.o.map((o,i)=>`<button type="button" data-i="${i}" ${puede(e,i)?'':'disabled'}>${o.texto}${o.cuesta?`<small>${puede(e,i)?tr('Cuesta {plata}',{plata:pesos(o.cuesta)}):tr('Cuesta {plata}: hoy no alcanza',{plata:pesos(o.cuesta)})}</small>`:''}</button>`).join('')
  mostrar(titulo(tr('Antes de dormir'))+`<p>${d.pregunta}</p><div class="acciones">${opciones}${listo(tr('Pensarlo un rato'),'')}</div>`)
  panel.querySelector('button:not(:disabled)').focus({preventScroll:true})
  for(const b of panel.querySelectorAll('[data-i]'))b.onclick=()=>{
   const r=elegir(e,+b.dataset.i)
   if(r==null)return
   guardar();pintar()
   const final=e.historia.paso===7?FINALES()[e.historia.final]:null
   mostrar(titulo(tr('Quedó decidido'))+`<p>${r}</p><div class="acciones">${listo(final?tr('Ver cómo terminó la semana'):tr('A dormir'))}</div>`,
    final?()=>mostrar(titulo(final.titulo)+`<p>${final.texto}</p><p><b>${tr('Se viene la Vuelta a Bogotá: inscríbase y corra con su gente. El puesto aquí sigue.')}</b></p><div class="acciones">${listo(tr('A dormir'))}</div>`,dormir):dormir)
  }
 }
 return {tic,pintar:pintarLinea,noche}
}
