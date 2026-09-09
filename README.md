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

La home usa la composición M400 + L3 aprobada. El laboratorio sigue separado en su checkout local; no es una ruta pública. Ver [operación del inicio y laboratorio](docs/m400-l3-home.md).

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

El endpoint de contacto utiliza:

```bash
CONTACT_TO_EMAIL=contacto@irpmx.com
CONTACT_FROM_EMAIL=IRP Sitio Web <sitio@irpmx.com>
RESEND_API_KEY=
CONTACT_API_FALLBACK_URL=
```

`RESEND_API_KEY` habilita el envío directo mediante Resend. `CONTACT_API_FALLBACK_URL` se conserva únicamente como compatibilidad explícita con el proveedor heredado mientras producción dependa de él; no tiene un destino predeterminado en el código. Si no hay proveedor configurado, o si el proveedor seleccionado falla, el endpoint cierra la solicitud con un error controlado y no intenta un segundo destino.

## Comandos

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm verify
```

En Windows dentro de Codex puede ser necesario agregar el Node incluido al `PATH` antes de ejecutar comandos.

## Repositorios y CI

El mismo historial de Git se mantiene en dos remotos con responsabilidades distintas:

- `github`: repositorio privado `Parrito-07/irpmx-site`, usado como fuente, respaldo, colaboración, pull requests y GitHub Actions.
- `sites`: repositorio administrado por OpenAI Sites, usado como fuente de la publicación actual.

Comprueba o sincroniza los remotos con:

```bash
git remote -v
git push github main
git push sites main
```

`pnpm verify` es el gate único tanto local como en GitHub Actions: ejecuta lint, comprobación de tipos, build de producción y las pruebas. El workflow `Verify` se ejecuta en cada pull request hacia `main` y en cada push a `main`, usando el lockfile sin modificarlo y sin secretos de despliegue.

El flujo normal es crear una rama, ejecutar `pnpm verify`, publicar la rama en `github` y abrir un pull request hacia `main`. Tras un `Verify` satisfactorio y la fusión, se sincroniza el mismo commit de `main` con `sites`. El despliegue no ocurre desde GitHub Actions: en OpenAI Sites se guarda una versión asociada a ese commit y se publica explícitamente mediante el mecanismo existente.

## Producción y rollback

La URL pública es [https://irpmx.com](https://irpmx.com).

Para una recuperación operativa rápida, se vuelve a desplegar desde OpenAI Sites una versión anterior conocida como estable. Si también debe corregirse el historial compartido, se crea un commit con `git revert <commit>`, se ejecuta `pnpm verify`, se envía a ambos remotos y se guarda y publica una nueva versión en Sites. No se reescribe el historial de `main`.
