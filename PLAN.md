# Plan de implementación: Watchlist compartida

Aplicación web personal para llevar el control de series y películas (pendientes, viendo, vistas), compartida entre dos personas, desplegada en GitHub Pages. Sin login, sin backend propio.

## 1. Alcance

**Incluido**
- Tres estados: Pendiente, Viendo, Vista.
- Búsqueda en TMDB y carga manual cuando el título no aparece.
- Edición de cualquier ítem (manual o de TMDB).
- Progreso de series (temporada y episodio), valoración 1 a 5 por persona, notas.
- Espacio compartido mediante enlace de invitación con ID secreto.
- Sincronización casi en tiempo real entre dispositivos.
- Interfaz minimalista, moderna, mobile-first, solo iconos (sin emojis), modo claro y oscuro.
- Exportar e importar JSON como respaldo.

**Fuera de alcance (v1)**
- Autenticación, cuentas, roles.
- Subida de imágenes propias (Supabase Storage queda para después).
- Recomendaciones, estadísticas avanzadas, notificaciones.

## 2. Stack

| Capa | Elección |
|---|---|
| Build | Vite + React + TypeScript (strict) |
| Estilos | Tailwind CSS |
| Iconos | lucide-react |
| Tipografía | Inter vía `@fontsource-variable/inter` (sin CDN externo) |
| Routing | `react-router-dom` con `HashRouter` (compatible con Pages) |
| Backend | Supabase (Postgres + RLS + Broadcast) |
| Catálogo | TMDB API v3 |
| Validación de datos externos | zod (solo en infraestructura) |
| Tests | Vitest + Testing Library |
| Calidad | ESLint + `eslint-plugin-boundaries` + Prettier |
| CI/CD | GitHub Actions + GitHub Pages |

## 3. Arquitectura limpia

### 3.1 Regla de dependencia

```
presentation ──► application ──► domain
                     ▲
infrastructure ──────┘  (implementa los puertos de application)

composition  (único lugar que conoce todas las capas y las conecta)
```

- `domain` no importa nada del proyecto ni librerías de UI, red o almacenamiento.
- `application` importa solo `domain`. Define puertos (interfaces) y casos de uso.
- `infrastructure` importa `application` y `domain`. Implementa los puertos con Supabase, TMDB, localStorage.
- `presentation` importa `application` (casos de uso y DTOs) y `domain` (tipos). **Nunca** importa `infrastructure`.
- `composition` es el único que importa `infrastructure` y `presentation` a la vez; construye el contenedor de dependencias.

Estas reglas se fuerzan con `eslint-plugin-boundaries` desde la Fase 1.

### 3.2 Estructura de carpetas

```
src/
  domain/
    entities/          item.ts, profile.ts
    value-objects/     space-id.ts, rating.ts, progress.ts, media-type.ts, watch-status.ts
    rules/             duplicates.ts, status-transitions.ts
    errors.ts          DomainError, ValidationError, DuplicateItemError
  application/
    ports/             item-repository.ts, catalog-gateway.ts, change-notifier.ts,
                       space-storage.ts, profile-storage.ts, clock.ts, id-generator.ts
    use-cases/         list-items.ts, add-item-from-catalog.ts, add-manual-item.ts,
                       edit-item.ts, move-item-status.ts, update-progress.ts,
                       rate-item.ts, delete-item.ts, search-catalog.ts,
                       create-space.ts, join-space.ts, set-profile-name.ts,
                       subscribe-to-changes.ts, export-items.ts, import-items.ts
    dto.ts             tipos de entrada y salida de los casos de uso
  infrastructure/
    supabase/          client.ts, supabase-item-repository.ts,
                       supabase-change-notifier.ts, item-row-mapper.ts
    tmdb/              tmdb-catalog-gateway.ts, tmdb-mapper.ts
    storage/           local-space-storage.ts, local-profile-storage.ts
    system/            system-clock.ts, crypto-id-generator.ts
    config/            env.ts (lee y valida import.meta.env)
  composition/
    container.ts       createContainer(spaceId): construye adaptadores y casos de uso
  presentation/
    app/               App.tsx, routes.tsx, providers/ (ContainerProvider, ThemeProvider)
    features/
      onboarding/      pantalla de nombre, creación/unión a espacio, enlace de invitación
      watchlist/       pestañas, filtros, grilla, ItemCard, menú de acciones
      search/          SearchModal, resultados, botón de carga manual
      item-form/       formulario manual y de edición
    components/        primitivas de UI (Button, IconButton, Modal, Tabs, Segmented, EmptyState)
    hooks/             use-items.ts, use-debounce.ts, use-use-case.ts
    styles/            index.css, tokens
  testing/             fakes en memoria de cada puerto (solo para tests)
  main.tsx
supabase/
  schema.sql
.github/workflows/
  deploy.yml
  keepalive.yml
```

### 3.3 Dominio

**Entidad `Item`** (inmutable; las operaciones devuelven una copia nueva):

| Campo | Tipo | Notas |
|---|---|---|
| id | string (uuid) | generado por `IdGenerator` |
| spaceId | SpaceId | value object, mínimo 24 caracteres |
| source | `'tmdb' \| 'manual'` | |
| tmdbId | number \| null | único por espacio cuando existe |
| type | `'movie' \| 'tv'` | |
| title | string | obligatorio, recortado, 1 a 200 caracteres |
| year | number \| null | 1888 a año actual + 5 |
| posterUrl | string \| null | URL https |
| overview | string \| null | |
| status | `'pending' \| 'watching' \| 'watched'` | |
| progress | `{ season, episode } \| null` | solo si `type = 'tv'` |
| ratings | `Record<string, Rating>` | clave: nombre normalizado de la persona; Rating 1 a 5 |
| notes | string \| null | |
| addedAt, updatedAt | Date | vía `Clock` |

**Reglas de dominio (funciones puras)**
- `findDuplicate(items, candidate)`: coincide por `tmdbId` o por título normalizado (minúsculas, sin acentos, sin espacios sobrantes) + año + tipo.
- `moveStatus(item, next)`: pasar a `pending` limpia el progreso; pasar a `watching` en una serie deja progreso en T1 E1 si no existía.
- `setProgress(item, progress)`: solo series; temporada y episodio enteros >= 1.
- `rate(item, personName, rating)`: sobrescribe la valoración de esa persona.

### 3.4 Aplicación

**Puertos**

```ts
interface ItemRepository {
  list(spaceId: SpaceId): Promise<Item[]>;
  add(item: Item): Promise<void>;
  update(item: Item): Promise<void>;
  remove(spaceId: SpaceId, id: string): Promise<void>;
}
interface CatalogGateway {
  search(query: string, signal?: AbortSignal): Promise<CatalogResult[]>;
}
interface ChangeNotifier {
  notify(spaceId: SpaceId): Promise<void>;
  subscribe(spaceId: SpaceId, onChange: () => void): () => void; // devuelve unsubscribe
}
interface SpaceStorage   { get(): SpaceId | null; set(id: SpaceId): void; }
interface ProfileStorage { get(): string | null;  set(name: string): void; }
interface Clock          { now(): Date; }
interface IdGenerator    { uuid(): string; spaceId(): SpaceId; }
```

**Casos de uso:** clases o funciones con una única responsabilidad, reciben puertos por constructor, devuelven DTOs o lanzan errores de dominio. Cada mutación que persiste llama a `ChangeNotifier.notify`.

### 3.5 Infraestructura

- **Supabase:** `createClient(url, anonKey, { global: { headers: { 'x-space-id': spaceId } } })`. Cada fila se valida con zod antes de mapearse a `Item`.
- **Sincronización:** `Broadcast` en el canal `space:{spaceId}`. El evento no lleva datos, solo avisa; el receptor vuelve a ejecutar `ListItems`. Además se refresca al recuperar el foco de la pestaña y al reconectar.
- **TMDB:** búsqueda multi (`/search/multi`), filtrando `movie` y `tv`; pósters con base `https://image.tmdb.org/t/p/w342`. Respuestas validadas con zod; caché en memoria por consulta; soporte de `AbortSignal`.

### 3.5.1 Esquema SQL (`supabase/schema.sql`)

```sql
create table items (
  id          uuid primary key,
  space_id    text not null check (length(space_id) >= 24),
  source      text not null default 'tmdb' check (source in ('tmdb','manual')),
  tmdb_id     int,
  type        text not null check (type in ('movie','tv')),
  title       text not null check (length(title) between 1 and 200),
  year        int,
  poster_url  text,
  overview    text,
  status      text not null default 'pending'
              check (status in ('pending','watching','watched')),
  season      int,
  episode     int,
  ratings     jsonb not null default '{}',
  notes       text,
  added_at    timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index items_space_tmdb_uniq on items (space_id, tmdb_id) where tmdb_id is not null;
create index items_space_status_idx on items (space_id, status);

alter table items enable row level security;

create policy "acceso por espacio" on items
  for all to anon
  using      (space_id = (current_setting('request.headers', true)::json ->> 'x-space-id'))
  with check (space_id = (current_setting('request.headers', true)::json ->> 'x-space-id'));
```

El `id` lo genera el cliente (`IdGenerator`) para que los casos de uso no dependan del backend.

### 3.6 Presentación

- Los componentes solo reciben datos y callbacks; la lógica vive en casos de uso.
- `ContainerProvider` expone los casos de uso por contexto; `use-items` se suscribe a `SubscribeToChanges` y refresca.
- Mobile-first: 2 columnas en móvil, 4 a 6 en escritorio. Un solo color de acento, bordes finos, esquinas redondeadas, transiciones sutiles. Estados vacíos con icono grande y una línea de texto.

## 4. Fases

Cada fase termina con: tests en verde, `lint`, `typecheck` y `build` sin errores, un commit y la actualización de `MEMORY.md`.

### Fase 0: Prerrequisitos (los hace la persona, no el agente)
**Tiempo:** 30 a 45 min
- Crear repositorio en GitHub y anotar su nombre en `MEMORY.md`.
- Crear proyecto en Supabase; copiar `Project URL` y clave `anon` (nunca la `service_role`).
- Obtener API key v3 de TMDB.
- Guardar como *secrets* del repo: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_TMDB_API_KEY`.
- Crear `.env.local` con las mismas variables para desarrollo.

**Listo cuando:** el agente confirma en `MEMORY.md` que tiene el nombre del repo y que las variables existen.

### Fase 1: Scaffold y guardarraíles
**Tiempo:** 1 a 1,5 h
- Vite + React + TS strict; Tailwind; Prettier; ESLint; Vitest.
- `base` de Vite = `/<REPO_NAME>/`.
- Crear la estructura de carpetas de la sección 3.2 (con `.gitkeep` donde haga falta).
- Configurar `eslint-plugin-boundaries` con la regla de dependencia de 3.1. Verificar con un import prohibido de prueba que el lint falla.
- Scripts: `dev`, `build`, `preview`, `test`, `lint`, `typecheck`.
- `.env.example` con las tres variables.

**Listo cuando:** `npm run build` genera `dist/`, y el lint rechaza que `presentation` importe `infrastructure`.

### Fase 2: Dominio
**Tiempo:** 1,5 a 2 h
- Value objects: `SpaceId`, `Rating`, `Progress`, `MediaType`, `WatchStatus`.
- Entidad `Item` con fábricas que validan (`createItem`) y operaciones puras (`moveStatus`, `setProgress`, `rate`, `edit`).
- Reglas: `findDuplicate`, normalización de títulos y nombres.
- Errores de dominio.
- Tests unitarios exhaustivos (sin mocks, solo datos).

**Listo cuando:** cobertura de dominio >= 95 % y cero imports fuera de `domain`.

### Fase 3: Aplicación
**Tiempo:** 2 a 2,5 h
- Definir todos los puertos y DTOs.
- Implementar los casos de uso de 3.2.
- Crear fakes en `src/testing/` (repositorio, notificador, catálogo, storages, reloj y generador de ids deterministas).
- Tests de cada caso de uso con los fakes, incluyendo: duplicado al añadir, notificación tras cada mutación, errores de validación.

**Listo cuando:** todos los casos de uso tienen tests y ninguno importa `infrastructure` ni `presentation`.

### Fase 4: Infraestructura Supabase
**Tiempo:** 1,5 a 2 h
- Escribir `supabase/schema.sql` (3.5.1) y pedir a la persona que lo ejecute en el SQL Editor.
- `env.ts`, `client.ts` con cabecera `x-space-id`.
- `SupabaseItemRepository` + `item-row-mapper` con zod.
- `SupabaseChangeNotifier` con Broadcast.
- Tests de mapper (con filas de ejemplo) y del repositorio con el cliente simulado.
- Prueba manual documentada: con otro `x-space-id` la tabla se ve vacía y no se puede escribir.

**Listo cuando:** CRUD manual funciona contra Supabase real y RLS bloquea espacios ajenos.

### Fase 5: Infraestructura TMDB, storage y composición
**Tiempo:** 1,5 h
- `TmdbCatalogGateway` con zod, caché y `AbortSignal`.
- `LocalSpaceStorage`, `LocalProfileStorage`, `SystemClock`, `CryptoIdGenerator`.
- `composition/container.ts` con `createContainer(spaceId)`.
- Tests de mappers y del gateway con `fetch` simulado.

**Listo cuando:** un script o test de integración manual busca un título real en TMDB y lo guarda en Supabase.

### Fase 6: Presentación base y onboarding
**Tiempo:** 2 h
- Tokens de diseño, tema claro y oscuro según el sistema, tipografía Inter.
- Primitivas de UI en `presentation/components`.
- Providers y rutas: `/` (lista), `/s/:spaceId` (unirse y redirigir).
- Onboarding: pedir nombre de la persona (se guarda en `localStorage`), crear espacio nuevo o unirse por enlace, botón para copiar enlace de invitación.

**Listo cuando:** dos navegadores distintos acceden al mismo espacio con el enlace y cada uno tiene su nombre.

### Fase 7: Lista y gestión de estados
**Tiempo:** 2 a 3 h
- Pestañas Pendientes / Viendo / Vistas con contador; filtro Todo / Películas / Series.
- Grilla de `ItemCard` con póster o placeholder con icono.
- Menú con iconos: mover de estado, editar, eliminar (con confirmación).
- `use-items` con suscripción a cambios y refresco al volver a la pestaña.
- Estados vacíos y de carga.

**Listo cuando:** un cambio hecho en un dispositivo aparece en el otro en pocos segundos sin recargar.

### Fase 8: Búsqueda y carga manual
**Tiempo:** 2 a 2,5 h
- `SearchModal` con debounce, cancelación de consultas, resultados con póster, título y año.
- Un toque añade a Pendientes; marcar los ya existentes.
- Siempre visible al pie: "No aparece? Añadir manualmente". Si no hay resultados, es la acción principal y precarga el texto buscado.
- Formulario de ítem (modo crear y editar): título, tipo, estado inicial, año, URL de póster, sinopsis o notas.
- Aviso de duplicado probable antes de guardar (regla `findDuplicate`).

**Listo cuando:** se puede añadir un título de TMDB, uno manual sin póster, y editar ambos.

### Fase 9: Progreso, valoraciones y notas
**Tiempo:** 1 a 1,5 h
- Control de temporada y episodio en series en estado Viendo.
- Valoración 1 a 5 por persona (usa el nombre del perfil); mostrar ambas valoraciones.
- Edición de notas.

**Listo cuando:** ambas personas pueden valorar el mismo título y ver la valoración de la otra.

### Fase 10: Despliegue
**Tiempo:** 45 min
- `deploy.yml`: en push a `main`, `npm ci`, `lint`, `test`, `build` con las variables desde *secrets*, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`.
- Pedir a la persona activar Pages con fuente "GitHub Actions".
- `keepalive.yml`: cron diario que hace una consulta ligera a Supabase (`GET /rest/v1/items?select=id&limit=1` con `apikey` y cabecera `x-space-id` ficticia) para evitar la pausa por inactividad del plan gratuito (verificar la política vigente en la documentación de Supabase).
- Probar el enlace público desde dos dispositivos.

**Listo cuando:** un push a `main` publica la app y la prueba de dos dispositivos pasa en producción.

### Fase 11: Pulido
**Tiempo:** 1,5 a 2 h
- Exportar e importar JSON (casos de uso `ExportItems` / `ImportItems`, con detección de duplicados).
- PWA: manifest e iconos (sin service worker complejo en v1).
- Atribución de TMDB en el pie, accesibilidad (foco, aria-labels, contraste), revisión responsive.
- README con instrucciones de instalación y despliegue.

**Listo cuando:** Lighthouse móvil >= 90 en rendimiento y accesibilidad, y el README permite a un tercero montar el proyecto.

**Total estimado:** 17 a 22 h de trabajo del agente, más las tareas manuales de la Fase 0.

## 5. Criterios de aceptación globales

- Dos personas, dos dispositivos, un enlace: ambas ven y editan la misma lista.
- Sin login ni cuentas.
- Cero emojis en UI, código y documentación; solo iconos de Lucide.
- La dependencia entre capas se cumple y el lint lo verifica.
- Ningún secreto sensible en el repositorio; solo la clave `anon` y la key de TMDB en variables de entorno.

## 6. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Seguridad por URL secreta (quien tenga el enlace puede editar) | Documentarlo; ID de 24+ caracteres aleatorios; RLS por cabecera; no guardar datos sensibles |
| Pausa del proyecto Supabase por inactividad | Workflow `keepalive.yml` |
| Cuota de TMDB | Debounce, caché en memoria, cancelar consultas |
| Realtime sin cabeceras personalizadas | Broadcast como aviso + refetch + refresco al enfocar |
| Rutas rotas en Pages | `HashRouter` y `base` correcto en Vite |
| Atribución requerida por TMDB | Texto y logo en el pie desde la Fase 11 |