// La historia de «Vida bogotana»: siete días por barrio, con encargos de vecinos, una decisión cada noche, mejoras del
// puesto y un final que invita a la Vuelta a Bogotá. Sólo reglas, sin dibujo (eso va en rebusqueHistoriaVista.js),
// para probarlas en Node (source/prueba_rebusqueHistoria.mjs). Todo vive en la partida: e.historia.
// Los textos se piden al armar el guion y no al cargar el módulo: el inglés llega después de los import.
import {tr} from './idioma.js'

const DIAS=7,DESDE=10,HASTA=17
// Sobre el andén y a pie desde el proveedor: casa de cada una de las tres personas y, al final, el puesto rival.
export const PUNTOS={
 centro:[[1898.5,8805.5],[1896,8915],[1921,8807.5],[1889.5,8788]],
 chapinero:[[337.5,3305.5],[323.5,3289.5],[359,3263],[339,3264]],
 kennedy:[[-6956.5,10913],[-6978,10887],[-6945.5,10928.5],[-7011.5,10934.5]],
 bolivar:[[-2417,16936],[-2394.5,16928.5],[-2364.5,16952.5],[-2353.5,16902]]
}
export const MEJORAS={termo:{precio:18000},sombrilla:{precio:26000},carrito:{precio:48000}}
// Para el final: relaciones y patrimonio (caja sin deudas, más lo invertido en mejoras).
const LAZO=12,CAJA=170000

const persona=(nombre,modelo,oficio,saludo)=>({nombre,persona:modelo,oficio,saludo})
const llevar=(de,a,pago,pide,gracias)=>({tipo:'llevar',de,a,pago,pide,gracias})
const traer=(de,insumo,n,pago,pide,gracias)=>({tipo:'traer',de,insumo,n,pago,pide,gracias})
const cubrir=(de,seg,pago,pide,gracias)=>({tipo:'cubrir',de,seg,pago,pide,gracias})
// Efectos: plata, cuesta (se paga al escoger), fama (clientela), gente (quién pasa), lazo y luego {dia,msg,…}.
const op=(texto,r,efectos={})=>({texto,r,...efectos})
const dia=(cuento,encargo,pregunta,...o)=>({cuento,encargo,pregunta,o})

const GUIONES={
 centro:()=>({
  elenco:[
   persona(tr('Doña Nubia'),'mujer08',tr('Vende libros de segunda'),tr('Un libro y un tinto arreglan cualquier mañana.')),
   persona(tr('Don Hernán'),'hombre17',tr('Embola zapatos hace treinta años'),tr('Camine derecho, que por los zapatos se conoce a la gente.')),
   persona(tr('Marcela'),'oficinaf01',tr('Vende mango biche con sal'),tr('¿Con limón o sin limón? Eso dice mucho de cada quien.'))],
  rival:persona(tr('Wilson'),'hombre07',tr('El rey del tinto, según él'),tr('Mi termo lleva más años en esta cuadra que usted.')),
  dias:[
   dia(tr('Primer día en el Centro. La cuadra mira, saluda poco y se acuerda de todo.'),
    traer(0,'vasos',5,3000,tr('Se me acabaron los vasos y hay club de lectura. ¿Me trae cinco?'),tr('Quedó inscrita su buena voluntad en mi cuaderno.')),
    tr('Don Hernán pide que le fíe el tinto hasta el viernes.'),
    op(tr('Fiarle'),tr('«Palabra de embolador», dice, y se toca el pecho.'),{lazo:2,cuesta:1500,luego:{dia:3,plata:4500,fama:.05,msg:tr('Don Hernán pagó el fiado con propina y le está mandando clientela.')}}),
    op(tr('Hoy no se fía'),tr('Entiende. Pero lo entiende despacio.'),{plata:0,lazo:-1})),
   dia(tr('Llegó Wilson, con termo de morral y megáfono. Dice que la cuadra es suya.'),
    llevar(1,0,4000,tr('Lleve este libro donde Doña Nubia, que me lo prestó en marzo.'),tr('¡Volvió! Ya lo daba por adoptado.')),
    tr('Wilson propone repartirse las esquinas y no pisarse.'),
    op(tr('Aceptar el trato'),tr('Apretón de manos. El megáfono baja un poco.'),{lazo:1,luego:{dia:4,gente:.08,msg:tr('El trato con Wilson funciona: cada quien con su gente, y a usted le llega más.')}}),
    op(tr('La cuadra no se reparte'),tr('Wilson sube el volumen. Toca ganarle a punta de sabor.'),{fama:.06,gente:-.05})),
   dia(tr('Se anuncia feria en la cuadra para el domingo. Cada puesto pone algo.'),
    cubrir(2,30,5000,tr('Voy por mangos a la plaza. ¿Me cuida el puesto un ratico?'),tr('Ni un mango de menos. Usted sí sirve.')),
    tr('Piden cuota para alquilar toldos.'),
    op(tr('Poner la cuota'),tr('Su nombre queda primero en la lista de la feria.'),{cuesta:8000,lazo:2,luego:{dia:6,plata:6000,msg:tr('Sobró plata de los toldos y le devolvieron parte.')}}),
    op(tr('Ofrecer tinto para quienes arman'),tr('Gastó café, ganó sonrisas.'),{lazo:1,fama:.03})),
   dia(tr('Amaneció sin Doña Nubia. Dicen que se le mojó media bodega.'),
    llevar(2,'p',4000,tr('Lleve este mango a quien le surte, que hoy le debo el almuerzo.'),tr('Recibido. Y dígale que la sal estuvo perfecta.')),
    tr('Doña Nubia necesita secar y vender libros pronto.'),
    op(tr('Exhibir libros en su puesto'),tr('Tinto con novela. La gente se queda más rato.'),{lazo:3,fama:.04,luego:{dia:6,fama:.08,msg:tr('Los libros en su puesto se volvieron costumbre: vienen por el tinto y por el chisme.')}}),
    op(tr('Comprarle tres libros'),tr('Ella le escoge los tres. No se discute.'),{cuesta:6000,lazo:2}),
    op(tr('Desearle suerte'),tr('Gracias, dice. Y sigue secando hojas.'),{lazo:-1})),
   dia(tr('A dos días de la feria, Wilson anda callado. Eso sí que es noticia.'),
    traer(1,'cafe',4,5000,tr('Junté gente para ensayar la feria. ¿Me trae café para cuatro?'),tr('Con este café el ensayo salió a la primera.')),
    tr('A Wilson se le dañó el termo grande, justo antes de la feria.'),
    op(tr('Prestarle el de repuesto'),tr('Se queda sin palabras. Primera vez en la historia.'),{lazo:2,luego:{dia:7,plata:9000,lazo:2,msg:tr('Wilson devolvió el termo lleno y con su parte de un pedido grande.')}}),
    op(tr('Atender a su clientela'),tr('Se llena su fila. La cuadra toma nota.'),{plata:7000,lazo:-2})),
   dia(tr('Víspera de feria. Huele a empanada y a afán.'),
    llevar(0,2,4000,tr('Marcela necesita estos separadores para envolver. ¿Se los lleva?'),tr('Mango envuelto en poesía. Eso no lo tiene nadie.')),
    tr('La cuadra pregunta quién abre la feria mañana.'),
    op(tr('Que la abra Don Hernán'),tr('Se embola sus propios zapatos para la ocasión.'),{lazo:3}),
    op(tr('Abrirla usted'),tr('Aplausos cortos pero sinceros. Ya conocen su cara.'),{fama:.08,plata:5000})),
   dia(tr('Domingo de feria. Alguien preguntó si su gente va a correr la Vuelta a Bogotá.'),
    cubrir(1,30,6000,tr('Me toca bailar la primera. ¿Me cuida la caja de embolar?'),tr('Bailé como en el ochenta. Se le debe una.')),
    tr('Cierra la feria y quedó caja común. ¿Qué propone?'),
    op(tr('Guardarla para inscribir un equipo'),tr('Ya hay quien está inflando llantas.'),{lazo:2}),
    op(tr('Repartirla entre los puestos'),tr('Cada quien con lo suyo, sin peleas.'),{plata:12000}))]
 }),
 chapinero:()=>({
  elenco:[
   persona(tr('Pilar'),'oficinaf04',tr('Lleva la portería de un edificio'),tr('Aquí todo el mundo saluda, o yo me entero.')),
   persona(tr('Lucho'),'hombre07',tr('Arregla celulares en un local de dos metros'),tr('Ese golpe no fue solo: cuénteme la verdad del celular.')),
   persona(tr('Andrés'),'repartidor01',tr('Reparte domicilios en bicicleta'),tr('Voy de afán, pero para un tinto siempre hay semáforo.'))],
  rival:persona(tr('Paola'),'mujer09',tr('Vende café de origen desde una bici'),tr('Lo mío tiene notas de panela. Lo suyo, notas de afán.')),
  dias:[
   dia(tr('Primer día en Chapinero. Mucha oficina, mucho afán y poco menudo.'),
    llevar(0,1,3000,tr('Llegó un paquete para Lucho. ¿Se lo lleva?'),tr('Son mis pantallas. Me salvó el día.')),
    tr('Pilar ofrece guardarle las cosas en la portería, a cambio del primer tinto del día.'),
    op(tr('Trato hecho'),tr('Ya tiene bodega y vigilante de chismes.'),{lazo:2,cuesta:1500,luego:{dia:3,fama:.07,msg:tr('Pilar le recomienda en todo el edificio.')}}),
    op(tr('Cargar sus cosas'),tr('Se ahorra el tinto. La espalda opina distinto.'),{plata:1500})),
   dia(tr('Paola estacionó su bici de café a media cuadra. Cobra el doble y hay fila.'),
    traer(1,'cafe',4,5000,tr('Tengo cuatro clientes esperando pantalla. ¿Les lleva café?'),tr('La espera con tinto duele menos.')),
    tr('Paola propone que usted venda el pan y ella el café de lujo.'),
    op(tr('Probar la sociedad'),tr('Pan de este lado, espuma del otro.'),{lazo:1,luego:{dia:4,plata:8000,msg:tr('La sociedad con Paola dejó ganancia en la primera cuenta.')}}),
    op(tr('Competir de frente'),tr('Que gane el mejor tinto. O el más caliente.'),{fama:.07,gente:-.04})),
   dia(tr('Se fue la luz en media localidad. Hay oficinas buscando algo caliente.'),
    cubrir(1,30,6000,tr('Voy por un repuesto antes de que cierren. ¿Me cuida el local?'),tr('Nadie se llevó nada, ni siquiera el desorden.')),
    tr('El edificio de Pilar pide tinto a crédito mientras vuelve la luz.'),
    op(tr('Llevarles a crédito'),tr('Sube cinco pisos a pie. Allá no se olvidan.'),{cuesta:4000,lazo:2,luego:{dia:5,plata:12000,fama:.05,msg:tr('El edificio pagó lo del apagón, con agradecimiento firmado.')}}),
    op(tr('Sólo de contado'),tr('Venta segura, cara larga de Pilar.'),{plata:4000,lazo:-1})),
   dia(tr('Volvió la luz y con ella el trancón. A Andrés le pincharon la llanta.'),
    llevar(2,0,5000,tr('No alcanzo. ¿Le entrega este sobre a Pilar?'),tr('El recibo de la administración. Qué emoción. Gracias.')),
    tr('Andrés no puede repartir hoy y le falta para el neumático.'),
    op(tr('Prestarle para la llanta'),tr('«Eso se lo pago rodando», dice.'),{cuesta:7000,lazo:3,luego:{dia:6,plata:9000,gente:.06,msg:tr('Andrés pagó y ahora reparte sus tintos a las oficinas.')}}),
    op(tr('Ayudarle a parchar'),tr('Manos negras, amistad nueva.'),{lazo:2}),
    op(tr('Seguir vendiendo'),tr('Se va empujando la bici.'),{plata:3000,lazo:-2})),
   dia(tr('Una oficina grande quiere un solo proveedor de café para su evento del sábado.'),
    traer(0,'vasos',6,4000,tr('Hay reunión de copropietarios y faltan seis vasos.'),tr('Sin vasos esa reunión terminaba en guerra.')),
    tr('El evento es grande. Paola también lo quiere.'),
    op(tr('Presentarse en llave con Paola'),tr('Dos termos, una sola propuesta.'),{lazo:2,luego:{dia:6,plata:14000,msg:tr('Se ganaron el evento en llave. La oficina pagó el anticipo.')}}),
    op(tr('Presentarse por su cuenta'),tr('Todo o nada. Le tiembla poquito la cuchara.'),{cuesta:5000,luego:{dia:6,plata:18000,lazo:-1,msg:tr('El evento fue suyo. Paola saludó de lejos.')}})),
   dia(tr('Sábado de evento. La cuadra madrugó a mirar cómo le va.'),
    llevar(1,2,4000,tr('Arreglé el celular de Andrés. ¿Se lo lleva antes de su ruta?'),tr('¡Vivo otra vez! Hasta las fotos aparecieron.')),
    tr('Sobró café del evento. ¿Qué hace?'),
    op(tr('Invitar a la cuadra'),tr('Pilar brinda con vaso de cartón.'),{lazo:3}),
    op(tr('Venderlo a la salida'),tr('Nada se pierde. La caja agradece.'),{plata:8000})),
   dia(tr('Domingo. Andrés llegó con volantes: se viene la Vuelta a Bogotá.'),
    cubrir(2,30,6000,tr('Voy a inscribirme. ¿Me cuida la bici y el maletín?'),tr('Quedé en la lista. Y pregunté por cupos para más gente.')),
    tr('La cuadra quiere saber si usted pone algo para el equipo.'),
    op(tr('Poner el hidratante'),tr('Ya tienen quién les cuide la sed.'),{cuesta:6000,lazo:3}),
    op(tr('Animar desde el puesto'),tr('Promete gritar duro en la llegada.'),{plata:5000}))]
 }),
 kennedy:()=>({
  elenco:[
   persona(tr('Doña Stella'),'oficinaf01',tr('Manda en la olla del salón comunal'),tr('Aquí el que ayuda, repite plato.')),
   persona(tr('Jairo'),'obrero01',tr('Tiene taller de bicicletas'),tr('Todo en la vida es cuestión de cadena y grasa.')),
   persona(tr('Lorena'),'enfermera01',tr('Trabaja de noche en una clínica'),tr('Ese tinto me devuelve el turno completo.'))],
  rival:persona(tr('Fabián'),'hombre07',tr('Vende con parlante y promoción eterna'),tr('¡Lleve dos y le doy el saludo gratis!')),
  dias:[
   dia(tr('Primer día en Kennedy. Aquí se madruga más que el sol y se pregunta de frente.'),
    llevar(0,1,3000,tr('Lleve esta portacomida al taller de Jairo.'),tr('Sudado de pollo. Usted trajo la felicidad.')),
    tr('El salón comunal tiene el techo roto y están recogiendo fondos.'),
    op(tr('Aportar para las tejas'),tr('Su nombre queda en la cartelera, con marcador grueso.'),{cuesta:6000,lazo:2,luego:{dia:4,fama:.08,msg:tr('Las tejas ya están puestas y la cuadra sabe quién ayudó.')}}),
    op(tr('Ofrecer tinto a la cuadrilla'),tr('Martillo en una mano, vaso en la otra.'),{lazo:1,fama:.03})),
   dia(tr('Fabián prendió el parlante a las seis. Se oye hasta en Soacha.'),
    traer(2,'pan',2,4000,tr('Salgo de turno y no he desayunado. ¿Me trae dos panes?'),tr('Pan fresco después de doce horas. Qué cosa tan buena.')),
    tr('Fabián le propone hacer promoción en llave: dos tintos y su parlante.'),
    op(tr('Entrar a la promoción'),tr('Su nombre sonando en toda la cuadra. Qué pena y qué éxito.'),{gente:.08,fama:-.03}),
    op(tr('Vender sin bulla'),tr('Hay quien cruza la calle buscando silencio.'),{fama:.06,lazo:1})),
   dia(tr('Doña Stella convoca bazar para el domingo: hay que pagar el resto del techo.'),
    cubrir(1,30,6000,tr('Voy por unos rines. ¿Me cuida el taller?'),tr('Todo en su puesto. Hasta las tuercas contadas.')),
    tr('Lorena pide que le guarde desayuno fiado hasta la quincena.'),
    op(tr('Guardarle el desayuno'),tr('«Dios le pague, y yo también».'),{cuesta:4000,lazo:2,luego:{dia:5,plata:10000,msg:tr('Llegó la quincena: Lorena pagó y encargó desayunos para su turno.')}}),
    op(tr('Cobrarle de una vez'),tr('Paga con las últimas monedas. Silencio incómodo.'),{plata:2000,lazo:-2})),
   dia(tr('Llovió toda la noche. El salón comunal amaneció con charco.'),
    llevar(1,0,4000,tr('Lleve esta lona donde Doña Stella, antes de que se moje el arroz.'),tr('Arroz a salvo. El domingo hay bazar pase lo que pase.')),
    tr('Jairo ofrece armarle un carrito con piezas viejas si le invierte.'),
    op(tr('Invertir en el taller'),tr('Jairo saca el soplete antes de que usted se arrepienta.'),{cuesta:9000,lazo:2,luego:{dia:6,gente:.1,msg:tr('El letrero rodante de Jairo está jalando clientela desde la avenida.')}}),
    op(tr('Ayudarle a ordenar'),tr('Aparecieron tres llaves y una foto de 1998.'),{lazo:2}),
    op(tr('Dejarlo para después'),tr('Sin afán. El soplete espera.'))),
   dia(tr('A Fabián se le mojó el parlante. Sin ruido, casi no le compran.'),
    traer(0,'cafe',5,6000,tr('Estamos cocinando para el bazar. ¿Trae café para cinco?'),tr('Con café esta cocina no la para nadie.')),
    tr('Fabián anda sin ventas. ¿Qué hace?'),
    op(tr('Invitarlo a vender en el bazar'),tr('Llega sin parlante y con ganas.'),{lazo:2,luego:{dia:7,plata:8000,lazo:2,msg:tr('Fabián trajo su gente al bazar y compartió la venta.')}}),
    op(tr('Aprovechar el silencio'),tr('La fila es toda suya.'),{plata:8000,lazo:-2})),
   dia(tr('Víspera del bazar. Hasta los perros de la cuadra andan ocupados.'),
    llevar(2,1,4000,tr('Lleve este botiquín al taller, por si alguien se machuca.'),tr('Justo a tiempo: ya me pegué con el martillo.')),
    tr('Falta quien pregone el bazar en la avenida.'),
    op(tr('Pregonar con Jairo en bicicleta'),tr('Dos vueltas al barrio y media localidad avisada.'),{lazo:3}),
    op(tr('Preparar más surtido'),tr('Mañana no se le va nadie sin comprar.'),{plata:6000,fama:.04})),
   dia(tr('Domingo de bazar. Jairo dice que este año la cuadra corre la Vuelta a Bogotá.'),
    cubrir(0,30,7000,tr('Me llaman a la rifa. ¿Me cuida la olla?'),tr('Ni se pegó ni se la comieron. Qué talento.')),
    tr('Sobraron fondos después de pagar el techo.'),
    op(tr('Para uniformes de la cuadra'),tr('Doña Stella ya está escogiendo el color.'),{lazo:2}),
    op(tr('Pagar el trabajo a cada puesto'),tr('El sudor vale. Todo el mundo contento.'),{plata:12000}))]
 }),
 bolivar:()=>({
  elenco:[
   persona(tr('Doña Gladys'),'mujer09',tr('Tiene la tienda de la loma'),tr('Suba despacio, que la loma cobra peaje en aire.')),
   persona(tr('Camilo'),'hombre17',tr('Pinta murales'),tr('A esta pared le falta amarillo. Y a ese puesto también.')),
   persona(tr('Doña Mercedes'),'mujer08',tr('Cultiva la huerta de la cuadra'),tr('La cilantrera no se riega con afán.'))],
  rival:persona(tr('Yolanda'),'oficinaf04',tr('Vende aromáticas hace veinte años'),tr('Yo aquí vendía cuando no había ni cable.')),
  dias:[
   dia(tr('Primer día en Ciudad Bolívar. La ciudad entera se ve desde acá, y el frío también.'),
    traer(0,'agua',2,4000,tr('Se atrasó el surtido de la tienda. ¿Me trae dos aguas?'),tr('Cumplió. En esta loma eso se recuerda.')),
    tr('Yolanda advierte: las aromáticas son de ella.'),
    op(tr('Respetarle las aromáticas'),tr('Asiente. Es casi un abrazo, viniendo de ella.'),{lazo:2,luego:{dia:3,fama:.07,msg:tr('Yolanda anda diciendo que usted sabe respetar. Eso vale oro.')}}),
    op(tr('Vender lo que quiera'),tr('Libre es. Ella apunta algo en la memoria.'),{plata:4000,lazo:-2})),
   dia(tr('Camilo empezó un mural frente a la tienda. Toda la loma opina.'),
    llevar(1,0,4000,tr('Lleve este boceto donde Doña Gladys, a ver si lo aprueba.'),tr('Que quede el colibrí. Dígale que sí.')),
    tr('Falta pintura amarilla para el mural.'),
    op(tr('Comprar un galón'),tr('El colibrí ya tiene pecho. Su puesto, fondo de lujo.'),{cuesta:7000,lazo:2,luego:{dia:4,gente:.1,msg:tr('El mural está atrayendo visitantes que suben a tomar fotos y tinto.')}}),
    op(tr('Invitar tinto a quienes pintan'),tr('Pintan más derecho. Comprobado.'),{lazo:1,fama:.03})),
   dia(tr('La huerta de Doña Mercedes dio cosecha. Huele a hierbabuena.'),
    cubrir(2,30,5000,tr('Voy por semillas. ¿Me espanta las palomas de la huerta?'),tr('Ni una paloma coronó. Excelente guardia.')),
    tr('Doña Mercedes ofrece hierbas para que venda aromáticas.'),
    op(tr('Proponerle a Yolanda venderlas'),tr('Yolanda huele las hierbas y acepta sin mirarle.'),{lazo:3,luego:{dia:5,plata:9000,msg:tr('Yolanda vendió las hierbas y le dio su parte, peso por peso.')}}),
    op(tr('Venderlas usted'),tr('Buen negocio. Yolanda cierra su termo de un golpe.'),{plata:9000,lazo:-2})),
   dia(tr('Aguacero con granizo. El puesto de Yolanda quedó en el piso.'),
    llevar(0,2,5000,tr('Lleve este plástico a la huerta antes de que el granizo la acabe.'),tr('Salvó la cosecha. Eso alimenta a media cuadra.')),
    tr('Yolanda perdió mercancía y no pide ayuda.'),
    op(tr('Compartirle surtido'),tr('Recibe sin mirar. Los ojos la delatan.'),{cuesta:8000,lazo:3,luego:{dia:6,plata:8000,fama:.08,msg:tr('Yolanda devolvió el favor: le mandó su clientela de toda la vida.')}}),
    op(tr('Armarle el puesto'),tr('Dos puntillas y una pita. Aguanta.'),{lazo:2}),
    op(tr('Atender a su clientela'),tr('Hoy se vende. Mañana se verá.'),{plata:6000,lazo:-2})),
   dia(tr('El sábado es el festival de la loma. Todo se sube a hombro.'),
    traer(1,'vasos',6,5000,tr('Necesito vasos para mezclar colores. ¿Me trae seis?'),tr('Seis vasos, seis colores. El mural sale.')),
    tr('Hay que decidir dónde poner la tarima.'),
    op(tr('Junto a la tienda y la huerta'),tr('Gladys y Mercedes reparten el trabajo sin pelear. Milagro.'),{lazo:2}),
    op(tr('Junto a su puesto'),tr('Vista, música y fila. Se le nota la sonrisa.'),{plata:6000,fama:.04,lazo:-1})),
   dia(tr('Festival. La loma estrena mural y nadie se quiere bajar.'),
    llevar(2,1,5000,tr('Lleve estas flores al mural, para la foto.'),tr('Quedan perfectas. Usted sale en la foto, sí o sí.')),
    tr('Camilo quiere pintar a alguien de la cuadra en la última pared.'),
    op(tr('Que pinte a Yolanda'),tr('Se hace la dura. Luego pide que le borren una arruga.'),{lazo:3,luego:{dia:7,fama:.1,msg:tr('El retrato de Yolanda es la comidilla: la loma entera pasa por su cuadra.')}}),
    op(tr('Que pinte su puesto'),tr('Su termo, a tres metros de alto.'),{fama:.08,plata:4000})),
   dia(tr('Domingo. Quien sube esta loma a diario está para la Vuelta a Bogotá.'),
    cubrir(0,30,7000,tr('Voy a inscribir a los de la loma. ¿Me atiende la tienda?'),tr('Ya hay equipo anotado. Piernas de loma sobran.')),
    tr('El festival dejó fondos. ¿Para qué?'),
    op(tr('Para las bicicletas del equipo'),tr('Camilo ya está pintando los marcos.'),{lazo:2}),
    op(tr('Repartir entre quienes trabajaron'),tr('Plata justa, caras contentas.'),{plata:12000}))]
 })
}
const armados={}
export const guion=b=>Object.hasOwn(GUIONES,b)?armados[b]??=GUIONES[b]():null
export const FINALES=()=>({
 leyenda:{titulo:tr('La cuadra es su casa'),texto:tr('Llegó con una maleta. Hoy tiene puesto, ahorros y un equipo entero para la Vuelta a Bogotá.')},
 cuadra:{titulo:tr('Gente antes que plata'),texto:tr('La caja está flaca, pero la cuadra no le suelta: entre todos le arman equipo para la Vuelta a Bogotá.')},
 negocio:{titulo:tr('El puesto despegó'),texto:tr('La caja suena bonito. Falta hacer amistades, y la Vuelta a Bogotá es buena parte para empezar.')},
 arranque:{titulo:tr('Apenas está arrancando'),texto:tr('La primera semana fue dura y aquí sigue. Bogotá premia a quien insiste, y la Vuelta a Bogotá también.')}
})

// --- El estado, dentro de la partida ---
const acotar=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):0
const nuevo=(barrio,vuelta=false)=>({barrio,paso:0,elegidas:[],mejoras:[],lazo:0,gente:0,amanecido:0,noche:0,encargo:null,final:'',vuelta})
// Lo que viene del guardado: se revisa aquí (leer(), en rebusqueLogica.js). undefined si no sirve.
export function leerHistoria(d){
 if(!d||typeof d.barrio!=='string'||!Object.hasOwn(GUIONES,d.barrio))return
 const h=nuevo(d.barrio,d.vuelta===true),entero=(v,b)=>Math.floor(acotar(v,0,b))
 h.paso=entero(d.paso,DIAS);h.amanecido=entero(d.amanecido,DIAS);h.noche=entero(d.noche,1e6)
 if(Array.isArray(d.elegidas)&&d.elegidas.length===h.paso)h.elegidas=d.elegidas.map(i=>entero(i,3))
 if(Array.isArray(d.mejoras))h.mejoras=Object.keys(MEJORAS).filter(k=>d.mejoras.includes(k))
 h.lazo=acotar(d.lazo,-50,50);h.gente=acotar(d.gente,-.15,.25)
 const c=d.encargo
 if(c&&Number.isInteger(c.dia))h.encargo={dia:c.dia,hecho:c.hecho===true,seg:acotar(c.seg,0,999)}
 h.final=Object.hasOwn(FINALES(),d.final)?d.final:''
 return h
}
// La historia de la partida, creada si falta. null en un barrio sin historia.
export function historia(e){
 if(!Object.hasOwn(GUIONES,e.barrio))return null
 if(e.historia?.barrio!==e.barrio)e.historia=nuevo(e.barrio,e.historia?.vuelta)
 return e.historia
}
export const invitaVuelta=e=>e?.historia?.vuelta===true
// El día de historia en curso (su guion), o null si ya terminó.
export function hoy(e){
 const h=historia(e)
 return h&&h.paso<DIAS?guion(h.barrio).dias[h.paso]:null
}
function sumar(e,{plata=0,fama=0,gente=0,lazo=0}){
 const h=e.historia
 e.plata=Math.max(0,e.plata+plata)
 e.clientela=Math.max(.6,Math.min(1.6,e.clientela+fama))
 h.gente=acotar(h.gente+gente,-.15,.25);h.lazo=acotar(h.lazo+lazo,-50,50)
}

// --- La mañana: lo que dejaron las decisiones ---
const consecuencias=h=>h.elegidas.map((o,i)=>guion(h.barrio).dias[i].o[o]?.luego).filter(l=>l?.dia===h.paso+1)
export const noticias=e=>historia(e)?consecuencias(e.historia).map(l=>l.msg):[]
// Una vez por día de historia: cobra o paga lo pendiente. null si ya amaneció o no hay más días.
export function amanecer(e){
 const h=historia(e)
 if(!h||h.paso>=DIAS||h.amanecido===h.paso+1||e.fase!=='dia')return null
 h.amanecido=h.paso+1;h.encargo=null
 const llegan=consecuencias(h)
 for(const l of llegan)sumar(e,l)
 return {dia:h.paso+1,cuento:hoy(e).cuento,noticias:llegan.map(l=>l.msg)}
}

// --- La noche: una decisión ---
export function decision(e){
 const d=hoy(e)
 return d&&e.fase==='cuentas'&&e.historia.noche!==e.dia?d:null
}
export const puede=(e,i)=>{const o=hoy(e)?.o[i];return !!o&&e.plata>=(o.cuesta||0)}
// Devuelve lo que pasó, o null si no se puede.
export function elegir(e,i){
 const d=decision(e)
 if(!d||!puede(e,i))return null
 const h=e.historia,o=d.o[i]
 // Quedar mal con un encargo aceptado también cuenta.
 if(h.encargo?.dia===h.paso+1&&!h.encargo.hecho)sumar(e,{lazo:-1})
 sumar(e,{...o,plata:(o.plata||0)-(o.cuesta||0)})
 h.elegidas.push(i);h.paso++;h.noche=e.dia;h.encargo=null
 if(h.paso===DIAS){h.final=finalDe(e);h.vuelta=true}
 return o.r
}
export function finalDe(e){
 const h=historia(e)
 if(!h)return ''
 const caja=e.plata-e.deuda+h.mejoras.reduce((a,k)=>a+MEJORAS[k].precio,0)
 return h.lazo>=LAZO?(caja>=CAJA?'leyenda':'cuadra'):caja>=CAJA?'negocio':'arranque'
}

// --- El encargo del día, de 10 a. m. a 5 p. m. estado: antes, nuevo, andando, hecho o perdido ---
export function encargo(e){
 const def=hoy(e)?.encargo
 if(!def||e.fase!=='dia')return null
 const h=e.historia,c=h.encargo?.dia===h.paso+1?h.encargo:null
 const estado=c?.hecho?'hecho':e.hora>=HASTA?'perdido':c?'andando':e.hora<DESDE?'antes':'nuevo'
 return {def,estado,seg:c?.seg||0}
}
export function aceptar(e){
 if(encargo(e)?.estado!=='nuevo')return false
 e.historia.encargo={dia:e.historia.paso+1,hecho:false,seg:0}
 return true
}
function cumplir(e,def){
 e.historia.encargo.hecho=true;sumar(e,{plata:def.pago,lazo:1})
 return def.gracias
}
// Entregar lo que se llevó o se trajo. Devuelve el agradecimiento, o null si no se puede.
export function entregar(e){
 const c=encargo(e)
 if(c?.estado!=='andando'||c.def.tipo==='cubrir')return null
 const {insumo,n}=c.def
 if(insumo){
  if(e.inventario[insumo]<n)return null
  e.inventario[insumo]-=n
 }
 return cumplir(e,c.def)
}
// Cubrir un puesto: suma dt segundos mientras se esté allá. Devuelve el agradecimiento al completar.
export function cuidar(e,dt,alla){
 const c=encargo(e)
 if(c?.estado!=='andando'||c.def.tipo!=='cubrir'||!alla)return null
 const q=e.historia.encargo
 q.seg=Math.min(c.def.seg,q.seg+dt)
 return q.seg>=c.def.seg?cumplir(e,c.def):null
}

// --- Las mejoras del puesto ---
export function comprarMejora(e,k){
 const h=historia(e)
 if(!h||!Object.hasOwn(MEJORAS,k)||h.mejoras.includes(k)||e.plata<MEJORAS[k].precio)return false
 e.plata-=MEJORAS[k].precio;h.mejoras.push(k)
 return true
}
// Cuánto cambia el puesto: 'gente' (según el clima) y 'servir' multiplican; 'paciencia' suma segundos.
export function ventaja(e,que,tiempo){
 const h=e.historia?.barrio===e.barrio?e.historia:null,tiene=k=>!!h?.mejoras.includes(k)
 if(que==='servir')return tiene('termo')?.65:1
 if(que==='paciencia')return tiene('sombrilla')?5:0
 return h?(1+h.gente)*(tiene('carrito')?1.15:1)*(tiene('sombrilla')&&tiempo!=='frio'?1.15:1):1
}
