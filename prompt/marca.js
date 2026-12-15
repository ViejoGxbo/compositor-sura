/* brand-core: reglas fijas de la marca (trazo, referencias de estilo, cómo colocar).
   Cargado antes de app.js: todo lo de aquí es global. Usa M, S y F de prompt/base.js. */
const TRAZO = 'LO MÁS IMPORTANTE · TRAZO: SIN CONTORNO EXTERIOR. Personas, animales, vehículos y objetos se separan del fondo solo por el color, nunca con una línea alrededor de la silueta. La línea fina azul marino #031163, dibujada a mano, va SOLO por dentro: rasgos de la cara, pliegues y costuras de la ropa, puertas, ventanas y rines del vehículo, rizos de las copas. Sin esas líneas interiores la imagen no sirve.';
const REFS = 'REFERENCIA DE ESTILO: si adjunto ilustraciones del banco SURA, son la referencia principal. La imagen debe parecer hecha por el mismo ilustrador (mismo trazo, proporciones, paleta y nivel de detalle), sin copiar sus personajes ni su escena. Nunca un vector genérico de stock.';
const COLOCAR = `CÓMO COLOCAR LOS ELEMENTOS:
- Todo sobre el mismo piso y en la misma perspectiva: pies y llantas tocan el suelo, nada flota; el vehículo sigue las líneas de fuga y va en su carril.
- Escala real: un adulto mide un poco menos que una puerta y la llanta llega a la rodilla. La cámara está a la altura de los ojos: las cabezas de quienes están de pie quedan cerca del horizonte.
- Las personas se miran entre ellas o miran lo que hacen. Si van en el carro, el conductor al volante a la izquierda y todos visibles con el cinturón.
- Lo cercano tapa lo lejano y nada tapa una cara. Sombras planas hacia el mismo lado. Nada pegado al borde.`;
const COLOCAR_SPOT = 'CÓMO COLOCAR LOS ELEMENTOS: escala real entre personas, animales y vehículo; las personas se miran entre ellas o miran lo que hacen; solo una sombra plana de color bajo pies y llantas; mucho aire alrededor y nada cortado.';
const COLOCAR_CERCA = 'CÓMO COLOCAR LOS ELEMENTOS: las caras de los ocupantes son lo principal y nada las tapa; el cinturón cruzado en diagonal en cada uno. Aquí SÍ se permite cortar el carro y a las personas por los bordes.';
