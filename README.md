# IRP MX

Sitio oficial de IRP migrado fuera de GoDaddy Airo para gestionarse desde Codex/Sites.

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
