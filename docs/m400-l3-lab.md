# Laboratorio M400 + L3

## Estado de la iteración

La ruta, la fotografía nueva y la política del carrusel están implementadas y verificadas. La animación articulada NO está implementada: se mantiene la condición de detención de la fase de assets. No se han comprado modelos, inventado geometría ni generado un video sustituto.

- Ruta local: http://localhost:3107/lab/m400-l3
- Rama: `feature/m400-l3-lab`.
- Worktree: `D:/Usuario/Documents/IRP - Civil 3D/irpmx-site-m400-l3-lab`.
- Base: `30613bd`. Los 12 cambios previos de contacto/Turnstile se copiaron como baseline sin modificar su checkout ni su índice originales; no pertenecen al cambio del laboratorio.
- `/` conserva la composición original, sus assets y su comportamiento. No se ha desplegado ni modificado producción, DNS, infraestructura o variables.

## Arquitectura

Vinext 1.0.0-beta.2, Vite 8.0.16, React 19.2.8 y TypeScript 5.9.3. Se conservan dependencias y lockfile; no se añadió una librería gráfica.

`HomePage` comparte literalmente la composición de la home y recibe un `hero?: ReactNode`. La ruta normal utiliza el valor predeterminado. `HomeHero` añade propiedades opcionales `pauseOnEntryIndex`, `imageOverrides` y `renderServiceVisual`, sin importar componentes del laboratorio. El renderizador recibe servicio, atributos de imagen, actividad y pausa manual para admitir una integración posterior sin vincular el video a la pausa automática del carrusel.

`LabHomeHero` usa `useSyncExternalStore` con una media query; no depende del user agent y su renderizado servidor es determinista. `M400L3HeroVisual` muestra solamente el poster real. El atributo `data-m400-l3-status="awaiting-licensed-models"` documenta la condición para QA, sin añadir mensajes técnicos a la página.

La ruta tiene canonical propio y `noindex, nofollow`, conserva la estructura SEO y no aparece en navegación ni sitemap. No se cambian tracking ni campañas.

## Comportamiento

PC se define como `(min-width: 981px) and (hover: hover) and (pointer: fine)`.

- Cada entrada en Topografía activa una pausa automática, incluido el avance del temporizador, hover, foco, botones y swipe.
- Play libera esa visita. Seleccionar de nuevo el servicio ya activo no rearma la pausa; salir y volver sí.
- Elegir otra especialidad elimina únicamente la pausa automática. La pausa manual persiste.
- Una pausa manual y una pausa de entrada son estados independientes. Un futuro video deberá atender la pausa manual, nunca la pausa de entrada.
- Hover y foco continúan suspendiendo el temporizador como en la home original. Tras pulsar Play, el avance espera a que ambos salgan del hero.
- Cambiar de modo de pantalla conserva el servicio actual y la pausa manual. Entrar en modo PC estando en Topografía establece la pausa de entrada.
- Móviles y tablets táctiles conservan el carrusel original de 4,8 s. Solo cambia la fotografía de Topografía en el hero del laboratorio.
- Con movimiento reducido permanece la fotografía y se conserva la supresión original del avance automático.

## Assets realmente utilizados

Fuente aportada: `D:/Usuario/Descargas/Imagen de Codex 5 sept 2026, 10_29_53 p.m..jpg`, 3840 × 2160, 322407 bytes.

SHA-256: `fe6d711a024b451d5c278f08baa8f0022a80bcfa4e0998dfe420d46faa75309f`.

Coincide byte a byte con la referencia oficial guardada en `reference_dji_20260830/m400_l3_accuracy_overview.jpg`. Representa conjuntamente M400 y L3: no se usa un modelo independiente de ninguno de los dos.

- Página de origen: https://enterprise.dji.com/zenmuse-l3
- Archivo oficial: https://www-cdn.djiits.com/dps/0f97e40667ec85821285f23f1f4b82f1.jpg?w=3840&h=2160
- Procedencia documentada localmente en `reference_dji_20260830/SOURCES.md`.
- El usuario aportó la imagen para esta prueba local; la procedencia oficial no se presenta como una licencia comercial de los futuros modelos.

Los derivados solo se redimensionaron y codificaron a WebP, calidad 88, sin reconstruir ni modificar hardware:

| Asset | Dimensiones | Bytes |
| --- | --- | ---: |
| `public/assets/lab/m400-l3/m400-l3-960.webp` | 960 × 540 | 68938 |
| `public/assets/lab/m400-l3/m400-l3-1600.webp` | 1600 × 900 | 133870 |
| `public/assets/lab/m400-l3/m400-l3-2400.webp` | 2400 × 1350 | 225056 |

Se sirven con `srcset`, `sizes`, dimensiones reservadas y decodificación asíncrona. La variante local ajusta el recorte en pantallas estrechas/táctiles para conservar el L3 dentro del encuadre. Permanecen la sombra y los controles superpuestos del hero original.

## Bloqueo exacto de la animación

Faltan los archivos comerciales descargados, su licencia aplicable y la validación geométrica. Candidatos identificados, NO adquiridos:

- M400, SKU h3dA309637: https://3dmodels.org/es/3d-models/dji-matrice-400/
- L3, SKU h3dA321575: https://3dmodels.org/es/3d-models/dji-zenmuse-l3/
- Condiciones del proveedor: https://3dmodels.org/de/license-terms/

Se requiere el paquete `.blend` con materiales y recursos incluidos, piezas móviles separadas, L3 completo y conector simple específico hacia E1. Una licencia y precio concretos deben verificarse antes de la compra. No basta con asumir que "Royalty Free" permite el uso previsto.

La comprobación adicional durante la implementación no permitió confirmar el precio de Commercial License: las fichas devolvieron 403 en la consulta web y las versiones indexadas muestran precios base con licencia sin seleccionar. Las fichas anuncian piezas principales separadas y materiales, pero no un rig validado. No se realizó ninguna compra ni contacto con el vendedor.

La revisión debe cubrir frontal, laterales, posterior e inferior; cuatro conjuntos de motor/hélice del M400; tren y cuerpo; ventana LiDAR y dos cámaras RGB del L3; gimbal no ortogonal; montaje y superficies que aparezcan durante los giros. Si el archivo es incorrecto, se requiere una versión corregida; no se completarán piezas imaginadas.

Referencias técnicas: https://enterprise.dji.com/zenmuse-l3/specs y https://enterprise.dji.com/zenmuse-l3/faq.

Después de superar ese bloqueo, la tecnología prevista es Blender para el movimiento articulado y video compuesto MP4 H.264 / WebM VP9 para la web. Así no se publican modelos extraíbles ni se carga un motor 3D. Los archivos 3D y la escena permanecerán privados. El gimbal fotografiado debe sustituirse íntegramente en su parte móvil, evitando duplicaciones; cualquier hardware descubierto exige geometría verificada.

## Referencia de movimiento, todavía sin implementar

Video analizado: `SaveTwitter.Net_VnQjg-8SaB6CR6yh_(1062p).mp4`, 2012513 bytes, 1920 × 1062, 10,048 s.

SHA-256: `5ad1d715974f9310af59713446df62170b3126d578ed19d4d4a0475927f45f87`.

Se inspeccionaron veinte momentos y sus recortes de cabeza. Se observan inclinaciones pequeñas repetidas, ascensos, descensos más sostenidos y asentamientos. No se observa un gran giro de ida/vuelta ni un cierre exacto de loop. La perspectiva cambiante de la presentación del video no se trasladará a la cámara del producto.

| Tiempo previsto | Adaptación |
| --- | --- |
| 0–1,5 s | Descenso leve y elevación suave |
| 1,5–4,5 s | Inclinación sostenida y recuperación |
| 4,5–7 s | Correcciones y asentamiento |
| 7–9,6 s | Nueva inclinación y elevación |
| 9,6–10,8 s | Retorno añadido a neutral para cerrar el ciclo |

Pitch relativo inicial ±7° y yaw ±3° son parámetros de adaptación pendientes de validar, no mediciones del video. Se mantendrá cámara fija, cuerpo estable, Bézier con aceleración y asentamiento, sin rebotes ni roll expresivo. Elaya se consultó como referencia metodológica de easing y rendimiento, sin adoptar rediseños: https://github.com/elayadesign/ai-design-skills/blob/main/skills/landing-page-design/SKILL.md.

## Validación

`pnpm verify` pasó: lint sin errores (21 advertencias `no-img-element`), typecheck correcto, build correcto y 57 tests aprobados.

Las pruebas de HTML verifican estado 200, noindex/nofollow, canonical separado, ausencia del visual experimental en `/`, ausencia de enlaces al lab y sitemap sin laboratorio. El HTML de las secciones posteriores al hero y el footer coincide exactamente entre rutas.

La extracción de `HomePage` se comparó con el código original y conserva literalmente su composición. El reducer se probó con visitas repetidas, Play, selección del servicio activo, pausa manual, cambios de política de pantalla y comportamiento predeterminado.

QA de navegador, con Chrome y perfiles separados de PC y dispositivos táctiles:

- PC 1440 × 900: pausa inicial, Play, ciclo completo, nueva pausa al regresar, hover, persistencia de pausa manual y cambio de tamaño sin perder el servicio.
- Tablet táctil 1024 × 1366 y móvil táctil 390 × 844: ciclo automático original, paso por Topografía sin pausa y nueva imagen.
- Swipe táctil nativo en móvil: cambio de servicio correcto.
- Movimiento reducido: fotografía estática y sin avance automático.
- Sin excepciones de JavaScript ni desbordamiento horizontal en los perfiles probados.
- Igualdad exacta de geometría y textos de las secciones compartidas y footer en los tres tamaños.

Capturas y resultados se encuentran en `outputs/qa/`; `comparison.jpg` reúne las vistas de ambas rutas. Las capturas se pausaron deliberadamente en Topografía para compararlas; ese estado de captura no representa la configuración predeterminada de móviles/tablets.

El log completo de los comandos está en `outputs/verify.log`. Los casos de reproducción, fallo de codec, visibilidad del video, límites de GPU y peso del video quedan pendientes hasta existir un render autorizado. No se afirma que haya una animación articulada funcionando.

## Archivos y siguiente iteración

Creados: `HomePage.tsx`, `hero-playback.ts`, los cuatro archivos bajo `app/lab/m400-l3`, tres imágenes WebP y este informe.

Modificados por el laboratorio: `app/page.tsx`, `app/components/HomeHero.tsx` y `tests/rendered-html.test.mjs`. No se modifican los estilos globales ni `app/data.ts` como parte del laboratorio.

Los cambios heredados de contacto se distinguen en el estado Git y permanecen fuera del commit del laboratorio. La entrega añade `outputs/git-status.txt`, `outputs/git-diff-stat.txt` y `outputs/lab-commit-stat.txt` para dejar constancia del estado final.

La siguiente iteración comienza con los modelos y licencias verificados; continúa con render, poster neutral coincidente, reproducción solo en PC, suspensión por visibilidad/pausa manual y pruebas del video. El layout y los controles superpuestos deben preservarse al ajustar el encuadre final. La migración a `/` requiere una tarea y aprobación independientes.
