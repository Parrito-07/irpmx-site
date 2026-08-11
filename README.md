# IRP MX

Sitio oficial de IRP migrado fuera de GoDaddy Airo para gestionarse desde Codex/Sites.

## Identidad de marca

La fuente maestra de identidad es `D:\Usuario\Documents\Proyectos - IRP\Marca`.
Los recursos web oficiales copiados desde esa carpeta viven en `public/assets/irp-brand`.

- Color primario: `#1c3144`
- Color secundario: `#d93838`
- Color de texto de apoyo: `#646568`
- Color complementario: `#442f1c`
- Tipografía única para todo el sitio: **Lora**

La indicación de Lora sustituye cualquier otra familia tipográfica que aparezca en archivos históricos de marca.

## Rutas

- `/` inicio
- `/servicios`
- `/proyectos`
- `/nosotros`
- `/publicaciones`
- `/contacto`
- `/api/facebook/posts`

## Variables de entorno

El endpoint de publicaciones requiere:

```bash
FACEBOOK_PAGE_ACCESS_TOKEN=
FACEBOOK_PAGE_ID=IRPmex
FACEBOOK_NUMERIC_PAGE_ID=110943617435293
FACEBOOK_API_FALLBACK_URL=https://bt5v9kgq2e.c38.airoapp.ai/api/facebook/posts
```

Los valores reales se configuran en Sites como variables de runtime. No deben guardarse en Git.
Si `FACEBOOK_PAGE_ACCESS_TOKEN` no existe todavía, el sitio usa `FACEBOOK_API_FALLBACK_URL`
como puente temporal para seguir mostrando publicaciones.

## Comandos

```bash
pnpm install
pnpm dev
pnpm lint
pnpm test
```

En Windows dentro de Codex puede ser necesario agregar el Node incluido al `PATH` antes de ejecutar comandos.
