# Laboratorio M400 + L3 — seguimiento del mouse

Actualizado el 8 de septiembre de 2026 (revisión 5: nitidez al mover lentamente). Preview: http://localhost:3107/lab/m400-l3. Rama: `feature/m400-l3-lab`.

## Resultado

El laboratorio comparte la home mediante propiedades opcionales. Incorpora la fotografía proporcionada, un L3 reconstruido en Blender y seguimiento del mouse exclusivamente en PC. El sensor alcanza pitch de escaneo de 90° hacia abajo. La ruta `/` mantiene sus imágenes, composición y política originales.

El usuario descartó expresamente cualquier pago y autorizó crear el modelo con las referencias disponibles. Se abandonó la compra comercial: no se adquirió ningún modelo ni se contactó a proveedores. No hubo despliegue, merge, cambios de DNS ni publicación.

## Interacción

PC significa `(min-width: 981px) and (hover: hover) and (pointer: fine)`.

- Cada entrada en Topografía pausa automáticamente el carrusel: entrada inicial, vuelta del temporizador, hover, foco y controles.
- Play libera la pausa de esa visita. Permanecer en la misma especialidad no vuelve a activarla; salir y regresar sí.
- El cristal grande es el origen del apuntado. Se transforma el cursor desde el plano real de la fotografía (incluido cover y zoom) a un objetivo delante de la cámara. Cuatro iteraciones compensan el desplazamiento del cristal al articular el gimbal. El yaw disponible es −24°…72° y el pitch local −24°…90°; positivo significa hacia abajo.
- Se eliminó el mapeo que asignaba +33° al centro del hero. En el área habitual el cristal apunta al cursor. Solo en el último 10% vertical hay una transición suave a escaneo nadir, completa al 99,5%, para conservar los 90° solicitados. En nadir la dirección óptica es vertical y yaw ya no puede apuntar lateralmente al cursor.
- El seguimiento usa amortiguación crítica analítica (26 rad/s) y mezcla bilineal de poses previamente alineadas: velocidad continua y respuesta rápida en horizontal, vertical y diagonales. Se recalcula el objetivo aunque el mouse esté quieto mientras la imagen hace zoom. Al dejar el hero vuelve suavemente a una postura estable mirando hacia cámara, pitch 9,73° / yaw 30,96°. Esta postura sustituye el ciclo descendente de reposo de las revisiones anteriores para evitar el aspecto decaído.
- La pausa automática del carrusel permite la animación. Una pausa manual posterior detiene el reloj y los cambios de orientación. Cambiar de especialidad no cancela la pausa manual.
- Hover y foco siguen suspendiendo el temporizador del carrusel como en la home.
- Fuera de Topografía, fuera de pantalla o con pestaña oculta se suspenden los cambios de fotograma.
- Móviles y tablets táctiles conservan el carrusel original y solo reciben la nueva foto estática. Movimiento reducido también muestra únicamente esa foto.
- Los controles, enlaces, textos, colores y transiciones se reutilizan. Solo en PC del laboratorio, la fila inferior de especialidades baja 110 px para dejar visible el sensor.

## Modelo editable y fidelidad

El M400 permanece fotográfico y fijo dentro de la composición. Se inspeccionó además el STEP oficial con FreeCAD, pero no se distribuye ni se sustituye el avión de la foto por una reconstrucción aproximada.

El L3 es una reconstrucción visual propia, no CAD de DJI ni un modelo apto para fabricación. Las referencias permiten mejorar la envolvente y piezas visibles, pero no certificar medidas individuales, superficies ocultas, ejes calibrados o el interior del conector E1.

Detalles modelados: carcasa redondeada de grafito mate, ventana LiDAR de proporción 1,25, cámaras RGB en cavidades rectangulares profundas con ópticas divergentes 45°, anillos y pupilas, ventilación superior rebajada, tapa lateral CFexpress, tornillería, yugo, rodamientos laterales, soporte curvo y motor inclinado de roll. El motor superior y la unión visibles en la fotografía se conservan para evitar duplicaciones.

En la revisión 3 se redujo el cortador de cada cavidad RGB a 37 × 36 × 29 mm: el anterior atravesaba la pared exterior izquierda. Las ópticas incorporan elementos curvos transparentes, anillos retenedores y recubrimiento fino; se retiraron los discos cian artificiales. La divergencia óptica hace que el lente izquierdo se vea más oblicuo y parcialmente oculto por su pared, conforme a la referencia.

En la revisión 4 se abrió un paso óptico circular de 18 mm en ambos alojamientos rectangulares. Las placas sólidas anteriores interceptaban el vidrio delantero y ocultaban el segundo elemento y la pupila. Se redujo además la capa superficial de los cristales RGB para conservar profundidad y reflejos más pequeños.

La ventana LiDAR conserva su superficie plana, con capa reflectante y recubrimiento fino. Refleja un entorno fijo derivado del cielo/terreno de la propia foto, sin el avión, complementado por iluminación direccional de cielo y terreno. Los reflejos cambian con la orientación; no son destellos pintados ni luces que sigan al cursor. La cámara ortográfica y la ventana plana producen reflejos relativamente uniformes dentro de cada pose.

La respuesta óptica se calibró con nueve renders de comparación. En el parche neutral de referencia, la foto promedia sRGB 169,2 / 138,8 / 186,4; el render corregido 170,7 / 138,9 / 188,6. Se ajustaron reflectancia y tinte del cristal, sin subir la exposición de la fotografía. Se recuperaron tonos grafito y bordes de carcasa/brazo por separado. Es una calibración visual respecto a una foto, no una medición física del recubrimiento de DJI. La iluminación permanece fija durante todos los giros.

Se añadieron variaciones sutiles de rugosidad y microtextura a carcasa, brazo, bordes y juntas, sin desgaste inventado. Las 16 ranuras inferiores se convirtieron en rebajes geométricos: antes sobresalían por detrás como pequeñas barras.

Los ejes se separan en `L3_ROOT → L3_YAW → L3_ROLL → L3_PITCH`. Frente −Y, Z arriba. La posición local X +90° produce normal frontal `[0, 0, −1]`, equivalente a pitch DJI −90° de escaneo. Roll permanece neutral; no se añade un balanceo expresivo.

Se corrigieron interferencias del primer modelo. El barrido analítico de 0° a 90° con la caja exterior del sensor deja 4,596 mm mínimos frente al travesaño, 5,596 mm frente a la silla posterior y 2,5 mm lateralmente. Elevar el motor de roll deja más de 13 mm frente a la carcasa. Son comprobaciones del modelo propio, no tolerancias del producto real.

Para ampliar el giro superior se comprobó intersección de mallas del modelo entre −30° y 0°, en pasos de 1°. A −30° aparece contacto con el motor superior; −24° queda libre. Por ello se entrega 24° hacia arriba, manteniendo 90° hacia abajo. La comprobación está en `l3-model/upward-clearance-v3.json`.

Fuentes editables, privadas y disponibles localmente:

- Modelo: `D:/Usuario/Documents/IRP - Civil 3D/outputs/m400-l3-lab/l3-model/irp-l3-visual.blend`.
- Construcción: mismo directorio, `build_l3.py`.
- Composición y ciclo con curvas Bézier: `D:/Usuario/Documents/IRP - Civil 3D/outputs/m400-l3-lab/animation/m400-l3-animation.blend`.
- Escena de orientaciones vigente: mismo directorio, `m400-l3-gaze.blend`.
- Scripts vigentes: `compose_animation.py`, `render_gaze.py`, `encode_gaze.py`, `verify_gaze_pixels.py`, `export_gaze_demo.py` y `l3-model/check_upward_clearance.py`. Los scripts de tracking anteriores quedan como referencia histórica.
- Manifest de posiciones, recorte y dimensiones: `gaze-manifest.json`.
- Inspección del STEP: `D:/Usuario/Documents/IRP - Civil 3D/outputs/m400-l3-lab/cad/`.
- Paquete editable de entrega: `D:/Usuario/Documents/IRP - Civil 3D/outputs/m400-l3-lab/m400-l3-editable.zip`, con escenas, scripts, fotos de composición y este informe. No incluye los renders intermedios ni el STEP pesado.

Blender 4.5.13 LTS y FreeCAD 1.1.3 se instalaron de forma portable desde sus fuentes oficiales bajo `tools/m400-l3` del directorio padre. También se usa FFmpeg mediante imageio-ffmpeg 0.6.0. No se alteraron archivos de AutoCAD, Civil 3D ni configuraciones de Autodesk.

## Fotografía, referencias y derechos

La imagen aportada mide 3840 × 2160, 322407 bytes. SHA-256: `fe6d711a024b451d5c278f08baa8f0022a80bcfa4e0998dfe420d46faa75309f`. Coincide con la referencia oficial archivada.

Referencias primarias consultadas:

- [Zenmuse L3, producto y fotografía base](https://enterprise.dji.com/zenmuse-l3).
- [Fotografía base oficial](https://www-cdn.djiits.com/dps/0f97e40667ec85821285f23f1f4b82f1.jpg?w=3840&h=2160).
- [Render aislado del sensor](https://www-cdn.djiits.com/dps/f2451dbdc97b9f6c559de05dd1e8c77f.png?w=780&h=600).
- [Despiece de las cámaras RGB](https://www-cdn.djiits.com/dps/642ec77905a2496b65abd6034ef3c4bf.jpg?w=2400&h=1200).
- [Especificaciones: dimensiones, ejes ópticos y posiciones de escaneo](https://enterprise.dji.com/zenmuse-l3/specs).
- [FAQ: compatibilidad y conector específico](https://enterprise.dji.com/zenmuse-l3/faq).
- [Manual, diagrama de componentes en página 6](https://dl.djicdn.com/downloads/Zenmuse_L3/20251104/Zenmuse_L3_User_Manual_v1.0_en.pdf).
- [STEP oficial M400](https://dl.djicdn.com/downloads/Matrice_400/DJI_Matrice_400_3D_Model.stp).

Las imágenes y el STEP conservan los derechos de sus titulares. Su disponibilidad pública no se declara como licencia Creative Commons ni autorización comercial. La foto fue aportada por el usuario para esta prueba local; las mallas del L3 se construyeron aquí, sin descargar geometría de un catálogo comercial. No se distribuyen archivos 3D en la web.

Se limpió el fondo oculto por el sensor original mediante edición de imagen. Blender utiliza esa salida solo dentro de una máscara local; fuera de ella conserva la fotografía proporcionada. El prompt, modo, resolución real y ruta de salida se registran en `outputs/m400-l3-lab/animation/imagegen-source.md` del directorio padre. No se utilizó generación de imagen para inventar la geometría del hardware.

El video aportado de 10,048 s se empleó como referencia de asentamientos y lenguaje de movimiento, sin publicar sus fotogramas ni asumir una licencia de redistribución.

## Evaluación del informe de investigación

`D:/Usuario/Descargas/deep-research-report.md` resultó útil para la ruta STEP → FreeCAD → Blender y para separar los ejes del gimbal. No aporta referencias ni cotas suficientes para afirmar que un L3 simplificado sea exacto. Su propuesta de Three.js/R3F no se aplicó: la integración conserva la decisión de prerenderizar, sin instalar un motor 3D en la web.

## Integración y peso

El navegador recibe 975 poses de Blender: 39 filas de pitch, con pasos de 3°, y 25 columnas de yaw, con pasos de 4°. Se exportan 39 tiras WebP; cada una contiene una fila de 25 poses. El canvas usa WebGL2 exclusivamente para procesar imágenes 2D: alinea y mezcla hasta cuatro poses vecinas. No carga mallas, materiales 3D ni Three.js.

La borrosidad de la revisión 4 venía de superponer contornos separados entre 3° de pitch y 4° de yaw. Aumentar muestras de Blender o calidad de compresión no corregía esa duplicación. La revisión 5 deriva un campo de desplazamiento 2D de cada pose mediante raycast sobre la geometría y los ejes reales del rig. Los cuatro canales representan dx/dpitch, dy/dpitch, dx/dyaw y dy/dyaw, en píxeles por grado. Cada campo se reduce a 68 × 66, se cuantiza a 1/32 px/grado y se guarda sin pérdida. Los cinco texeles exteriores quedan exactamente a cero para conservar el perímetro estático.

El shader resuelve el desplazamiento inverso en tres iteraciones y reconstruye cada imagen con interpolación Catmull-Rom antes de combinarla. Así los contornos coinciden durante movimientos lentos y en reposo entre poses, conservando los cambios de reflejo de los renders originales. Es una aproximación raster entre muestras, no un render físico nuevo para cada ángulo. La geometría, materiales, colores y amortiguamiento de la revisión 4 permanecen iguales.

Se conservan las tiras comprimidas y hasta cuatro pares decodificados de color/campo (unos 29,1 MiB de píxeles RGBA). La GPU retiene únicamente los dos pares necesarios para la celda actual (unos 14,6 MiB de texturas). Dos descargas simultáneas priorizan la pose necesaria. Al salir de pantalla o pausar no se empiezan nuevas descargas; las ya iniciadas pueden terminar. El componente libera imágenes y texturas al desalojarlas o desmontarse. La carga inicial conserva el poster. Errores de imagen/campo, falta de WebGL2 o pérdida de contexto muestran el poster, también durante pausa manual. No depende de autoplay.

Se renderiza la composición completa en Blender y el exportador recorta la región `[1088, 464, 272, 264]` de la imagen 1920 × 1080. Se comprobó la envolvente de 120 objetos visibles en las 975 poses para reservar margen estático alrededor del modelo. Foto y región animada comparten un plano 16:9 que reproduce el cover y zoom originales. Un borde suave únicamente sobre píxeles estáticos disimula diferencias de compresión.

| Asset | Dimensiones | Bytes |
| --- | --- | ---: |
| Tiras WebP interactivas | 39 × (6800 × 264) | 4949398 |
| Campos de alineación WebP sin pérdida | 39 × (1700 × 66) | 1558282 |
| Poster de reposo WebP | 1920 × 1080 | 158302 |
| Foto estática WebP pequeña | 960 × 540 | 68938 |
| Foto estática WebP media | 1600 × 900 | 133870 |
| Foto estática WebP grande | 2400 × 1350 | 225056 |
| Demo local MP4 H.264, revisión 5 | 1920 × 1080, 30 fps, 10,8 s | 676114 |
| Demo local WebM VP9, revisión 5 | 1920 × 1080, 30 fps, 10,8 s | 693176 |

El color permanece bajo 5 MB y el poster bajo 350 KiB. Los campos agregan 1,56 MB: el conjunto interactivo completo de la revisión 5 pesa 6.507.680 bytes, por encima del objetivo inicial de 5 MB; evita multiplicar el banco de renders para resolver la nitidez. Solo se descargan poses y campos con capacidad PC, sin movimiento reducido; el HTML servidor contiene únicamente la foto estática. Se entregan MP4 H.264 y WebM VP9 locales de 10,8 s como demostración, fuera del bundle público. No hay audio, foco, captura de eventos ni geometría 3D pública.

Fuentes adicionales de la revisión 5 bajo `outputs/m400-l3-lab/animation/` del directorio padre: `bake_alignment.py`, `encode_alignment.py`, `alignment-manifest.json` y `export_aligned_demo.cjs`. El manifiesto verifica las 975 poses, el perímetro cero, la ausencia de saturaciones y el roundtrip RGBA exacto de las 39 tiras. OpenCV se usa únicamente para preparar los mapas fuera del navegador. Referencias de implementación: [BVHTree de Blender](https://docs.blender.org/api/current/mathutils.bvhtree.html), [texturas WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/texImage2D) y [OpenCV DIS](https://docs.opencv.org/4.13.0/de/d4f/classcv_1_1DISOpticalFlow.html), este último evaluado como alternativa; el método final utiliza la geometría propia.

## Validación y aislamiento

`pnpm verify` completó lint, typecheck, build y las 64 pruebas: 64 aprobadas, 0 fallidas. Lint terminó con 0 errores y 22 advertencias. Incluye apuntado geométrico del cristal, continuidad bilineal, respuesta por tiempo real y límite/liberación de memoria del caché, incluidos decodificados tardíos tras desmontaje. Las nuevas pruebas comprueban el tratamiento de los campos como datos RGBA y la liberación de ambos recursos si uno falla. El resultado vigente se registra en `outputs/verify-sharpness.log`.

QA de nitidez con el renderer real en Chromium/NVIDIA RTX 3050: 19 posiciones contrastadas con renders exactos de Blender, cuatro recorridos lentos de 101 fotogramas, tres cruces de celda y 60 fotogramas en una misma posición intermedia. En siete posiciones intermedias representativas, el error de color en contornos se redujo entre 52,5 % y 72,7 % (media 65,2 %) frente a la mezcla anterior. Los cruces infinitesimales cambiaron como máximo 1 nivel por canal; los 60 fotogramas en reposo fueron idénticos. Las capturas y medidas están en `outputs/m400-l3-lab/sharpness-browser/` del directorio padre. El coste medido de dibujar y exportar PNG fue de 5,7–8 ms de mediana por muestra; no es una garantía para otros equipos.

Los nueve casos de ciclo de vida de `sharpness-browser/lifecycle-results.json` pasaron: pausa manual, pérdida de contexto mientras estaba pausado, error de red, datos inválidos, dimensiones incorrectas, WebGL no disponible y ausencia de descargas experimentales en móvil, tablet y movimiento reducido. Se repitieron asimismo los 11 grupos funcionales de la mirada con la integración final; el log es `outputs/qa/gaze-sharpness-run.log`.

La prueba de píxeles recorre los 975 renders y comprueba que todo lo que queda fuera del recorte permanezca idéntico. Se verifica además la normal frontal hacia −Z a 90° y la calibración del color neutral. El informe exacto es `animation/gaze-pixel-qa.json`.

Los 11 grupos de QA específico de la mirada pasaron: correspondencia entre la dirección óptica proyectada y el cursor en 12 posiciones de pantalla (error inferior a 1°), postura central sin caída excesiva, escaneo de 90°, continuidad lateral y diagonal con cambios reales de píxeles, pausa manual, cambio de especialidad, salida de pantalla, evento de visibilidad, breakpoint 980/981, movimiento reducido, cero solicitudes de poses en móviles/tablets, errores de red/decodificación y carga lenta con pausa antes del primer fotograma. El desplazamiento acumulado de layout durante carga lenta fue 0. La prueba de visibilidad usa un evento controlado del documento; no simula minimizar físicamente Windows.

Los tests verifican canonical propio, noindex/nofollow, ausencia de enlaces/sitemap al laboratorio y ausencia de recursos experimentales en `/`. La migración a la home sigue siendo independiente.

Los logs y capturas están bajo `irpmx-site-m400-l3-lab/outputs/qa/`. `gaze-results.json` y `gaze-direction-results.json` documentan los casos de medios y el apuntado. `browser-results.json` documenta la comparación de ambas rutas a 1440 × 900, 1024 × 1366 táctil y 390 × 844 táctil, swipe y entradas repetidas del carrusel.

La comparación de las tres resoluciones pasó: geometría y textos de las secciones posteriores al hero idénticos entre ambas rutas, sin desbordamiento horizontal ni errores JavaScript. `keyboard-clearance-results.json` confirma Tab/Shift+Tab entre especialidades, Play/Pause mediante Espacio y separación entre el sensor y los controles inferiores.

Los 12 cambios heredados de contacto/Turnstile se conservan fuera del commit del laboratorio. El estado y diferencias finales se guardan en `outputs/git-status.txt` y `outputs/git-diff-stat.txt`.

La auditoría final confirma igualdad de los 12 archivos de contacto entre ambos checkouts y del patch original completo respecto al respaldo inicial. SHA-256 del patch original preservado: `96d22fad6139c30595d24aeb624485aa6cd363e2c46b50e08190e9c3dc3d8f5e`.
