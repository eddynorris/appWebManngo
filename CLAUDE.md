# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Angular 20 SPA (standalone components, signals) para Manngo J&K: landing pública (`/landing`) y panel
administrativo (`/admin`) de ventas, pedidos, pagos, gastos, inventario, lotes, almacenes, producción
(recetas), clientes, proveedores, proyecciones y reportes. El backend es una API REST externa (no está en este repo).

## Comandos
- `npm install` · `ng serve` (configuración `development` por defecto, http://localhost:4200)
- `ng build` (configuración `production` por defecto) · `ng build --configuration development`
- `ng test` (Karma + Jasmine, necesita Chrome) · un solo archivo: `ng test --include='src/app/features/admin/ventas/services/venta.service.spec.ts'`
- No hay lint ni typecheck aparte: `ng build` es la comprobación de tipos.
- Gestor de paquetes: hay `yarn.lock`; no hay `package-lock.json`.

## Entornos y API
- Los servicios llaman directamente a `${environment.apiUrl}/<recurso>`; no usan el prefijo `/api`.
  `proxy.conf.json` existe pero `angular.json` no lo referencia: está sin uso.
- `ng serve` / build `development` → `environment.development.ts` → `http://localhost:5000` (backend local).
- Build `production` → `environment.ts` → `https://api.manngojk.com`.
- Despliegue en Vercel (`.vercel/`). `set-env.js` exige `NG_APP_API_URL`, pero ignora su valor y escribe
  `environment.prod.ts` con la URL fija; además ese archivo no se usa en ningún `fileReplacements`.

## Arquitectura
- `app.routes.ts`: carga perezosa de `features/landing/landing.routes.ts` y `features/admin/admin.routes.ts`.
- `admin.routes.ts`: `login` es pública; el resto cuelga de `AdminLayoutComponent` con `authGuard`. Cada módulo
  tiene su `*.routes.ts` (`loadChildren`) o páginas sueltas (`loadComponent`, export default). El `data.title` de cada ruta da el título de la página.
- Estructura por feature: `features/admin/<modulo>/{components,pages,services}`; páginas de lista y de
  formulario (`*-list-page`, `*-form-page`), modales en `components/`.
- Servicios: `providedIn: 'root'`, `inject(HttpClient)`, paginación con `page`/`per_page` y filtros como
  `HttpParams`; varios recursos exponen `GET /<recurso>/form-data` para llenar los selects de los formularios.
- Tipos: `src/app/types/contract.types.ts` está **generado a partir de `contract.txt` (OpenAPI) y no se edita a mano**.
  Los demás `*.types.ts` son tipos propios por dominio. Referencia de la API: `API_OVERVIEW.md`, `contract.txt`.
- HTTP (`app.config.ts`): interceptores en orden `loading → auth → error`. `authInterceptor` añade el JWT;
  `errorInterceptor` centraliza los errores; `loadingInterceptor` alimenta `shared/services/loading.service.ts`.
- Auth: `core/services/auth.service.ts` guarda token y usuario en `sessionStorage`; `currentUser` es una signal;
  roles `admin | usuario | almacenero` (campo `rol`). `authGuard` solo comprueba que haya sesión, no el rol:
  las restricciones por rol se aplican en los componentes.
- Iconos FontAwesome registrados de forma global en `FaIconLibrary` dentro de `app.config.ts`: un icono nuevo
  hay que añadirlo ahí.
- Compartidos en `shared/components/`: `data-table` (con `data-table.types.ts` para columnas y acciones),
  `table-filters`, `pagination`, `modal`, `confirmation-modal`, `client-select`, `form-field-error`, `toast`, `theme-toggle`.
- Otros servicios de `core`: `theme.service.ts` (modo claro/oscuro), `voice-command.service.ts` (ventas por voz → `POST /transacciones/venta-completa`).
  Chat flotante en `features/admin/chat`.

## Convenciones (de `.cursor/rules/`)
- Angular: componentes standalone con `ChangeDetectionStrategy.OnPush`; `input()`/`output()` en vez de decoradores;
  `inject()` en vez de inyección por constructor; signals y `computed()` para el estado; control de flujo nativo
  (`@if`, `@for`, `@switch`); formularios reactivos; evitar `any`.
- Estilos «global-first»: primero las clases globales de `src/styles/_components.scss`; los valores salen de
  `_variables.scss` (tokens SCSS) y `_theme-tokens.scss` (propiedades CSS `--color-*` para claro/oscuro), nunca
  valores fijos. El SCSS de un componente es solo para layouts únicos y `:host`.
- Textos de la interfaz y nombres de dominio en español (`ventas`, `cliente_id`, `saldo_pendiente`).
