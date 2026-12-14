/* Guía de diagnóstico, errores frecuentes, plan de 90 días y referencias. Consulta el REBT y las instrucciones del fabricante. */
window.SQC = {
  protokoll: [
    { t: 'Registra la avería', d: 'Antes de abrir el cuadro, pregunta qué ocurrió. Una descripción precisa de los síntomas acorta el diagnóstico.', pts: ['¿Qué ha dejado de funcionar: un equipo, un circuito o toda la instalación? ¿Desde cuándo? ¿Ha ocurrido de golpe o de forma gradual?', '¿Ha habido trabajos recientes, una tormenta, presencia de agua o algún equipo nuevo?', '¿Ha saltado el magnetotérmico o el diferencial? ¿Llega tensión al circuito?', 'Compara el esquema, la lista de materiales y el último registro de mediciones con la instalación.'] },
    { t: 'Prepara la instalación para trabajar sin tensión', d: 'Solo un instalador autorizado o personal cualificado debe intervenir en la instalación. Antes de trabajar sin tensión, aplica las cinco reglas de oro de seguridad.', pts: ['Desconecta todas las fuentes de alimentación en todos los polos.', 'Bloquea los dispositivos de corte y señalízalos para evitar la reconexión.', 'Verifica la ausencia de tensión en todos los polos con un comprobador bipolar. Comprueba el instrumento antes y después en una fuente conocida.', 'Realiza la puesta a tierra y en cortocircuito donde la instalación lo requiera.', 'Protege frente a las partes cercanas que sigan bajo tensión y delimita la zona de trabajo.'] },
    { t: 'Haz una inspección visual', d: 'Muchas averías dejan señales visibles antes de la primera medición.', pts: ['Busca cambios de color, quemaduras, olor a recalentamiento y bornes fundidos.', 'Revisa la posición de las protecciones. ¿Ha saltado algún magnetotérmico o diferencial?', 'Busca bornes flojos, conductores sueltos, cables aplastados o daños por roedores.', 'Revisa si hay humedad, polvo o insectos en el cuadro.', 'Comprueba si las etiquetas coinciden con la instalación.'] },
    { t: 'Localiza la avería', d: 'Divide el recorrido por la mitad y comprueba en qué tramo se encuentra la avería.', pts: ['Sigue el circuito desde la alimentación hasta la carga. Revisa la protección, el cable, el dispositivo de mando y el receptor.', 'Con el circuito sin tensión, sepáralo en un punto intermedio, como una caja de derivación o un borne, y comprueba ambos tramos.', 'Si salta el diferencial, aísla los circuitos y comprueba uno por uno para localizar la avería.', 'En el circuito de mando, revisa por separado las entradas, la bobina, los contactos auxiliares y la salida.'] },
    { t: 'Mide', d: 'Confirma la causa con mediciones. Usa instrumentos adecuados según IEC 61557 y compruébalos antes de cada medición.', pts: ['Tensión: mide entre L y N, L y PE, N y PE y, en sistemas trifásicos, también entre fases.', 'Mide la continuidad y la resistencia solo con el circuito sin tensión.', 'Para medir la resistencia de aislamiento, desconecta antes los receptores y los equipos electrónicos. Selecciona la tensión de ensayo y el criterio de aceptación según el circuito y el REBT.', 'Si el recorrido del cable es largo, comprueba la impedancia del bucle de defecto y la condición de desconexión.', 'En el interruptor diferencial, mide la corriente y el tiempo de disparo, además de accionar el botón de prueba.'] },
    { t: 'Repara', d: 'Corrige la causa de la avería para evitar que se repita.', pts: ['Sustituye el componente defectuoso por otro compatible con las características requeridas.', 'Nunca aumentes la corriente nominal de un interruptor automático para evitar un disparo.', 'Aprieta los bornes al par indicado por el fabricante.', 'Identifica el origen de la avería, como sobrecarga, humedad, calor o vibración.'] },
    { t: 'Prueba y documenta', d: 'Verifica la reparación antes de dar por terminado el trabajo.', pts: ['Haz una prueba de funcionamiento y repite las mediciones de los circuitos afectados.', 'Prueba el diferencial con el botón y con el instrumento. Registra las nuevas mediciones de aislamiento y continuidad del conductor de protección.', 'Actualiza el esquema y las etiquetas. Guarda fotos de antes y después.', 'Completa el registro de mediciones y explica a la persona responsable qué encontraste y qué cambiaste.'] }
  ],
  fehler: [
    ['Empezar sin verificar la ausencia de tensión', 'El circuito puede seguir bajo tensión y causar una descarga eléctrica.', 'Aplica las cinco reglas de oro de seguridad. Usa un comprobador bipolar y compruébalo antes y después de la medición en una fuente conocida.'],
    ['Omitir la comparación del esquema con la instalación', 'Un esquema desactualizado puede llevarte al circuito equivocado.', 'Verifica los puntos de conexión en la instalación, anota las diferencias y actualiza el esquema.'],
    ['Corregir solo el síntoma', 'Cambiar un interruptor automático que se dispara por otro de mayor corriente nominal deja sin resolver la sobrecarga.', 'Antes de modificar la protección, comprueba la sección del conductor y el método de instalación. Busca la causa de la sobrecarga.'],
    ['Reconectar el diferencial repetidamente', 'Las reconexiones pueden ocultar un defecto de aislamiento.', 'Aísla los circuitos por separado, desconecta las cargas una por una y mide la resistencia de aislamiento.'],
    ['Intercambiar neutros entre grupos diferenciales', 'Compartir el neutro aguas abajo de dos diferenciales puede disparar ambos.', 'Comprueba que cada grupo tenga su propio neutro. Busca puentes o conexiones cruzadas en la regleta de neutro.'],
    ['Medir la continuidad con tensión', 'La lectura puede ser incorrecta y el instrumento puede dañarse o provocar un accidente.', 'Desconecta la alimentación y verifica la ausencia de tensión antes de medir continuidad o resistencia.'],
    ['Medir el aislamiento con los equipos electrónicos conectados', 'Los protectores contra sobretensiones, las fuentes y los variadores pueden alterar la medición o sufrir daños.', 'Antes del ensayo, desconecta las cargas, el protector contra sobretensiones y los equipos electrónicos.'],
    ['Pasar por alto los bornes flojos', 'Un contacto deficiente puede calentarse solo cuando circula corriente.', 'Busca cambios de color. Comprueba el par de apriete sin tensión y usa una cámara térmica para evaluar el calentamiento bajo carga.'],
    ['Confiar en el instrumento sin comprobarlo', 'Una batería agotada, una punta dañada o un rango incorrecto alteran la lectura.', 'Revisa las puntas de prueba y comprueba el instrumento en una fuente conocida antes de medir.'],
    ['Hacer varios cambios a la vez', 'Después resulta difícil identificar qué cambio resolvió la avería.', 'Haz un solo cambio, prueba el circuito y registra el resultado antes de continuar.'],
    ['Omitir las preguntas a la persona responsable', 'Puedes perder datos sobre cuándo empezó la avería y qué ocurrió antes.', 'Haz las preguntas del paso 1 de la guía de diagnóstico y anota las respuestas.'],
    ['Elegir una curva de disparo inadecuada', 'En un circuito largo, la corriente de defecto puede ser insuficiente para que un interruptor de curva C actúe a tiempo.', 'Mide la impedancia del bucle de defecto, verifica la condición de desconexión y elige la curva según la carga.'],
    ['Omitir la comprobación de la secuencia de fases', 'Un motor puede girar al revés, una bomba puede dejar de impulsar agua y un ventilador puede enfriar mal.', 'Comprueba la secuencia de fases con un indicador de rotación antes del primer arranque.'],
    ['Aplicar una tensión incorrecta a la bobina del contactor', 'Una bobina de 24 V puede quemarse a 230 V. Una de 230 V puede no activarse a 24 V.', 'Compara la tensión indicada en la bobina con la tensión del circuito de mando.'],
    ['Confundir contactos NC y NA', 'La parada de emergencia o el enclavamiento pueden dejar de funcionar.', 'Comprueba el esquema y el marcado del equipo: 13/14 indica un contacto normalmente abierto y 21/22, uno normalmente cerrado.'],
    ['Ajustar la protección del motor al máximo', 'El motor puede quedar sin protección contra sobrecargas.', 'Ajusta la protección según la corriente nominal de la placa del motor.'],
    ['Omitir la prueba del conductor de protección', 'Una interrupción del PE puede pasar inadvertida durante el funcionamiento normal.', 'Comprueba la continuidad del conductor de protección entre el cuadro, las partes metálicas accesibles y los receptores según el REBT.'],
    ['Dejar el circuito de mando sin protección propia', 'Una avería en el mando puede afectar todo el circuito de salida.', 'Protege los circuitos de mando por separado con una protección adecuada para el transformador o la fuente de alimentación.'],
    ['Omitir las pruebas de los pulsadores y la parada de emergencia', 'La suciedad en los bloques de contactos puede causar averías intermitentes.', 'Acciona los bloques de contactos y comprueba su respuesta. Sustituye los defectuosos.'],
    ['Ignorar la caída de tensión', 'Un cable largo con sección insuficiente puede provocar averías o detener los equipos.', 'Mide o calcula la caída de tensión desde el contador y comprueba el límite aplicable según el proyecto y el REBT.'],
    ['Mezclar los conductores de distintos circuitos', 'Un neutro compartido entre circuitos protegidos por distintos diferenciales puede causar disparos inesperados.', 'Identifica los conductores de cada circuito y comprueba sus conexiones en las regletas de neutro y de tierra.'],
    ['Dejar la intervención sin documentar', 'La próxima búsqueda de averías tendrá que empezar desde cero.', 'Guarda las fotos, registra las mediciones y actualiza las etiquetas en cuanto termines la intervención.'],
    ['Reconectar sin hacer una prueba de funcionamiento', 'Una reparación incompleta puede fallar después de entregar la instalación.', 'Antes de la entrega, comprueba el funcionamiento, prueba el diferencial y revisa el resultado con la persona responsable.']
  ],
  plan: [
    ['Revisa tu punto de partida', ['Fotografía tres trabajos recientes. ¿Qué vería el cliente al revisarlos?', 'Abre el proyecto de ejemplo en la aplicación y crea uno propio.', 'Completa los datos del proyecto con tu nombre, empresa y dirección.']],
    ['Diseña un cuadro de vivienda', ['Reproduce en un proyecto el cuadro eléctrico de una vivienda unifamiliar.', 'Elige la cantidad de filas y su ancho para dejar cerca del 20 % de espacio de reserva.', 'Duplica el proyecto para usarlo como plantilla.']],
    ['Envía tu primer PDF', ['Exporta el PDF y comprueba si se leen todas las etiquetas y tablas.', 'Adjunta el documento en tu próxima entrega al cliente o a la persona a cargo.', 'Anota los comentarios que recibas.']],
    ['Prepara la lista de materiales y el presupuesto', ['Usa la lista de materiales para pedir precios al distribuidor.', 'Completa el fabricante y la referencia de cada equipo.', 'Prepara un presupuesto y adjunta la vista del cuadro.']],
    ['Identifica y ordena los circuitos', ['Etiqueta cada circuito con un nombre claro.', 'Compara las etiquetas del cuadro con las del proyecto.', 'Define un criterio de identificación para tus trabajos.']],
    ['Verifica y mide', ['Repite la medición de la resistencia de aislamiento, la prueba de continuidad del PE y el ensayo del diferencial según el REBT.', 'Anota los valores en el registro de mediciones.', 'Solicita la calibración del instrumento cuando corresponda.']],
    ['Practica con circuitos de mando', ['Prueba la autoalimentación en el simulador de contactores, primero sin avería y después con una avería.', 'Simula la inversión del sentido de giro con enclavamiento y sin él.', 'Dibuja el esquema de un circuito de mando de tu empresa.']],
    ['Usa la guía de diagnóstico', ['Aplica los siete pasos en tus tres próximas intervenciones.', 'Describe en dos frases qué te permitió localizar cada avería.', 'Añade a la lista los errores que encuentres en tu trabajo.']],
    ['Revisa los 23 errores frecuentes', ['Revisa uno de tus cuadros con la lista de 23 errores.', 'Documenta cada hallazgo con una foto y su solución.', 'Prepara tu propia lista de verificación.']],
    ['Comunícate con el cliente', ['Entrega el PDF y las fotos de antes y después en cada obra.', 'Explica al cliente el trabajo realizado con palabras sencillas.', 'Pide un comentario breve o una recomendación.']],
    ['Elige una especialidad', ['Elige un área de trabajo, como cargadores de vehículos eléctricos, energía fotovoltaica, domótica o cuadros de mando.', 'Crea dos proyectos de ejemplo de esa especialidad en la aplicación.', 'Elige un curso de actualización o una formación con un fabricante.']],
    ['Presenta tus presupuestos', ['Prepara presupuestos modelo para tres trabajos habituales.', 'Detalla por separado la mano de obra, los materiales y la documentación.', 'Incluye el PDF en cada presupuesto.']],
    ['Evalúa tus avances y planifica los próximos 90 días', ['Revisa los proyectos de las últimas semanas. ¿Qué te ahorró tiempo? ¿Qué valoraron los clientes?', 'Fija tres objetivos para los próximos 90 días.', 'Repite el plan con esos objetivos.']]
  ],
  farben: [
    ['L1', 'marrón', '#7A4A21', 'Conductor de fase 1'], ['L2', 'negro', '#1A1A1A', 'Conductor de fase 2'], ['L3', 'gris', '#8E939B', 'Conductor de fase 3'], ['N', 'azul', '#2A6FDB', 'Conductor neutro'], ['PE', 'verde-amarillo', 'url(#sqpe)', 'Conductor de protección']
  ],
  serien: [
    ['ABB S200 / S200M', 'Interruptores automáticos modulares con capacidad de corte nominal de 6 o 10 kA.'],
    ['Hager HTN', 'Interruptores automáticos selectivos de línea principal para carril DIN.'],
    ['Siemens SENTRON 5SV1', 'Interruptor automático con protección diferencial (RCBO) 1P+N de un módulo.'],
    ['Doepke DFS', 'Interruptores diferenciales. Elige el tipo A, F o B según los equipos conectados.'],
    ['Eaton xPole / FAZ', 'Interruptores automáticos modulares. La serie FAZ incluye equipos para aplicaciones que requieren mayor capacidad de corte.'],
    ['Schneider Electric Acti9 iC60', 'Interruptores automáticos modulares.'],
    ['Legrand DX³', 'Interruptores automáticos, incluidas versiones de 10 kA.']
  ],
  normen: [
    ['REBT', 'Reglamento Electrotécnico para Baja Tensión (España). Es la referencia para las instalaciones interiores; consulta siempre el texto vigente.'],
    ['Instalador autorizado', 'El diseño definitivo, la ejecución, las verificaciones y la documentación oficial corresponden a un instalador autorizado.'],
    ['IEC 60364', 'Serie internacional sobre instalaciones eléctricas de baja tensión.'],
    ['IEC 61557', 'Instrumentos de medida y ensayo para verificar las medidas de protección eléctrica.'],
    ['IEC 61439', 'Conjuntos de aparamenta de baja tensión. Consulta también la documentación del fabricante.'],
    ['Seguridad en el trabajo', 'Aplica las cinco reglas de oro antes de intervenir sin tensión.'],
    ['Conexión a la red', 'Coordina la conexión y la ubicación del contador con la distribuidora eléctrica.']
  ],
  quer: [
    ['6–13 A', '1,5 mm²'], ['16 A', '2,5 mm²'], ['20 A', '4 mm²'], ['25–32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (16 mm² según el método de instalación y el dimensionamiento)']
  ]
};
