/* Guía de diagnóstico, errores frecuentes, plan de 90 días y referencias. Consulta la normativa local y las instrucciones del fabricante. */
window.SQC = {
  protokoll: [
    { t: 'Registra la falla', d: 'Antes de abrir el gabinete, pregunta qué ocurrió. Una descripción precisa de los síntomas acorta el diagnóstico.', pts: ['¿Qué dejó de funcionar: un equipo, un circuito o toda la instalación? ¿Desde cuándo? ¿Ocurrió de golpe o de forma gradual?', '¿Hubo trabajos recientes, una tormenta, presencia de agua o algún equipo nuevo?', '¿Se disparó el interruptor automático o el interruptor diferencial? ¿Llega tensión al circuito?', 'Compara el diagrama, la lista de materiales y el último registro de mediciones con la instalación.'] },
    { t: 'Prepara la instalación para trabajar sin tensión', d: 'Solo un electricista calificado debe intervenir en la instalación. Antes de trabajar sin tensión, aplica las cinco reglas de oro de seguridad.', pts: ['Desconecta todas las fuentes de alimentación en todos los polos.', 'Bloquea los dispositivos de corte y señalízalos para evitar la reconexión.', 'Verifica la ausencia de tensión en todos los polos con un comprobador bipolar. Comprueba el instrumento antes y después en una fuente conocida.', 'Realiza la puesta a tierra y en cortocircuito donde la instalación lo requiera.', 'Protege frente a las partes cercanas que sigan bajo tensión y delimita la zona de trabajo.'] },
    { t: 'Haz una inspección visual', d: 'Muchas fallas dejan señales visibles antes de la primera medición.', pts: ['Busca cambios de color, quemaduras, olor a recalentamiento y bornes fundidos.', 'Revisa la posición de las protecciones. ¿Se disparó algún interruptor automático o diferencial?', 'Busca bornes flojos, conductores sueltos, cables aplastados o daños por roedores.', 'Revisa si hay humedad, polvo o insectos en el gabinete.', 'Comprueba si las etiquetas coinciden con la instalación.'] },
    { t: 'Localiza la falla', d: 'Divide el recorrido por la mitad y comprueba en qué tramo se encuentra la falla.', pts: ['Sigue el circuito desde la alimentación hasta la carga. Revisa la protección, el cable, el dispositivo de mando y el receptor.', 'Con el circuito sin tensión, sepáralo en un punto intermedio, como una caja de derivación o un borne, y comprueba ambos tramos.', 'Si se dispara el diferencial, aísla los circuitos y comprueba uno por uno para localizar la falla.', 'En el circuito de mando, revisa por separado las entradas, la bobina, los contactos auxiliares y la salida.'] },
    { t: 'Mide', d: 'Confirma la causa con mediciones. Usa instrumentos adecuados según IEC 61557 y compruébalos antes de cada medición.', pts: ['Tensión: mide entre L y N, L y PE, N y PE y, en sistemas trifásicos, también entre fases.', 'Mide la continuidad y la resistencia solo con el circuito sin tensión.', 'Para medir la resistencia de aislamiento, desconecta antes los receptores y los equipos electrónicos. Selecciona la tensión de ensayo y el criterio de aceptación según el circuito, IEC 60364 y la normativa local.', 'Si el recorrido del cable es largo, comprueba la impedancia del lazo de falla y la condición de desconexión.', 'En el interruptor diferencial, mide la corriente y el tiempo de disparo, además de accionar el botón de prueba.'] },
    { t: 'Repara', d: 'Corrige la causa de la falla para evitar que se repita.', pts: ['Reemplaza el componente defectuoso por otro compatible con las características requeridas.', 'Nunca aumentes la corriente nominal de un interruptor automático para evitar un disparo.', 'Aprieta los bornes al par indicado por el fabricante.', 'Identifica el origen de la falla, como sobrecarga, humedad, calor o vibración.'] },
    { t: 'Prueba y documenta', d: 'Verifica la reparación antes de dar por terminado el trabajo.', pts: ['Haz una prueba de funcionamiento y repite las mediciones de los circuitos afectados.', 'Prueba el diferencial con el botón y con el instrumento. Registra las nuevas mediciones de aislamiento y continuidad del conductor de protección.', 'Actualiza el diagrama y las etiquetas. Guarda fotos de antes y después.', 'Completa el registro de mediciones y explica a la persona responsable qué encontraste y qué cambiaste.'] }
  ],
  fehler: [
    ['Empezar sin verificar la ausencia de tensión', 'El circuito puede seguir bajo tensión y causar una descarga eléctrica.', 'Aplica las cinco reglas de oro de seguridad. Usa un comprobador bipolar y compruébalo antes y después de la medición en una fuente conocida.'],
    ['Omitir la comparación del diagrama con la instalación', 'Un diagrama desactualizado puede llevarte al circuito equivocado.', 'Verifica los puntos de conexión en la instalación, anota las diferencias y actualiza el diagrama.'],
    ['Corregir solo el síntoma', 'Cambiar un interruptor automático que se dispara por otro de mayor corriente nominal deja sin resolver la sobrecarga.', 'Antes de modificar la protección, comprueba la sección del conductor y el método de instalación. Busca la causa de la sobrecarga.'],
    ['Reconectar el diferencial repetidamente', 'Las reconexiones pueden ocultar una falla de aislamiento.', 'Aísla los circuitos por separado, desconecta las cargas una por una y mide la resistencia de aislamiento.'],
    ['Intercambiar neutros entre grupos diferenciales', 'Compartir el neutro aguas abajo de dos diferenciales puede disparar ambos.', 'Comprueba que cada grupo tenga su propio neutro. Busca puentes o conexiones cruzadas en la barra de neutro.'],
    ['Medir la continuidad con tensión', 'La lectura puede ser incorrecta y el instrumento puede dañarse o provocar un accidente.', 'Desconecta la alimentación y verifica la ausencia de tensión antes de medir continuidad o resistencia.'],
    ['Medir el aislamiento con los equipos electrónicos conectados', 'Los protectores contra sobretensiones, las fuentes y los variadores pueden alterar la medición o sufrir daños.', 'Antes del ensayo, desconecta las cargas, el protector contra sobretensiones y los equipos electrónicos.'],
    ['Pasar por alto los bornes flojos', 'Un contacto deficiente puede calentarse solo cuando circula corriente.', 'Busca cambios de color. Comprueba el par de apriete sin tensión y usa una cámara térmica para evaluar el calentamiento bajo carga.'],
    ['Confiar en el instrumento sin comprobarlo', 'Una batería agotada, una punta dañada o un rango incorrecto alteran la lectura.', 'Revisa las puntas de prueba y comprueba el instrumento en una fuente conocida antes de medir.'],
    ['Hacer varios cambios a la vez', 'Después resulta difícil identificar qué cambio resolvió la falla.', 'Haz un solo cambio, prueba el circuito y registra el resultado antes de continuar.'],
    ['Omitir las preguntas a la persona responsable', 'Puedes perder datos sobre cuándo empezó la falla y qué ocurrió antes.', 'Haz las preguntas del paso 1 de la guía de diagnóstico y anota las respuestas.'],
    ['Elegir una curva de disparo inadecuada', 'En un circuito largo, la corriente de falla puede ser insuficiente para que un interruptor de curva C actúe a tiempo.', 'Mide la impedancia del lazo de falla, verifica la condición de desconexión y elige la curva según la carga.'],
    ['Omitir la comprobación de la secuencia de fases', 'Un motor puede girar al revés, una bomba puede dejar de impulsar agua y un ventilador puede enfriar mal.', 'Comprueba la secuencia de fases con un indicador de rotación antes del primer arranque.'],
    ['Aplicar una tensión incorrecta a la bobina del contactor', 'Una bobina de 24 V puede quemarse a 230 V. Una de 230 V puede no activarse a 24 V.', 'Compara la tensión indicada en la bobina con la tensión del circuito de mando.'],
    ['Confundir contactos NC y NA', 'La parada de emergencia o el enclavamiento pueden dejar de funcionar.', 'Comprueba el diagrama y el marcado del equipo: 13/14 indica un contacto normalmente abierto y 21/22, uno normalmente cerrado.'],
    ['Ajustar la protección del motor al máximo', 'El motor puede quedar sin protección contra sobrecargas.', 'Ajusta la protección según la corriente nominal de la placa del motor.'],
    ['Omitir la prueba del conductor de protección', 'Una interrupción del PE puede pasar inadvertida durante el funcionamiento normal.', 'Comprueba la continuidad del conductor de protección entre el gabinete, las partes metálicas accesibles y los receptores según IEC 60364 y la normativa local.'],
    ['Dejar el circuito de mando sin protección propia', 'Una falla en el mando puede afectar todo el circuito de salida.', 'Protege los circuitos de mando por separado con una protección adecuada para el transformador o la fuente de alimentación.'],
    ['Omitir las pruebas de los pulsadores y la parada de emergencia', 'La suciedad en los bloques de contactos puede causar fallas intermitentes.', 'Acciona los bloques de contactos y comprueba su respuesta. Reemplaza los defectuosos.'],
    ['Ignorar la caída de tensión', 'Un cable largo con sección insuficiente puede provocar fallas o detener los equipos.', 'Mide o calcula la caída de tensión desde el medidor y comprueba el límite aplicable según el proyecto y la normativa local.'],
    ['Mezclar los conductores de distintos circuitos', 'Un neutro compartido entre circuitos protegidos por distintos diferenciales puede causar disparos inesperados.', 'Identifica los conductores de cada circuito y comprueba sus conexiones en las barras de neutro y de tierra.'],
    ['Dejar la intervención sin documentar', 'La próxima búsqueda de fallas tendrá que empezar desde cero.', 'Guarda las fotos, registra las mediciones y actualiza las etiquetas en cuanto termines la intervención.'],
    ['Reconectar sin hacer una prueba de funcionamiento', 'Una reparación incompleta puede fallar después de entregar la instalación.', 'Antes de la entrega, comprueba el funcionamiento, prueba el diferencial y revisa el resultado con la persona responsable.']
  ],
  plan: [
    ['Revisa tu punto de partida', ['Fotografía tres trabajos recientes. ¿Qué vería el cliente al revisarlos?', 'Abre el proyecto de ejemplo en la aplicación y crea uno propio.', 'Completa los datos del proyecto con tu nombre, empresa y dirección.']],
    ['Diseña un tablero de vivienda', ['Reproduce en un proyecto el tablero eléctrico de una vivienda unifamiliar.', 'Elige la cantidad de filas y su ancho para dejar cerca del 20 % de espacio de reserva.', 'Duplica el proyecto para usarlo como plantilla.']],
    ['Envía tu primer PDF', ['Exporta el PDF y comprueba si se leen todas las etiquetas y tablas.', 'Adjunta el documento en tu próxima entrega al cliente o a la persona a cargo.', 'Anota los comentarios que recibas.']],
    ['Prepara la lista de materiales y la cotización', ['Usa la lista de materiales para pedir precios al distribuidor.', 'Completa el fabricante y la referencia de cada equipo.', 'Prepara una cotización y adjunta la vista del gabinete.']],
    ['Identifica y ordena los circuitos', ['Etiqueta cada circuito con un nombre claro.', 'Compara las etiquetas del gabinete con las del proyecto.', 'Define un criterio de identificación para tus trabajos.']],
    ['Verifica y mide', ['Repite la medición de la resistencia de aislamiento, la prueba de continuidad del PE y el ensayo del diferencial según IEC 60364 y la normativa local.', 'Anota los valores en el registro de mediciones.', 'Solicita la calibración del instrumento cuando corresponda.']],
    ['Practica con circuitos de mando', ['Prueba la autorretención en el simulador de contactores, primero sin falla y después con una falla.', 'Simula la inversión del sentido de giro con enclavamiento y sin él.', 'Dibuja el diagrama de un circuito de mando de tu empresa.']],
    ['Usa la guía de diagnóstico', ['Aplica los siete pasos en tus tres próximas intervenciones.', 'Describe en dos frases qué te permitió localizar cada falla.', 'Agrega a la lista los errores que encuentres en tu trabajo.']],
    ['Revisa los 23 errores frecuentes', ['Revisa uno de tus tableros con la lista de 23 errores.', 'Documenta cada hallazgo con una foto y su solución.', 'Prepara tu propia lista de verificación.']],
    ['Comunícate con el cliente', ['Entrega el PDF y las fotos de antes y después en cada obra.', 'Explica al cliente el trabajo realizado con palabras sencillas.', 'Pide un comentario breve o una recomendación.']],
    ['Elige una especialidad', ['Elige un área de trabajo, como cargadores de vehículos eléctricos, energía fotovoltaica, domótica o tableros de mando.', 'Crea dos proyectos de ejemplo de esa especialidad en la aplicación.', 'Elige un curso de actualización o una capacitación con un fabricante.']],
    ['Presenta tus cotizaciones', ['Prepara cotizaciones modelo para tres trabajos habituales.', 'Detalla por separado la mano de obra, los materiales y la documentación.', 'Incluye el PDF en cada cotización.']],
    ['Evalúa tus avances y planifica los próximos 90 días', ['Revisa los proyectos de las últimas semanas. ¿Qué te ahorró tiempo? ¿Qué valoraron los clientes?', 'Fija tres objetivos para los próximos 90 días.', 'Repite el plan con esos objetivos.']]
  ],
  farben: [
    ['L1', 'marrón', '#7A4A21', 'Conductor de fase 1'], ['L2', 'negro', '#1A1A1A', 'Conductor de fase 2'], ['L3', 'gris', '#8E939B', 'Conductor de fase 3'], ['N', 'azul', '#2A6FDB', 'Conductor neutro'], ['PE', 'verde-amarillo', 'url(#sqpe)', 'Conductor de protección']
  ],
  serien: [
    ['ABB S200 / S200M', 'Interruptores automáticos modulares con capacidad de corte nominal de 6 o 10 kA.'],
    ['Hager HTN', 'Interruptores automáticos selectivos de línea principal para riel DIN.'],
    ['Siemens SENTRON 5SV1', 'Interruptor automático con protección diferencial (RCBO) 1P+N de un módulo.'],
    ['Doepke DFS', 'Interruptores diferenciales. Elige el tipo A, F o B según los equipos conectados.'],
    ['Eaton xPole / FAZ', 'Interruptores automáticos modulares. La serie FAZ incluye equipos para aplicaciones que requieren mayor capacidad de corte.'],
    ['Schneider Electric Acti9 iC60', 'Interruptores automáticos modulares.'],
    ['Legrand DX³', 'Interruptores automáticos, incluidas versiones de 10 kA.']
  ],
  normen: [
    ['IEC 60364', 'Protección contra descargas eléctricas, protección diferencial y condiciones de desconexión.'],
    ['IEC 60364', 'Protección de cables y conductores contra sobrecorrientes.'],
    ['IEC 60364', 'Protección contra sobretensiones transitorias y selección del SPD.'],
    ['IEC 60364', 'Canalizaciones, métodos de instalación y corriente admisible.'],
    ['IEC 60364', 'Dispositivos de seccionamiento y mando.'],
    ['IEC 60364', 'Verificación inicial de la instalación eléctrica: inspección visual, mediciones y ensayos.'],
    ['IEC 61557', 'Instrumentos de medida y ensayo para verificar las medidas de protección eléctrica.'],
    ['Seguridad en el trabajo', 'Aplica las cinco reglas de oro de seguridad. Para intervenir, necesitas la habilitación o autorización profesional vigente en tu país.'],
    ['Conexión a la red', 'Coordina la conexión y la ubicación del medidor con la distribuidora eléctrica.'],
    ['Tableros de baja tensión', 'Consulta la serie IEC 61439 y la documentación del fabricante.'],
    ['Normativa local por región', 'Pide a un electricista calificado o a un instalador habilitado que revise tu proyecto y determine la normativa vigente en el lugar de instalación.'],
    ['España', 'REBT e ITC-BT aplicables.'],
    ['México', 'NOM-001-SEDE aplicable.'],
    ['EE. UU.', 'NEC/NFPA 70 según la jurisdicción. Si la red es de 120/240 V, identifica el sistema monofásico de fase dividida.'],
    ['Colombia', 'RETIE aplicable.'],
    ['Chile', 'Pliegos técnicos RIC. Consulta la NCh Elec 4/2003 como referencia histórica según la fecha de la instalación.'],
    ['Constancia de finalización', 'La constancia de finalización no es un certificado oficial.']
  ],
  quer: [
    ['2–16 A', '1,5 mm²'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (16 mm² según el método de instalación y el dimensionamiento)']
  ]
};
