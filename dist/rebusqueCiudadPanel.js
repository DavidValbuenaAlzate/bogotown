// «Mi negocio»: las localidades, los puestos abiertos y lo que deja cada uno, en el panel de «Vida bogotana».
// Las reglas están en rebusqueCiudad.js; aquí sólo se pinta y se pulsa.
import {BARRIOS} from './rebusqueLogica.js'
import {LOCALIDADES,LOCALIDAD,REP_ABRIR,AGENDA,diaSemana,eventoDe,ciudadDe,vecinoDe,costoAbrir,abrir,contratar,cambiarEsquina,puedeViajar,viajar} from './rebusqueCiudad.js'
import {pesos} from './arsenal.js'
import {tr,idioma} from './idioma.js'
if(idioma==='en')Object.assign((await import('./ingles.js')).default,(await import('./rebusqueCiudadTextos.js')).default)

const {floor,abs}=Math
const conSigno=n=>(n<0?'−':'+')+pesos(abs(n))
const diaDe=d=>[tr('Lunes'),tr('Martes'),tr('Miércoles'),tr('Jueves'),tr('Viernes'),tr('Sábado'),tr('Domingo')][d]
const eventoTexto=k=>k==='partido'?tr('Partido en El Campín: 4 a 8 p. m., Teusaquillo se llena.'):
 k==='noche'?tr('Noche de Chapinero: de 6 a 8 p. m. la calle no quiere irse a dormir.'):
 k==='mercado'?tr('Plaza de mercado: de 5 a 8 a. m., Paloquemao y Corabastos madrugan con hambre.'):
 k==='ciclovia'?tr('Ciclovía: de 7 a. m. a 2 p. m., las esquinas sobre la ruta venden más.'):
 k==='domingo'?tr('Domingo: las oficinas están cerradas.'):
 k==='almuerzo'?tr('Almuerzo de oficinas: de 12 a 2 salen por su tinto.'):tr('Hora pico: 7 a 9 y 5 a 7, el paradero no da abasto.')
const percanceTexto=k=>k==='lluvia'?tr('llovió'):k==='trancon'?tr('llegó tarde por el trancón'):k==='operativo'?tr('operativo de espacio público: tocó recoger un rato'):k==='competencia'?tr('pusieron otro puesto al lado'):''

export function panelCiudad({tarjeta,panel,mostrar,titulo,listo,partida,guardar,pintar,montar,irAlPuesto,libre,decir}){
 const estilo=document.createElement('style')
 estilo.textContent=`#rebusquePanel .negocio{list-style:none;margin:0;padding:0}#rebusquePanel .negocio li{padding:11px 0;border-top:1px solid #ffffff1f}
  #rebusquePanel .negocio h3{display:flex;justify-content:space-between;gap:10px;margin:0;font-size:16px}#rebusquePanel .negocio h3 span{font-size:13px;font-weight:400;color:#b9c6c3;white-space:nowrap}
  #rebusquePanel .negocio small{display:block;font-size:13px;color:#b9c6c3}#rebusquePanel .negocio b.bien{color:#7fe29a}#rebusquePanel .negocio b.mal{color:#ff9d8a}
  #rebusquePanel .negocio .botones{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#rebusquePanel .negocio button{font-size:13px}
  #rebusquePanel .negocio li.aqui h3{color:var(--lime)}
  #rebusquePanel .agenda{margin:0 0 12px;padding:0 0 0 18px;color:#d5dedc;font-size:14px}`
 document.head.appendChild(estilo)
 const boton=document.createElement('button')
 boton.type='button';boton.className='negocio';boton.textContent=tr('Mi negocio')
 boton.onclick=()=>ver()
 tarjeta.querySelector('footer .puesto').after(boton)

 const accion=(op,id,texto,etiqueta,apagado)=>`<button type="button" data-op="${op}" data-id="${id}" aria-label="${etiqueta}" ${apagado?'disabled':''}>${texto}</button>`
 function fila(e,c,id){
  const q=c.puestos[id],nombre=LOCALIDAD[id],aqui=id===e.barrio,cabeza=`<h3>${nombre}<span>${tr('Fama {n} de 100',{n:floor(c.rep[id])})}</span></h3>`
  if(!q){
   const costo=costoAbrir(e),apagado=c.rep[c.casa]<REP_ABRIR||e.plata<costo
   return `<li>${cabeza}<div class="botones">${accion('abrir',id,tr('Abrir puesto · {precio}',{precio:pesos(costo)}),tr('Abrir puesto en {lugar} por {precio}',{lugar:nombre,precio:pesos(costo)}),apagado)}</div></li>`
  }
  const esquina=BARRIOS[id].esquinas[aqui?e.esquina:q.esquina].nombre,n=c.ultimo[id]
  const quien=q.vecino?tr('Atiende {nombre} cuando usted no está.',{nombre:vecinoDe(id)}):aqui?tr('Aquí está usted.'):id===c.casa?tr('Sin nadie: cerrado hasta que vuelva.'):tr('Sin nadie: el cupo se paga igual.')
  return `<li class="${aqui?'aqui':''}">${cabeza}<small>${esquina}</small><small>${quien}</small>
   ${n===undefined?'':`<small>${tr('Ayer dejó')} <b class="${n<0?'mal':'bien'}">${conSigno(n)}</b></small>`}
   <div class="botones">${aqui?'':accion('viajar',id,tr('Viajar'),tr('Viajar a {lugar}',{lugar:nombre}),!puedeViajar(e))}${
    accion('contratar',id,q.vecino?tr('Despedir'):tr('Contratar'),q.vecino?tr('Despedir en {lugar}',{lugar:nombre}):tr('Contratar en {lugar}',{lugar:nombre}))}${
    accion('esquina',id,tr('Otra esquina'),tr('Cambiar de esquina en {lugar}',{lugar:nombre}))}</div></li>`
 }
 function ver(foco){
  const e=partida()
  if(!e||e.fase!=='dia')return
  const c=ciudadDe(e),d=diaSemana(e),arriba=foco?panel.scrollTop:0
  const hoy=[...new Set(AGENDA.filter(v=>v.dias.includes(d)).map(v=>v.clave))].map(k=>`<li>${eventoTexto(k)}</li>`).join('')
  const orden=[...LOCALIDADES].sort((a,b)=>(b===e.barrio)-(a===e.barrio)||!!c.puestos[b]-!!c.puestos[a])
  mostrar(titulo(tr('Mi negocio'))+`<p><b>${diaDe(d)} · ${tr('Caja: {plata}',{plata:pesos(e.plata)})}</b>${e.deuda?' · '+tr('Debe {plata}',{plata:pesos(e.deuda)}):''}</p>
   <ul class="agenda">${hoy}</ul>
   <p>${c.rep[c.casa]<REP_ABRIR?tr('Para abrir más puestos necesita fama de {n} en {lugar}. Se gana atendiendo.',{n:REP_ABRIR,lugar:LOCALIDAD[c.casa]}):tr('Un vecino deja menos que usted, y hay días que pierde. Guarde para el surtido.')}</p>
   <ul class="negocio">${orden.map(id=>fila(e,c,id)).join('')}</ul><div class="acciones fijas">${listo()}</div>`)
  for(const b of panel.querySelectorAll('.negocio button'))b.onclick=()=>pulsar(b.dataset.op,b.dataset.id)
  if(foco){panel.scrollTop=arriba;panel.querySelector(foco)?.focus({preventScroll:true})}
 }
 function pulsar(op,id){
  const e=partida()
  // Viajar limpia a la policía: no sirve de escondite.
  if(op==='viajar'){if(!libre())decir(tr('Termina lo que estás haciendo y vuelve a intentarlo'));else if(viajar(e,id))irAlPuesto(tr('Ahora atiende en {lugar}.',{lugar:LOCALIDAD[id]}));return}
  if(op==='abrir'&&abrir(e,id)==='ok')decir(tr('Puesto abierto en {lugar}',{lugar:LOCALIDAD[id]}))
  if(op==='contratar')contratar(e,id)
  if(op==='esquina'&&cambiarEsquina(e,id)!==null&&id===e.barrio)montar()
  guardar();pintar();ver(`[data-op=${op==='abrir'?'contratar':op}][data-id=${id}]`)
 }
 // Lo que dejaron los otros puestos, para las cuentas de la noche.
 const cuentas=c=>(c.puestos||[]).map(q=>`<dt>${LOCALIDAD[q.id]}${q.riesgo?' · '+percanceTexto(q.riesgo):''}</dt><dd>${conSigno(q.neto)}</dd>`).join('')
 // El evento de la esquina de ahora; se rehace sólo cuando cambia.
 let visto=null,texto=''
 function evento(){
  const e=partida(),v=eventoDe(e.barrio,BARRIOS[e.barrio].esquinas[e.esquina].tipo,e)
  if(v!==visto){visto=v;texto=v?eventoTexto(v.clave):''}
  return texto
 }
 return {ver,cuentas,evento}
}
