# AGENTS.md

Instrucciones para el agente de desarrollo de **Watchlist compartida**.

**Orden de lectura al iniciar cada sesión:** este archivo, luego `MEMORY.md` (estado actual y decisiones), luego la fase activa de `PLAN.md`.

## 1. Proyecto en una frase

App web estática (GitHub Pages) para que dos personas lleven el control compartido de series y películas (pendientes, viendo, vistas). Sin login. Backend mínimo en Supabase. Catálogo desde TMDB, con carga manual cuando no aparece un título.

## 2. Stack

Vite, React, TypeScript strict, Tailwind CSS, lucide-react, react-router-dom (`HashRouter`), supabase-js, zod, Vitest, Testing Library, ESLint con `eslint-plugin-boundaries`, Prettier.

## 3. Comandos

```bash
npm run dev         # servidor de desarrollo
npm run build       # build de producción (dist/)
npm run preview     # previsualizar el build
npm run test        # Vitest
npm run lint        # ESLint (incluye reglas de capas)
npm run typecheck   # tsc --noEmit
```

Antes de dar una tarea por terminada deben pasar `test`, `lint`, `typecheck` y `build`.

## 4. Arquitectura: reglas obligatorias

Capas: `domain`, `application`, `infrastructure`, `presentation`, `composition`.

| Capa | Puede importar | No puede importar |
|---|---|---|
| domain | nada del proyecto | todo lo demás, React, supabase-js, fetch, localStorage |
| application | domain | infrastructure, presentation, librerías de UI o red |
| infrastructure | application, domain | presentation |
| presentation | application, domain | **infrastructure** |
| composition | todas | |

Reglas prácticas:
- La lógica de negocio vive en `domain` (reglas puras) y `application` (casos de uso). Los componentes React no contienen reglas de negocio.
- Toda dependencia externa (Supabase, TMDB, localStorage, reloj, ids) se accede mediante un **puerto** definido en `application/ports`.
- Los casos de uso reciben sus puertos por constructor. Nada de singletons globales ni imports directos de adaptadores.
- Los datos externos (filas de Supabase, respuestas de TMDB) se validan con zod en `infrastructure` y se mapean a entidades de dominio. Las entidades de dominio no conocen el formato externo.
- Las entidades son inmutables; las operaciones devuelven copias nuevas.
- La única capa que conoce adaptadores y UI a la vez es `composition`.
- Si una regla del lint bloquea tu cambio, corrige el diseño; no desactives la regla.

## 5. Convenciones de código

- Código, nombres de archivos, identificadores y commits en **inglés**. Textos visibles en la interfaz en **español**.
- Archivos en `kebab-case`; componentes React en `PascalCase`; funciones y variables en `camelCase`.
- Sin `any`. Sin `// @ts-ignore`. Tipos explícitos en las fronteras entre capas.
- Funciones pequeñas, una responsabilidad. Preferir composición sobre herencia.
- Errores de dominio tipados (`ValidationError`, `DuplicateItemError`); la presentación los traduce a mensajes.
- Sin dependencias nuevas sin justificarlas en `MEMORY.md` (tabla de decisiones).
- Comentarios solo para explicar el porqué, no el qué.

## 6. Reglas de interfaz

- Estilo minimalista y moderno: fondo neutro, un único color de acento, bordes finos, esquinas redondeadas, transiciones sutiles, mucho espacio en blanco.
- **Prohibido el uso de emojis** en la UI, el código, los commits y la documentación. Solo iconos de `lucide-react`.
- Mobile-first: 2 columnas en móvil, 4 a 6 en escritorio. Áreas táctiles de al menos 44 px.
- Modo claro y oscuro según `prefers-color-scheme`.
- Tipografía Inter, empaquetada localmente.
- Accesibilidad: elementos interactivos con foco visible, `aria-label` en botones de solo icono, contraste suficiente.
- Estados vacíos: icono grande y una línea de texto, sin ilustraciones.
- Atribución de TMDB visible en el pie de página.

## 7. Seguridad

- Usar únicamente la clave `anon` de Supabase en el frontend. **Nunca** la `service_role`.
- Ningún secreto en el repositorio. Variables de entorno: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_TMDB_API_KEY`. Mantener `.env.example` sin valores reales y `.env.local` en `.gitignore`.
- La protección de datos descansa en RLS por cabecera `x-space-id` y en un ID de espacio aleatorio de 24+ caracteres generado con `crypto.getRandomValues`. Es seguridad por URL secreta, no autenticación: no almacenar datos sensibles.
- No registrar el ID del espacio en consola ni enviarlo a terceros.

## 8. Flujo de trabajo

1. Lee `MEMORY.md` y localiza la fase activa en `PLAN.md`.
2. Trabaja **una fase a la vez**, en orden. No adelantes tareas de fases posteriores.
3. Para cada tarea: escribe primero el test cuando sea dominio o aplicación, implementa, refactoriza.
4. Al cerrar la fase: ejecuta `test`, `lint`, `typecheck` y `build`; verifica el criterio "Listo cuando" de la fase.
5. Haz un commit por tarea coherente o por fase (ver sección 10).
6. Actualiza `MEMORY.md`: marca la fase, registra decisiones nuevas, problemas encontrados y la siguiente acción.
7. Informa a la persona de forma breve: qué se completó, qué falta y si necesitas algo de su parte.

## 9. Testing

- `domain`: tests unitarios puros, cobertura >= 95 %.
- `application`: tests con fakes en memoria de `src/testing/`; sin red ni almacenamiento real.
- `infrastructure`: tests de mappers con datos de ejemplo y de adaptadores con cliente o `fetch` simulado.
- `presentation`: tests de los componentes y flujos principales con Testing Library (añadir, mover de estado, búsqueda sin resultados que lleva a carga manual).
- No dependas de servicios reales en los tests automáticos.

## 10. Git

- Rama principal: `main`; trabajo en ramas `feat/<fase>-<tema>` cuando sea posible.
- Commits con formato Conventional Commits en inglés: `feat(domain): add item status transitions`.
- No subir `dist/`, `.env.local` ni `node_modules/`.

## 11. Cuándo detenerte y preguntar

Pregunta a la persona antes de continuar si:
- Falta un dato que solo ella puede dar (nombre del repo, credenciales, ejecutar SQL en Supabase, activar Pages).
- Una decisión cambia el alcance, la arquitectura o añade un servicio externo.
- Necesitas una dependencia no prevista en el plan.
- Un requisito del plan entra en conflicto con otro.

En cualquier otro caso, toma la decisión más simple que respete estas reglas y regístrala en `MEMORY.md`.

## 12. Definición de hecho

Una tarea está hecha cuando: cumple su criterio de la fase, tiene tests donde corresponde, pasa `test`, `lint`, `typecheck` y `build`, respeta las reglas de capas, no introduce emojis ni secretos, y `MEMORY.md` está actualizado.

## 13. Prohibido

- Importar `infrastructure` desde `presentation`, `application` o `domain`.
- Poner lógica de negocio dentro de componentes React.
- Usar la `service_role` de Supabase en el cliente.
- Añadir login, cuentas o un backend propio sin aprobación explícita.
- Usar emojis.
- Desactivar reglas de lint o `strict` para que algo compile.
- Reproducir pósters o textos de TMDB sin la atribución requerida.