# Inicio M400 + L3 aprobado

El 8 de septiembre de 2026 se aprobó sustituir el inicio público por la versión v5 del laboratorio. La composición y la interacción aprobadas viven en `app/components/m400-l3` y sus imágenes en `public/assets/home/m400-l3`. La ruta `/` conserva su canonical público y su indexación.

En PC con puntero preciso y hover, cada entrada en Topografía pausa el carrusel, mientras el L3 sigue al mouse. Play libera la pausa de esa visita; la pausa manual detiene ambos movimientos y persiste al cambiar especialidad. En pantallas táctiles se conserva el carrusel original con la fotografía nueva.

## Laboratorio independiente

El checkout local `../irpmx-site-m400-l3-lab`, rama `feature/m400-l3-lab`, conserva `/lab/m400-l3` en `http://localhost:3107/lab/m400-l3`. Sus siguientes cambios se prueban allí. Este release no publica esa ruta ni sus rutas de assets originales: `/lab/m400-l3` responde 404 en producción.

Las futuras promociones se copian y revisan expresamente desde el laboratorio hacia los componentes públicos. No sincronizar automáticamente el checkout experimental con producción. Las fuentes de Blender y las notas de investigación continúan en las carpetas locales documentadas en `m400-l3-lab.md`, que se conserva como registro histórico.

## Assets y alcance

Los 975 renders aprobados, los campos de alineación v5, el poster neutral y las fotografías optimizadas se trasladaron sin modificar sus bytes. Se conserva la nitidez durante movimientos lentos y diagonales. El banco completo de poses y alineaciones suma 6 507 680 bytes; el poster pesa 158 302 bytes. No se distribuye geometría 3D.

El contacto utiliza el código de la publicación anterior. Los cambios locales pendientes de contacto y Turnstile permanecen separados de esta entrega. No se cambian variables de runtime, dominios ni acceso del sitio.

## Validación

`pnpm verify` comprueba el comportamiento, el presupuesto de assets, la home indexable con canonical raíz y la ausencia de la ruta experimental. La comparación visual y las comprobaciones de escritorio, móvil y tablet se realizan sobre la copia de publicación antes de desplegar. La versión anterior de Sites se conserva para recuperación operativa.
