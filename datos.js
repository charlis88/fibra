// Músculos, ejercicios y cálculo de recuperación.
// músculo: [nombre, nombre anatómico, región, horas base de recuperación, qué hace]
export const MUSCULOS = {
  pec_s: ['Pectoral superior', 'Pectoralis major, porción clavicular', 'Pecho', 60, 'Sube el brazo hacia el frente y lo lleva hacia el centro. Da volumen a la parte alta del pecho.'],
  pec_m: ['Pectoral medio', 'Pectoralis major, porción esternocostal', 'Pecho', 60, 'Junta los brazos por delante del cuerpo y empuja. Es la parte más grande del pecho.'],
  pec_i: ['Pectoral inferior', 'Pectoralis major, porción abdominal', 'Pecho', 60, 'Empuja hacia abajo y adelante, como en los fondos.'],
  pec_min: ['Pectoral menor', 'Pectoralis minor', 'Pecho', 48, 'Está debajo del pectoral grande. Baja y estabiliza la escápula.'],
  del_a: ['Hombro frontal', 'Deltoides, porción clavicular', 'Hombros', 48, 'Levanta el brazo hacia el frente. Ayuda en todos los empujes.'],
  del_l: ['Hombro lateral', 'Deltoides, porción acromial', 'Hombros', 48, 'Levanta el brazo hacia el lado. Es el que hace ver los hombros anchos.'],
  del_p: ['Hombro posterior', 'Deltoides, porción espinal', 'Hombros', 48, 'Lleva el brazo hacia atrás. Mejora la postura y equilibra el hombro.'],
  bic: ['Bíceps', 'Biceps brachii', 'Brazos', 60, 'Dobla el codo y gira la palma hacia arriba.'],
  braq: ['Braquial', 'Brachialis', 'Brazos', 60, 'Está debajo del bíceps y es el que más fuerza hace al doblar el codo.'],
  coraco: ['Coracobraquial', 'Coracobrachialis', 'Brazos', 48, 'Acerca el brazo al cuerpo y ayuda a llevarlo al frente.'],
  brr: ['Braquiorradial', 'Brachioradialis', 'Antebrazos', 36, 'Dobla el codo con el pulgar hacia arriba. Es el grueso del antebrazo.'],
  tri_la: ['Tríceps, cabeza larga', 'Triceps brachii, caput longum', 'Brazos', 48, 'Estira el codo y lleva el brazo atrás. Se estira más con el brazo sobre la cabeza.'],
  tri_lat: ['Tríceps, cabeza lateral', 'Triceps brachii, caput laterale', 'Brazos', 48, 'Estira el codo. Forma la parte de afuera de la «herradura».'],
  tri_med: ['Tríceps, cabeza medial', 'Triceps brachii, caput mediale', 'Brazos', 48, 'Trabaja en toda extensión del codo, justo debajo de las otras dos cabezas.'],
  a_flex: ['Flexores del antebrazo', 'Flexores del carpo y de los dedos', 'Antebrazos', 36, 'Cierran la mano y doblan la muñeca. Son tu agarre.'],
  a_ext: ['Extensores del antebrazo', 'Extensores del carpo y de los dedos', 'Antebrazos', 36, 'Abren la mano y levantan la muñeca.'],
  trap_s: ['Trapecio superior', 'Trapezius, porción descendente', 'Espalda', 48, 'Sube los hombros y sostiene el cuello.'],
  trap_m: ['Trapecio medio', 'Trapezius, porción transversa', 'Espalda', 48, 'Junta las escápulas hacia la columna.'],
  trap_i: ['Trapecio inferior', 'Trapezius, porción ascendente', 'Espalda', 48, 'Baja las escápulas y protege el hombro al subir los brazos.'],
  dorsal: ['Dorsal ancho', 'Latissimus dorsi', 'Espalda', 60, 'Baja y lleva atrás el brazo. Es el que da la forma de «V» a la espalda.'],
  romb: ['Romboides', 'Rhomboideus major y minor', 'Espalda', 48, 'Está debajo del trapecio. Junta las escápulas.'],
  infra: ['Infraespinoso', 'Infraspinatus', 'Espalda', 48, 'Gira el brazo hacia afuera. Parte del manguito rotador.'],
  red_men: ['Redondo menor', 'Teres minor', 'Espalda', 48, 'Gira el brazo hacia afuera y estabiliza el hombro.'],
  red_may: ['Redondo mayor', 'Teres major', 'Espalda', 48, 'Ayuda al dorsal a bajar el brazo.'],
  supra: ['Supraespinoso', 'Supraspinatus', 'Espalda', 48, 'Inicia la subida lateral del brazo. Es el que más se lesiona del manguito rotador.'],
  subesc: ['Subescapular', 'Subscapularis', 'Espalda', 48, 'Está entre la escápula y las costillas. Gira el brazo hacia adentro.'],
  serr: ['Serrato anterior', 'Serratus anterior', 'Pecho', 36, 'Pega la escápula a las costillas y la lleva adelante al empujar.'],
  eleva: ['Elevador de la escápula', 'Levator scapulae', 'Cuello', 48, 'Sube la escápula. Suele cargarse con el estrés y la mala postura.'],
  erect: ['Erectores de la columna', 'Erector spinae', 'Espalda', 72, 'Mantienen la espalda recta. Trabajan fuerte en peso muerto y sentadilla.'],
  ql: ['Cuadrado lumbar', 'Quadratus lumborum', 'Abdomen', 48, 'Estabiliza la cintura y te inclina hacia el lado.'],
  recto: ['Recto abdominal', 'Rectus abdominis', 'Abdomen', 36, 'Los «cuadritos». Acerca las costillas a la pelvis.'],
  obl_e: ['Oblicuo externo', 'Obliquus externus abdominis', 'Abdomen', 36, 'Gira e inclina el tronco. Marca los lados de la cintura.'],
  obl_i: ['Oblicuo interno', 'Obliquus internus abdominis', 'Abdomen', 36, 'Está debajo del externo y gira el tronco hacia su mismo lado.'],
  transv: ['Transverso abdominal', 'Transversus abdominis', 'Abdomen', 36, 'La faja natural: aprieta el abdomen y protege la espalda.'],
  psoas: ['Psoas ilíaco', 'Iliopsoas', 'Caderas', 48, 'Sube la rodilla hacia el pecho. Se acorta si pasas mucho tiempo sentado.'],
  glu_may: ['Glúteo mayor', 'Gluteus maximus', 'Glúteos', 60, 'Estira la cadera: levantarte, saltar, empujar el suelo. El músculo más grande del cuerpo.'],
  glu_med: ['Glúteo medio', 'Gluteus medius', 'Glúteos', 48, 'Abre la pierna y mantiene nivelada la cadera al caminar.'],
  glu_min: ['Glúteo menor', 'Gluteus minimus', 'Glúteos', 48, 'Está debajo del medio y lo ayuda a estabilizar la cadera.'],
  tfl: ['Tensor de la fascia lata', 'Tensor fasciae latae', 'Caderas', 48, 'Tensa la banda blanca del lado del muslo y ayuda a abrir la pierna.'],
  rot: ['Rotadores de la cadera', 'Piriformis, obturadores y gemelos', 'Glúteos', 48, 'Músculos profundos que giran la pierna hacia afuera.'],
  aduct: ['Aductores', 'Adductor longus, brevis y magnus', 'Piernas', 48, 'Cierran las piernas y estabilizan la sentadilla.'],
  grac: ['Grácil', 'Gracilis', 'Piernas', 48, 'Cierra la pierna y ayuda a doblar la rodilla.'],
  sart: ['Sartorio', 'Sartorius', 'Piernas', 48, 'El músculo más largo del cuerpo. Cruza el muslo y te deja sentarte con las piernas cruzadas.'],
  rf: ['Recto femoral', 'Rectus femoris', 'Piernas', 60, 'Parte central del cuádriceps. Estira la rodilla y sube el muslo.'],
  vl: ['Vasto lateral', 'Vastus lateralis', 'Piernas', 60, 'Parte externa del cuádriceps. Estira la rodilla.'],
  vm: ['Vasto medial', 'Vastus medialis', 'Piernas', 60, 'La «gota» sobre la rodilla. Estira la rodilla y guía la rótula.'],
  vi: ['Vasto intermedio', 'Vastus intermedius', 'Piernas', 60, 'Está debajo del recto femoral. Estira la rodilla.'],
  bf: ['Bíceps femoral', 'Biceps femoris', 'Piernas', 60, 'Parte externa del femoral. Dobla la rodilla y estira la cadera.'],
  st: ['Semitendinoso', 'Semitendinosus', 'Piernas', 60, 'Parte interna del femoral. Dobla la rodilla y estira la cadera.'],
  sm: ['Semimembranoso', 'Semimembranosus', 'Piernas', 60, 'Está debajo del semitendinoso. Dobla la rodilla y estira la cadera.'],
  gas: ['Gemelos', 'Gastrocnemius', 'Pantorrillas', 36, 'Te ponen de puntillas y dan la forma de la pantorrilla.'],
  sol: ['Sóleo', 'Soleus', 'Pantorrillas', 36, 'Está debajo de los gemelos. Sigue trabajando con la rodilla doblada.'],
  tib_a: ['Tibial anterior', 'Tibialis anterior', 'Pantorrillas', 36, 'Levanta la punta del pie. Protege la espinilla al correr.'],
  per: ['Peroneos', 'Fibularis longus y brevis', 'Pantorrillas', 36, 'Estabilizan el tobillo y evitan que se doble.'],
  tib_p: ['Tibial posterior y flexores', 'Tibialis posterior', 'Pantorrillas', 36, 'Músculos profundos que sostienen el arco del pie.'],
  ecm: ['Esternocleidomastoideo', 'Sternocleidomastoideus', 'Cuello', 48, 'Gira y dobla la cabeza.'],
  cuello: ['Músculos del cuello', 'Escalenos, esplenios e hioideos', 'Cuello', 48, 'Sostienen y mueven la cabeza, y ayudan a tragar y respirar.'],
  mano: ['Músculos de la mano', 'Tenares, hipotenares e interóseos', 'Antebrazos', 36, 'Dan precisión y fuerza de pinza a los dedos.'],
  pie: ['Músculos del pie', 'Músculos intrínsecos del pie', 'Pantorrillas', 36, 'Sostienen el arco y dan equilibrio.'],
  interc: ['Intercostales', 'Intercostales externi', 'Pecho', 36, 'Abren las costillas al respirar.'],
  cara: ['Músculos de la cara', 'Músculos faciales y masticadores', 'Cuello', 24, 'Hacen los gestos y mueven la mandíbula.'],
  lig: ['Ligamentos', 'Retináculos', 'Pantorrillas', 24, 'Bandas que mantienen los tendones en su sitio.'],
};
export const EQUIPO = {B: 'Barra', M: 'Mancuernas', P: 'Polea', Q: 'Máquina', C: 'Peso corporal'};
// ejercicio: [id, nombre, equipo, {músculo: carga 0-1}, pasos, error común]
const E = [
  ['banca', 'Press de banca', 'B', {pec_m: 1, pec_s: .5, pec_i: .6, del_a: .5, tri_lat: .5, tri_med: .5, tri_la: .3, serr: .2}, ['Acuéstate con los pies firmes y las escápulas juntas.', 'Baja la barra al centro del pecho, codos a unos 45–60°.', 'Empuja hasta estirar los brazos sin despegar la espalda.'], 'Abrir los codos a 90° o rebotar la barra en el pecho.'],
  ['banca_inc', 'Press inclinado', 'M', {pec_s: 1, pec_m: .5, del_a: .6, tri_lat: .4, tri_med: .4, tri_la: .25}, ['Banco a unos 30°.', 'Baja las mancuernas al lado de la parte alta del pecho.', 'Sube juntándolas arriba, sin chocarlas.'], 'Banco muy vertical: pasa a ser ejercicio de hombro.'],
  ['aperturas', 'Cruce en polea', 'P', {pec_m: 1, pec_i: .7, pec_s: .4, del_a: .3, coraco: .4}, ['Un pie adelante y el pecho arriba.', 'Junta las manos en arco, codos algo doblados.', 'Vuelve lento hasta sentir el estiramiento.'], 'Doblar y estirar los codos como si fuera un press.'],
  ['fondos', 'Fondos en paralelas', 'C', {pec_i: 1, pec_m: .6, tri_lat: .7, tri_med: .7, tri_la: .5, del_a: .5, pec_min: .5}, ['Inclina un poco el tronco adelante.', 'Baja hasta que el hombro quede a la altura del codo.', 'Sube sin encoger los hombros.'], 'Bajar demasiado y cargar el hombro.'],
  ['flexiones', 'Flexiones de pecho', 'C', {pec_m: 1, pec_s: .4, pec_i: .5, del_a: .5, tri_lat: .5, tri_med: .5, serr: .5, recto: .2}, ['Manos un poco más abiertas que los hombros.', 'Cuerpo recto de cabeza a talones.', 'Baja hasta casi tocar el suelo y empuja.'], 'Dejar caer la cadera.'],
  ['flexion_plus', 'Flexión con empuje escapular', 'C', {serr: 1, pec_m: .3, pec_min: .5}, ['Ponte en plancha con los brazos rectos.', 'Junta las escápulas sin doblar los codos.', 'Empuja el suelo y sepáralas al máximo.'], 'Doblar los codos.'],
  ['militar', 'Press militar', 'B', {del_a: 1, del_l: .6, tri_lat: .5, tri_med: .5, tri_la: .4, trap_s: .3, pec_s: .3, serr: .4, supra: .3}, ['Aprieta abdomen y glúteos.', 'Sube la barra pegada a la cara.', 'Termina con la cabeza entre los brazos.'], 'Arquear la espalda baja.'],
  ['laterales', 'Elevaciones laterales', 'M', {del_l: 1, supra: .5, del_a: .25, trap_s: .25}, ['Codos un poco doblados.', 'Sube hacia los lados hasta la altura del hombro.', 'Baja en 2 o 3 segundos.'], 'Balancear el cuerpo o encoger los hombros.'],
  ['pajaros', 'Pájaros (elevación posterior)', 'M', {del_p: 1, trap_m: .5, romb: .5, infra: .4, red_men: .4}, ['Inclina el tronco con la espalda recta.', 'Abre los brazos hacia los lados.', 'Baja sin soltar la tensión.'], 'Usar demasiado peso y tirar con la espalda.'],
  ['facepull', 'Face pull', 'P', {del_p: 1, trap_m: .6, trap_i: .5, infra: .7, red_men: .6, romb: .5}, ['Polea a la altura de la cara, con cuerda.', 'Tira hacia la frente con los codos altos.', 'Termina girando las manos hacia atrás.'], 'Echar el cuerpo hacia atrás.'],
  ['rot_ext', 'Rotación externa', 'P', {infra: 1, red_men: 1, del_p: .3}, ['Codo pegado al cuerpo, doblado a 90°.', 'Gira el antebrazo hacia afuera.', 'Vuelve lento.'], 'Separar el codo del cuerpo.'],
  ['rot_int', 'Rotación interna', 'P', {subesc: 1, red_may: .4, pec_m: .2}, ['Codo pegado al cuerpo, doblado a 90°.', 'Lleva la mano hacia el abdomen.', 'Vuelve lento.'], 'Girar el tronco para ayudar.'],
  ['dominadas', 'Dominadas', 'C', {dorsal: 1, red_may: .6, bic: .5, braq: .5, trap_i: .5, romb: .5, del_p: .3, a_flex: .4}, ['Cuélgate con agarre algo más ancho que los hombros.', 'Baja primero los hombros y tira con los codos.', 'Pasa la barbilla y baja completo.'], 'Balancearte o hacer medio recorrido.'],
  ['jalon', 'Jalón al pecho', 'P', {dorsal: 1, red_may: .6, bic: .4, braq: .4, trap_i: .4, romb: .4, a_flex: .3}, ['Muslos firmes bajo el soporte.', 'Lleva la barra a la parte alta del pecho.', 'Sube controlando hasta estirar.'], 'Tirar detrás de la nuca.'],
  ['remo_barra', 'Remo con barra', 'B', {dorsal: .9, romb: .9, trap_m: 1, del_p: .6, bic: .5, braq: .5, erect: .5, trap_i: .4, a_flex: .4, red_may: .4}, ['Inclina el tronco con la espalda recta.', 'Lleva la barra al ombligo.', 'Junta las escápulas arriba.'], 'Redondear la espalda.'],
  ['remo_polea', 'Remo sentado en polea', 'P', {romb: 1, trap_m: .9, dorsal: .8, del_p: .5, bic: .4, braq: .4, red_may: .4}, ['Pecho arriba y rodillas algo dobladas.', 'Tira hacia el abdomen.', 'Estira los brazos sin encorvarte.'], 'Balancear el tronco.'],
  ['remo_mano', 'Remo a una mano', 'M', {dorsal: 1, red_may: .5, romb: .6, trap_m: .6, bic: .4, braq: .4, del_p: .4}, ['Apoya la rodilla y la mano en el banco.', 'Lleva el codo hacia la cadera.', 'Baja hasta estirar el dorsal.'], 'Girar el tronco para subir más peso.'],
  ['pullover', 'Pullover en polea', 'P', {dorsal: 1, red_may: .7, tri_la: .4, serr: .3}, ['Brazos casi rectos.', 'Baja la barra en arco hasta los muslos.', 'Sube hasta sentir el estiramiento.'], 'Doblar los codos.'],
  ['encog', 'Encogimientos', 'M', {trap_s: 1, eleva: .8, a_flex: .3}, ['Brazos rectos a los lados.', 'Sube los hombros hacia las orejas.', 'Aguanta 1 segundo y baja lento.'], 'Hacer círculos con los hombros.'],
  ['y_banco', 'Elevación en Y', 'M', {trap_i: 1, del_l: .3, trap_m: .4, serr: .3, supra: .4}, ['Boca abajo en un banco inclinado.', 'Sube los brazos formando una Y.', 'Pulgares hacia arriba y poco peso.'], 'Encoger los hombros.'],
  ['muerto', 'Peso muerto', 'B', {erect: 1, glu_may: 1, bf: .8, st: .8, sm: .8, trap_m: .5, trap_s: .4, dorsal: .4, vl: .4, vm: .4, aduct: .5, a_flex: .6, vi: .4, ql: .5}, ['Barra pegada a las espinillas.', 'Espalda recta y abdomen apretado.', 'Empuja el suelo y sube cadera y pecho a la vez.'], 'Redondear la espalda o alejar la barra.'],
  ['rumano', 'Peso muerto rumano', 'B', {bf: 1, st: 1, sm: 1, glu_may: .8, erect: .6, aduct: .4, a_flex: .3}, ['Rodillas algo dobladas y fijas.', 'Lleva la cadera atrás con la barra pegada.', 'Baja hasta sentir el estiramiento y vuelve.'], 'Convertirlo en sentadilla.'],
  ['hiper', 'Hiperextensiones', 'C', {erect: 1, glu_may: .6, bf: .5, st: .5, sm: .5}, ['Cadera apoyada justo en el borde.', 'Baja con la espalda recta.', 'Sube hasta quedar alineado.'], 'Subir de más y arquear la espalda.'],
  ['curl', 'Curl con barra', 'B', {bic: 1, braq: .7, brr: .4, a_flex: .3}, ['Codos quietos al lado del cuerpo.', 'Sube sin mover los hombros.', 'Baja en 2 o 3 segundos.'], 'Balancear la espalda.'],
  ['curl_inc', 'Curl inclinado', 'M', {bic: 1, braq: .5, brr: .3}, ['Banco a unos 45–60°.', 'Deja los brazos colgar atrás.', 'Sube girando la palma hacia arriba.'], 'Adelantar los codos.'],
  ['martillo', 'Curl martillo', 'M', {braq: 1, brr: 1, bic: .6, a_ext: .3}, ['Pulgares hacia arriba.', 'Sube sin girar la muñeca.', 'Baja controlado.'], 'Mover los hombros.'],
  ['curl_inv', 'Curl con agarre inverso', 'B', {brr: 1, braq: .8, a_ext: .8, bic: .3}, ['Palmas hacia abajo.', 'Codos quietos.', 'Sube hasta la altura del pecho.'], 'Doblar las muñecas.'],
  ['ext_polea', 'Extensión de tríceps en polea', 'P', {tri_lat: 1, tri_med: .9, tri_la: .6}, ['Codos pegados al cuerpo.', 'Estira los brazos por completo.', 'Sube solo hasta 90°.'], 'Mover los hombros.'],
  ['ext_cabeza', 'Extensión sobre la cabeza', 'P', {tri_la: 1, tri_med: .7, tri_lat: .6}, ['Brazos al lado de la cabeza.', 'Baja detrás de la nuca.', 'Estira sin abrir los codos.'], 'Arquear la espalda.'],
  ['frances', 'Press francés', 'B', {tri_la: .9, tri_med: .9, tri_lat: .9}, ['Acostado, con los brazos verticales.', 'Baja la barra hacia la frente.', 'Estira moviendo solo el codo.'], 'Abrir los codos.'],
  ['muneca', 'Curl de muñeca', 'M', {a_flex: 1}, ['Antebrazo apoyado, palma arriba.', 'Deja rodar el peso a los dedos.', 'Cierra la mano y dobla la muñeca.'], 'Levantar el antebrazo.'],
  ['muneca_ext', 'Extensión de muñeca', 'M', {a_ext: 1}, ['Antebrazo apoyado, palma abajo.', 'Sube el dorso de la mano.', 'Baja lento.'], 'Usar demasiado peso.'],
  ['pinza', 'Agarre en pinza', 'C', {mano: 1, a_flex: .6}, ['Toma un disco con la punta de los dedos.', 'Mantén los hombros abajo.', 'Aguanta de 20 a 40 segundos.'], 'Aguantar la respiración.'],
  ['sentadilla', 'Sentadilla con barra', 'B', {vl: 1, vm: 1, vi: 1, rf: .6, glu_may: .8, aduct: .7, erect: .5, bf: .3, sm: .3, st: .3, sol: .3, glu_med: .3}, ['Pies al ancho de los hombros.', 'Baja con el pecho arriba y las rodillas hacia las puntas.', 'Llega al menos a muslos paralelos y sube.'], 'Meter las rodillas hacia adentro.'],
  ['prensa', 'Prensa de piernas', 'Q', {vl: 1, vm: 1, vi: 1, rf: .5, glu_may: .6, aduct: .5}, ['Espalda baja pegada al respaldo.', 'Baja hasta unos 90°.', 'Empuja sin bloquear las rodillas.'], 'Despegar la cadera del asiento.'],
  ['ext_cuad', 'Extensión de cuádriceps', 'Q', {rf: 1, vl: .9, vm: .9, vi: .9}, ['Rodilla alineada con el eje de la máquina.', 'Estira y aguanta 1 segundo.', 'Baja lento.'], 'Lanzar el peso.'],
  ['zancadas', 'Zancadas', 'M', {glu_may: .9, vl: .9, vm: .9, vi: .8, rf: .5, aduct: .5, glu_med: .6, bf: .4, sm: .4, st: .4, sart: .4}, ['Da un paso largo.', 'Baja la rodilla de atrás casi al suelo.', 'Empuja con el talón de adelante.'], 'Dar un paso muy corto.'],
  ['bulgara', 'Sentadilla búlgara', 'M', {glu_may: 1, vl: .9, vm: .9, vi: .8, rf: .5, glu_med: .7, aduct: .6, bf: .4}, ['Pie de atrás sobre un banco.', 'Baja recto con el tronco algo inclinado.', 'Sube con la pierna de adelante.'], 'Apoyarte en la pierna de atrás.'],
  ['curl_fem', 'Curl femoral', 'Q', {bf: 1, st: 1, sm: 1, gas: .3, grac: .4, sart: .3}, ['Cadera pegada al banco.', 'Lleva los talones a los glúteos.', 'Baja en 3 segundos.'], 'Levantar la cadera.'],
  ['hip', 'Hip thrust', 'B', {glu_may: 1, bf: .4, sm: .4, st: .4, aduct: .4, glu_med: .4}, ['Escápulas apoyadas en el banco.', 'Sube la cadera hasta alinear el tronco.', 'Aprieta el glúteo 1 segundo.'], 'Arquear la espalda en vez de subir la cadera.'],
  ['abduccion', 'Abducción de cadera', 'Q', {glu_med: 1, glu_min: 1, tfl: .7, glu_may: .3, rot: .4}, ['Espalda apoyada.', 'Abre las piernas sin impulso.', 'Cierra lento.'], 'Dejar caer el peso.'],
  ['almeja', 'Almeja con banda', 'C', {rot: 1, glu_med: .8, glu_min: .6}, ['De lado, con las rodillas dobladas.', 'Abre la rodilla con los pies juntos.', 'Mantén la cadera quieta.'], 'Rodar la cadera hacia atrás.'],
  ['aduccion', 'Aducción de cadera', 'Q', {aduct: 1, grac: .9}, ['Espalda apoyada.', 'Cierra las piernas y aguanta.', 'Abre lento hasta donde sea cómodo.'], 'Abrir de golpe.'],
  ['rodillas', 'Elevación de rodillas colgado', 'C', {recto: .9, psoas: 1, obl_e: .4, obl_i: .4, rf: .4, tfl: .4, sart: .5}, ['Cuélgate sin balancearte.', 'Sube las rodillas y enrolla la pelvis.', 'Baja lento.'], 'Usar impulso.'],
  ['talones', 'Elevación de talones de pie', 'Q', {gas: 1, sol: .9, tib_p: .4, per: .3}, ['Rodillas rectas.', 'Sube al máximo y aguanta 1 segundo.', 'Baja el talón por debajo del escalón.'], 'Rebotar.'],
  ['talones_sent', 'Elevación de talones sentado', 'Q', {sol: 1, gas: .3, tib_p: .5, per: .4}, ['Rodillas a 90°.', 'Sube los talones al máximo.', 'Baja hasta estirar.'], 'Hacer medio recorrido.'],
  ['tibial', 'Elevación de puntas', 'C', {tib_a: 1}, ['Espalda en la pared, pies un paso adelante.', 'Sube la punta de los pies.', 'Baja lento.'], 'Doblar las rodillas.'],
  ['equilibrio', 'Equilibrio en un pie', 'C', {per: 1, tib_p: .8, pie: 1, glu_med: .4}, ['Descalzo, en un solo pie.', 'Haz fuerza para levantar el arco.', 'Aguanta de 30 a 60 segundos.'], 'Dejar caer el tobillo hacia adentro.'],
  ['crunch', 'Crunch en polea', 'P', {recto: 1, obl_e: .4, obl_i: .3}, ['De rodillas, con la cuerda junto a la cabeza.', 'Enrolla la columna hacia abajo.', 'Sube sin perder la tensión.'], 'Bajar con la cadera.'],
  ['plancha', 'Plancha', 'C', {transv: 1, recto: .7, obl_i: .5, obl_e: .4, serr: .3}, ['Codos debajo de los hombros.', 'Aprieta abdomen y glúteos.', 'Cuenta los segundos como repeticiones.'], 'Dejar caer la cadera.'],
  ['plancha_lat', 'Plancha lateral', 'C', {obl_e: .9, obl_i: 1, ql: 1, glu_med: .5, transv: .5}, ['Codo debajo del hombro.', 'Cadera arriba y cuerpo recto.', 'Haz los dos lados.'], 'Girar el tronco.'],
  ['lenador', 'Leñador en polea', 'P', {obl_e: 1, obl_i: .9, transv: .4, serr: .3}, ['Polea alta, de lado.', 'Gira el tronco llevando las manos a la cadera contraria.', 'Vuelve controlado.'], 'Tirar solo con los brazos.'],
  ['cuello_flex', 'Flexión de cuello acostado', 'C', {ecm: 1, cuello: .7}, ['Boca arriba, mete la barbilla.', 'Levanta la cabeza unos centímetros.', 'Baja lento, sin peso al principio.'], 'Hacerlo rápido o con dolor.'],
];
export const EJERCICIOS = Object.fromEntries(E.map(([id, n, eq, m, pasos, error]) => [id, {id, n, eq, m, pasos, error}]));
export const mejores = g => Object.values(EJERCICIOS).filter(e => e.m[g] >= .4).sort((a, b) => b.m[g] - a.m[g]).slice(0, 5);
export const NIVEL = {nuevo: ['Empiezo', 1.2], medio: ['Llevo meses', 1], avanzado: ['Llevo años', .85]};
/* Recuperación estimada. Cada serie suma según cuánto trabaja el ejercicio a ese músculo.
   Horas = base del músculo × (0,55 + series/9, máximo 1,45) × nivel. Es una guía, no una medición. */
export function estado(sesiones, nivel, ahora = Date.now()) {
  const out = {};
  for (const s of sesiones) {
    const c = {};
    for (const e of s.ej) { const x = EJERCICIOS[e.id]; if (!x) continue; const n = e.series.length; for (const g in x.m) c[g] = (c[g] || 0) + n * x.m[g]; }
    for (const g in c) {
      const h = MUSCULOS[g][3] * Math.min(1.45, .55 + c[g] / 9) * NIVEL[nivel][1] * Math.min(1, .35 + c[g] / 3) + (s.fallo && c[g] >= 1 ? 24 : 0), t = (ahora - s.t) / 36e5; if (t < 0) continue;
      const queda = Math.max(0, h - t), k = queda / h, f = Math.min(1, .45 + c[g] / 6) * (k > 0 ? .22 + .78 * k : 0), o = out[g] || (out[g] = {f: 0, queda: 0, h: 0, ult: 0, series: 0});
      if (queda > o.queda) { o.queda = queda; o.h = h; } o.f = Math.max(o.f, f); if (s.t > o.ult) { o.ult = s.t; o.series = c[g]; }
    }
  }
  return out;
}

/* Cuántas veces por semana y cuántas series. Guía basada en ESTUDIOS y en cuánto tarda cada músculo. */
export function frecuencia(g) { const m = MUSCULOS[g]; if (g === 'erect') return {v: [1, 2], s: [4, 10], por: 'erect'}; if (m[2] === 'Pantorrillas') return {v: [3, 4], s: [9, 16], por: 'pant'}; if (m[2] === 'Antebrazos' || m[2] === 'Abdomen') return {v: [2, 4], s: [6, 16], por: 'corto'}; if (m[2] === 'Brazos') return {v: [2, 2], s: [10, 20], por: 'brazo'}; if (m[2] === 'Cuello') return {v: [2, 3], s: [4, 10], por: 'suave'}; if (m[3] >= 60) return {v: [2, 2], s: [10, 20], por: 'grande'}; return {v: [2, 3], s: [8, 20], por: 'medio'}; }
export const POR = {
  pant: ['Aguantan más frecuencia. El sóleo tiene cerca de 80 % de fibras lentas, hechas para resistir. En un estudio de 6 semanas las entrenaron 3 días por semana, y 12 series semanales dieron más tamaño que 6.', 'They handle more frequency. The soleus is about 80% slow-twitch fibers, built to resist fatigue. In a 6-week study people trained calves 3 days a week, and 12 weekly sets built more size than 6.', [5, 6]],
  brazo: ['Ojo: al bajar peso, los brazos se dañan más y se recuperan más lento que las piernas. Además ya trabajan cuando haces pecho o espalda.', 'Note: when lowering weight, arms get more muscle damage and recover slower than legs. They also work on chest and back days.', [3]],
  grande: ['Es un músculo grande y sus ejercicios cansan todo el cuerpo. Dos días por semana permiten repartir bien las series.', 'It is a large muscle and its exercises tire the whole body. Two days a week lets you spread the sets well.', [1, 2]],
  medio: ['Con el mismo total de series, da igual repartirlas en 2 o 3 días. Elige lo que te quede cómodo.', 'With the same total sets, splitting them over 2 or 3 days works equally well. Pick what suits you.', [1]],
  corto: ['Es un músculo de uso diario y se trabaja con cargas moderadas, así que suele tolerar más días. Esto viene de la práctica más que de estudios directos.', 'It is used every day and trained with moderate loads, so it usually tolerates more days. This comes from practice more than from direct studies.', [1]],
  erect: ['Ya trabaja mucho en sentadilla, remo y peso muerto. Necesita poco trabajo extra. Es criterio práctico, no un dato exacto.', 'It already works hard in squats, rows and deadlifts, so it needs little extra. This is practical judgment, not an exact figure.', [2]],
  suave: ['Empieza sin peso y con pocas series. Es criterio de prudencia: hay menos estudios sobre estos músculos.', 'Start with no weight and few sets. This is a cautious choice: there are fewer studies on these muscles.', []],
};
export const ESTUDIOS = [null,
  ['Repartir las mismas series en más o menos días da resultados parecidos (25 estudios).', 'Spreading the same sets over more or fewer days gives similar results (25 studies).', '2019', 'https://pubmed.ncbi.nlm.nih.gov/30558493/'],
  ['Se recomiendan al menos 10 series por músculo a la semana para crecer al máximo.', 'At least 10 weekly sets per muscle are recommended to maximize growth.', '2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6724585/'],
  ['Los brazos sufren más daño que las piernas al bajar peso. La segunda vez, el daño es mucho menor.', 'Arms get more damage than legs when lowering weight. The second time, damage is much smaller.', '2019', 'https://pubmed.ncbi.nlm.nih.gov/30663816/'],
  ['Llegar al fallo hace más lenta la recuperación, hasta 24–48 horas después.', 'Training to failure slows recovery for up to 24–48 hours afterwards.', '2017', 'https://pubmed.ncbi.nlm.nih.gov/28965198/'],
  ['El sóleo es cerca de 80 % fibras lentas, y crece igual con poco o mucho peso.', 'The soleus is about 80% slow-twitch, and grows equally with light or heavy loads.', '2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7186566/'],
  ['Pantorrillas 3 días por semana: 12 series semanales superaron a 6 (61 mujeres).', 'Calves 3 days a week: 12 weekly sets beat 6 (61 women).', '2024', 'https://pubmed.ncbi.nlm.nih.gov/38684187/'],
  ['Elevar talones de pie hizo crecer mucho más los gemelos que hacerlo sentado.', 'Standing calf raises grew the gastrocnemius far more than seated ones.', '2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835/'],
];
export const semana = (ses, g, ahora = Date.now()) => ses.filter(s => ahora - s.t < 7 * 864e5 && ahora >= s.t).reduce((a, s) => a + s.ej.reduce((b, e) => b + (EJERCICIOS[e.id]?.m[g] >= .5 ? e.series.length * EJERCICIOS[e.id].m[g] : 0), 0), 0);
