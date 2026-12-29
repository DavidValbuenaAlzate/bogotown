// «Vida bogotana» en toda la ciudad: un lugar de venta por localidad, fama en cada una, puestos atendidos por
// vecinos y la agenda de la ciudad por hora y día. Sólo datos y reglas (source/prueba_rebusqueCiudad.mjs); el panel
// está en rebusqueCiudadPanel.js. Lo propio de la partida vive en e.ciudad. Sumapaz es rural y no tiene mapa.
import {BARRIOS,TIPOS,PRECIOS,INSUMOS,GANCHOS,leer,clima,ritmo} from './rebusqueLogica.js'

export const PASAJE=3200,JORNAL=16000,CUPO=3000,REP_ABRIR=55
// Lo que alcanza a vender un vecino de lo que pasa, y lo que cuesta de más surtir sin plata.
const ALCANCE=.62,FIADO=1.4,FAMA_CASA=40,FAMA_NUEVA=20
export const LOCALIDAD={usaquen:'Usaquén',chapinero:'Chapinero',santafe:'Santa Fe',sancristobal:'San Cristóbal',usme:'Usme',tunjuelito:'Tunjuelito',bosa:'Bosa',kennedy:'Kennedy',fontibon:'Fontibón',engativa:'Engativá',suba:'Suba',barriosunidos:'Barrios Unidos',teusaquillo:'Teusaquillo',martires:'Los Mártires',antonionarino:'Antonio Nariño',puentearanda:'Puente Aranda',centro:'La Candelaria',rafaeluribe:'Rafael Uribe Uribe',bolivar:'Ciudad Bolívar'}
export const LOCALIDADES=Object.keys(LOCALIDAD)

// Puntos sobre el andén, hallados con source/rebusqueSitios.mjs. Las tres esquinas van en orden: paradero,
// oficinas y parque. «ciclovia»: la esquina da a una vía de ciclovía. «lado»: hacia dónde hay andén para
// correr la fila y el carrito (1 a la derecha de quien atiende, -1 a la izquierda).
const P=(x,z,a,nombre,extra)=>({x,z,a,nombre,...extra})
export const LUGARES={},MODELOS={}
const CLASES=['paradero','oficinas','parque']
function lugar(id,modelo,proveedor,esquinas){
 LUGARES[id]={nombre:LOCALIDAD[id],arriendo:55000,gente:1,proveedor,esquinas:esquinas.map((q,i)=>({...q,tipo:CLASES[i]}))}
 MODELOS[id]=modelo
}
const c={ciclovia:true}
lugar('usaquen','mujer07',P(1202.6,-2851.4,.02,'Doña Amparo'),[
 P(1220.8,-2835.4,1.43,'Calle 118 con Carrera 6A',{lado:-1}),P(1253,-2839.9,1.43,'Calle 118 con Carrera 6',{lado:-1}),P(1264.6,-2890.8,3.09,'Carrera 6 con Calle 119',{lado:1})])
lugar('santafe','hombre03',P(1506.6,6898.1,-.15,'Don Plutarco'),[
 P(1504.4,6883.2,-.15,'Avenida Carrera 7 con Avenida Carrera 10',{...c,lado:-1}),P(1524.6,6905.5,-.15,'Avenida Carrera 7 con Calle 28',{...c,lado:1}),P(1487.1,6857.5,2.94,'Avenida Carrera 10 con Avenida Carrera 7',{...c,lado:-1})])
lugar('sancristobal','mujer04',P(1083.7,12747.3,1.96,'Doña Fanny'),[
 P(1097.5,12753,1.96,'Calle 27A Sur con Carrera 7B',{lado:1}),P(1067.2,12742.7,-2.82,'Carrera 8 con Calle 27A Sur',{lado:-1}),P(1122.3,12735.7,.29,'Carrera 7B con Calle 27A Sur',{lado:-1})])
lugar('usme','hombre05',P(2160.8,19385.8,2.31,'Don Belisario'),[
 P(2171,19373.9,-.87,'Avenida Carrera 14 con Calle 76A Sur',{lado:1}),P(2180.1,19404.4,2.31,'Avenida Carrera 14 con Calle 76B Sur',{lado:1}),P(2210.7,19351.7,1.13,'Calle 76A Sur con Carrera 12',{lado:1})])
lugar('tunjuelito','mujer11',P(-2277.6,13931.7,-1.29,'Doña Nelcy'),[
 P(-2283.8,13918.7,-1.53,'Calle 47B Sur con Transversal 22A',{lado:1}),P(-2253.6,13919.7,-1.54,'Transversal 22A con Calle 47B Sur',{lado:1}),P(-2267.6,13787.4,-1.54,'Transversal 23A con Diagonal 44 Sur',{lado:-1})])
lugar('bosa','hombre20',P(-9560.4,13308.1,2.09,'Don Hermes'),[
 P(-9547.4,13315.5,2.08,'Calle 61 Sur con Carrera 80H',{...c,lado:1}),P(-9507.5,13241.8,-2.64,'Carrera 80H con Calle 60 Sur',{...c,lado:-1}),P(-9527.7,13217.7,2.04,'Calle 60 Sur con Carrera 80H',{...c,lado:-1})])
lugar('fontibon','mujer14',P(-8779,4956,.4,'Doña Cecilia'),[
 P(-8772.3,4942.5,-2.74,'Carrera 99 con Calle 19',{lado:-1}),P(-8786.7,4976.6,1.95,'Calle 18A con Carrera 99',{lado:1}),P(-8799.6,5004.2,.4,'Carrera 99 con Calle 18',{lado:1})])
lugar('engativa','hombre03',P(-10515.1,747.8,-.99,'Don Gilberto'),[
 P(-10527.7,739.7,2.15,'Calle 65A con Carrera 121',{lado:-1}),P(-10601.4,796.3,2.14,'Calle 64C con Carrera 121',{lado:-1}),P(-10485.6,765.9,-1.04,'Calle 65A con Carrera 120',{lado:1})])
lugar('suba','mujer68',P(-6346,-4719.6,1.4,'Doña Blanca'),[
 P(-6331.3,-4722.2,1.4,'Calle 147 con Carrera 91',{lado:1}),P(-6299.2,-4727.7,1.4,'Calle 147 con Carrera 90',{lado:1}),P(-6356.4,-4705.7,-.27,'Carrera 91 con Calle 147',{lado:-1})])
lugar('barriosunidos','hombre05',P(-1709.6,3889.2,-1.65,'Don Ramiro'),[
 P(-1705.8,3875.3,-1.65,'Avenida Calle 63 con Carrera 45',{lado:1}),P(-1696.5,3905.1,3.04,'Carrera 45 con Avenida Calle 63',{lado:1}),P(-1681.1,3945.3,-.11,'Carrera 45 con Calle 62',{lado:1})])
lugar('teusaquillo','mujer05',P(-1007.3,4413.4,2.73,'Doña Stella'),[
 P(-1013.2,4399.6,2.73,'Avenida Carrera 30 con Calle 56',{lado:-1}),P(-1029,4362.9,2.73,'Avenida Carrera 30 con Calle 57',{lado:-1}),P(-1017.6,4429.5,-1.97,'Calle 56 con Avenida Carrera 30',{lado:-1})])
lugar('martires','hombre12',P(-528.7,7570.6,.2,'Don Evaristo'),[
 P(-507.6,7576.5,.21,'Avenida Carrera 30 con Avenida Calle 19',{lado:1}),P(-537.7,7586.5,1.81,'Avenida Calle 19 con Avenida Carrera 30',{lado:-1}),P(-553.8,7688.5,-2.93,'Avenida Carrera 30 con Calle 17A',{lado:1})])
lugar('antonionarino','mujer07',P(-92.4,11458.5,.34,'Doña Miryam'),[
 P(-97.3,11472.7,.34,'Carrera 18 con Calle 17 Sur',{...c,lado:-1}),P(-68.3,11464.2,-1.23,'Calle 17 Sur con Carrera 18',{...c,lado:-1}),P(-40,11474.2,1.91,'Calle 17 Sur con Carrera 17',{...c,lado:1})])
lugar('puentearanda','hombre04',P(-3507.4,8317.4,-2.91,'Don Fabio'),[
 P(-3524.7,8387.8,-2.91,'Carrera 56 con Calle 5A',{lado:-1}),P(-3511.6,8331.9,-2.91,'Carrera 56 con Calle 5B',{lado:-1}),P(-3474.7,8336.7,-2.92,'Carrera 55 con Calle 5B',{lado:-1})])
lugar('rafaeluribe','mujer04',P(-1096.5,12801.8,2.31,'Doña Aurora'),[
 P(-1085.4,12811.9,-.83,'Calle 32 Sur con Carrera 20',{lado:-1}),P(-1107.5,12791.6,-.83,'Calle 32 Sur con Carrera 20A',{lado:-1}),P(-1056.4,12823.4,-.83,'Calle 32 Sur con Carrera 19A',{lado:1})])
Object.assign(BARRIOS,LUGARES)

// Quién atiende el puesto contratado en cada localidad.
const NOMBRES=['Nubia','Wilson','Yolanda','Duván','Consuelo','Hernando','Gladys','Ferney','Maritza','Arturo','Luz Dary','Édgar','Rocío','Ómar','Yaqueline','Néstor','Esperanza','Rubén','Damaris']
export const vecinoDe=id=>NOMBRES[LOCALIDADES.indexOf(id)]

// --- La ciudad en 24 horas -------------------------------------------------------------------
// El día 1 es lunes. 0 lunes … 6 domingo.
export const diaSemana=e=>(e.dia-1)%7
const habil=[0,1,2,3,4],todos=[0,1,2,3,4,5,6]
// En orden de importancia: a una hora y en un lugar manda el primero que aplique. «por» multiplica la gente.
export const AGENDA=[
 {clave:'partido',dias:[2,5],horas:[16,20],donde:['teusaquillo'],por:{paradero:1.9,oficinas:1.5,parque:2.2}},
 {clave:'noche',dias:[3,4,5],horas:[18,20],donde:['chapinero'],por:{paradero:1.5,oficinas:1.3,parque:1.8}},
 {clave:'mercado',dias:todos,horas:[5,8],donde:['martires','kennedy'],por:{paradero:2,oficinas:1.8,parque:1.5}},
 {clave:'ciclovia',dias:[6],horas:[7,14],por:{paradero:1.3,oficinas:1.3,parque:1.8}},
 {clave:'domingo',dias:[6],horas:[5,20],por:{oficinas:.5}},
 {clave:'almuerzo',dias:habil,horas:[12,14],por:{oficinas:1.45}},
 {clave:'pico',dias:habil,horas:[7,9],por:{paradero:1.3,oficinas:1.1,parque:1.05}},
 {clave:'pico',dias:habil,horas:[17,19],por:{paradero:1.25,oficinas:1.1,parque:1.1}}
]
const daCiclovia=(id,tipo)=>{for(const q of BARRIOS[id].esquinas)if(q.tipo===tipo&&q.ciclovia)return true;return false}
// El evento que mueve la clientela de esa clase de esquina ahora, o null.
export function eventoDe(id,tipo,e){
 const d=diaSemana(e)
 for(const v of AGENDA){
  if(!v.por[tipo]||e.hora<v.horas[0]||e.hora>=v.horas[1]||!v.dias.includes(d)||v.donde&&!v.donde.includes(id))continue
  if(v.clave==='ciclovia'&&!daCiclovia(id,tipo))continue
  return v
 }
 return null
}
export const factor=(id,tipo,e)=>eventoDe(id,tipo,e)?.por[tipo]??1
// Con 40 de fama la demanda es la de siempre. A un vecino la fama le pesa más: donde nadie los conoce, bota surtido.
const porFama=f=>.8+f*.005,famaVecino=f=>.4+f*.01

// --- La partida ------------------------------------------------------------------------------
const limitar=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d
// Se crea la primera vez que se pide: una partida de antes no lo trae.
export function ciudadDe(e){
 if(e.ciudad)return e.ciudad
 const rep={}
 for(const k of LOCALIDADES)rep[k]=FAMA_NUEVA
 rep[e.barrio]=FAMA_CASA
 return e.ciudad={casa:e.barrio,rep,puestos:{[e.barrio]:{esquina:e.esquina,vecino:false}},hoy:{},ultimo:{}}
}
const RIESGOS=['lluvia','trancon','operativo','competencia']
// Como leer() de la lógica, más e.ciudad revisado. null si la partida no sirve.
export function leerCiudad(texto){
 const e=leer(texto)
 if(!e)return null
 const d=JSON.parse(texto),g=d.ciudad
 if(g){
  if(['centro','chapinero','kennedy','bolivar'].includes(g.casa))e.ciudad={casa:g.casa,rep:{},puestos:{},hoy:{},ultimo:{}}
  const c=ciudadDe(e)
  for(const k of LOCALIDADES){
   c.rep[k]=limitar(g.rep?.[k],0,100,k===c.casa?FAMA_CASA:FAMA_NUEVA)
   const q=g.puestos?.[k]
   if(q)c.puestos[k]={esquina:Number.isInteger(q.esquina)&&BARRIOS[k].esquinas[q.esquina]?q.esquina:0,vecino:q.vecino===true}
   if(g.hoy?.[k])c.hoy[k]=1
   if(Number.isFinite(g.ultimo?.[k]))c.ultimo[k]=g.ultimo[k]
  }
  c.puestos[c.casa]??={esquina:0,vecino:false}
 }
 if(e.cuentas?.puestos)e.cuentas.puestos=(Array.isArray(e.cuentas.puestos)?e.cuentas.puestos:[])
  .filter(q=>Object.hasOwn(LOCALIDAD,q?.id)&&Number.isFinite(q.neto)).map(q=>({id:q.id,neto:q.neto,riesgo:RIESGOS.includes(q.riesgo)?q.riesgo:null}))
 return e
}

// --- Crecer -----------------------------------------------------------------------------------
export const costoAbrir=e=>40000+15000*(Object.keys(ciudadDe(e).puestos).length-1)
// 'ok', 'fama' o 'plata'; null si no hay nada que abrir.
export function abrir(e,id){
 const c=ciudadDe(e)
 if(!Object.hasOwn(LOCALIDAD,id)||c.puestos[id]||e.fase!=='dia')return null
 if(c.rep[c.casa]<REP_ABRIR)return 'fama'
 const costo=costoAbrir(e)
 if(e.plata<costo)return 'plata'
 e.plata-=costo;c.puestos[id]={esquina:0,vecino:false}
 return 'ok'
}
// Contrata o despide. Devuelve si quedó contratado; null si no hay puesto.
export function contratar(e,id){
 const q=ciudadDe(e).puestos[id]
 return q?q.vecino=!q.vecino:null
}
export function cambiarEsquina(e,id){
 const q=ciudadDe(e).puestos[id]
 if(!q)return null
 q.esquina=((id===e.barrio?e.esquina:q.esquina)+1)%BARRIOS[id].esquinas.length
 if(id===e.barrio){e.esquina=q.esquina;e.cola=[]}
 return q.esquina
}
export const puedeViajar=e=>e.fase==='dia'&&e.hora<19
// Irse a atender otro puesto: pasaje y tres cuartos de hora.
export function viajar(e,id){
 const c=ciudadDe(e),q=c.puestos[id]
 if(!q||id===e.barrio||!puedeViajar(e))return false
 if(c.puestos[e.barrio])c.puestos[e.barrio].esquina=e.esquina
 e.barrio=id;e.esquina=q.esquina;e.cola=[];e.espera=0
 e.plata=Math.max(0,e.plata-PASAJE);e.hora+=.75
 return true
}

// Lo que vende y lo que gasta en el día el vecino de una esquina, atendiendo a precio justo.
function jornada(e,id,q,riesgo){
 const b=BARRIOS[id],tipo=b.esquinas[q.esquina].tipo,pide=TIPOS[tipo].pide,tiempo=clima(e)
 const unidad=k=>INSUMOS[k].precio/INSUMOS[k].paquete,cafe=unidad('cafe')+unidad('vasos')
 const cuesta=pide.tinto*cafe+pide.pan*(cafe+unidad('pan'))+pide.agua*unidad('agua')
 const cobra=pide.tinto*PRECIOS[1].tinto+pide.pan*PRECIOS[1].pan+pide.agua*PRECIOS[1].agua
 let esperada=0,llega=0
 // Surte pensando en un día común; el clima y los percances los pone la calle.
 for(let h=5.5;h<20;h++){
  const gente=factor(id,tipo,{dia:e.dia,hora:h})*b.gente
  esperada+=ritmo(tipo,h,1,'frio',1)*gente
  llega+=ritmo(tipo,h,1,tiempo,1)*gente*famaVecino(e.ciudad.rep[id])
 }
 const merma=riesgo==='trancon'?.65:riesgo==='operativo'?.45:riesgo==='competencia'?.7:1
 return {ingresos:llega*ALCANCE*merma*cobra,surtido:esperada*ALCANCE*cuesta}
}
// El percance del día en esa localidad: el mismo se juegue como se juegue.
function percance(e,id){
 const s=Math.imul((e.semilla^Math.imul(e.dia,2654435761)^Math.imul(LOCALIDADES.indexOf(id)+1,40503))>>>0,2246822519)>>>0
 const r=(s>>>8)/16777216
 return r<.1?'trancon':r<.17?'operativo':r<.29?'competencia':clima(e)==='lluvia'?'lluvia':null
}
// Cierre del día: la fama de donde se atendió y lo que dejó cada puesto. Lo que no alcance queda debiéndose.
function cerrarPuestos(e){
 const c=ciudadDe(e),informe=[]
 let plata=e.plata
 for(const id in c.puestos){
  const q=c.puestos[id],atendido=!!c.hoy[id]
  if(id===e.barrio){q.esquina=e.esquina;if(atendido)c.rep[id]=limitar(c.rep[id]+Math.max(-5,Math.min(6,Math.round(e.hoy.ventas/8-e.hoy.perdidos/4))),0,100)}
  if(atendido||id===e.barrio)continue
  // Un puesto abierto y solo paga el cupo y se va olvidando.
  let neto=id===c.casa?0:-CUPO,riesgo=null
  if(q.vecino){
   riesgo=percance(e,id)
   const j=jornada(e,id,q,riesgo),gasto=j.surtido*(plata<j.surtido?FIADO:1)+JORNAL
   neto+=Math.round((j.ingresos-gasto)/100)*100
   // La cuadra lo va conociendo, pero la fama grande sólo se hace atendiendo uno.
   if(c.rep[id]<60)c.rep[id]=Math.min(60,c.rep[id]+2)
  }else c.rep[id]=Math.max(Math.min(c.rep[id],5),c.rep[id]-1)
  if(!neto&&!q.vecino)continue
  plata+=neto
  informe.push({id,neto,riesgo})
 }
 e.plata=Math.max(0,plata)
 if(plata<0)e.deuda-=plata
 c.hoy={};c.ultimo={}
 for(const q of informe)c.ultimo[q.id]=q.neto
 return informe
}
GANCHOS.cerrar=cerrarPuestos
GANCHOS.gente=(e,tipo)=>{
 const c=ciudadDe(e)
 c.hoy[e.barrio]=1
 return factor(e.barrio,tipo,e)*porFama(c.rep[e.barrio])
}
