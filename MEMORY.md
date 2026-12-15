# MEMORY.md

Memoria viva del proyecto. El agente la **lee al empezar** cada sesión y la **actualiza al terminar** cada tarea o fase. Mantenerla corta, concreta y fechada.

## 1. Resumen del proyecto

Watchlist compartida para dos personas: series y películas en estados Pendiente, Viendo y Vista. App estática en GitHub Pages, sin login. Supabase como almacenamiento compartido, TMDB como catálogo, con carga manual cuando un título no aparece. Arquitectura limpia (domain, application, infrastructure, presentation, composition). Detalle completo en `PLAN.md`; reglas de trabajo en `AGENTS.md`.

## 2. Estado actual

**Fase activa:** completado (Fases 1 a 11 hechas)
**Última actualización:** 2026-12-15
**Próxima acción:** ejecutar `supabase/schema.sql` en Supabase, configurar secrets y activar GitHub Pages.

| Fase | Descripción | Estado |
|---|---|---|
| 0 | Prerrequisitos (persona) | [~] en curso |
| 1 | Scaffold y guardarraíles | [x] hecha |
| 2 | Dominio | [x] hecha |
| 3 | Aplicación | [x] hecha |
| 4 | Infraestructura Supabase | [x] hecha |
| 5 | Infraestructura TMDB, storage y composición | [x] hecha |
| 6 | Presentación base y onboarding | [x] hecha |
| 7 | Lista y gestión de estados | [x] hecha |
| 8 | Búsqueda y carga manual | [x] hecha |
| 9 | Progreso, valoraciones y notas | [x] hecha |
| 10 | Despliegue | [x] hecha |
| 11 | Pulido | [x] hecha |

Estados permitidos: `[ ] pendiente`, `[~] en curso`, `[x] hecha`, `[!] bloqueada`.

## 3. Datos del proyecto (completar en la Fase 0)

| Dato | Valor |
|---|---|
| Nombre del repositorio | `Peliserie` |
| Usuario de GitHub | `<USUARIO>` (pendiente) |
| URL pública esperada | `https://<USUARIO>.github.io/Peliserie/` |
| Proyecto Supabase creado | sí |
| `schema.sql` ejecutado en Supabase | no |
| API key de TMDB obtenida | sí |
| Secrets del repo configurados | no |
| Pages activado con fuente "GitHub Actions" | no |

No escribir aquí valores de claves ni URLs privadas; solo si existen o no.

## 4. Decisiones tomadas

| # | Decisión | Motivo |
|---|---|---|
| D1 | GitHub Pages con Vite y `HashRouter` | Hosting estático gratuito; el hash evita rutas rotas |
| D2 | Supabase en lugar de Firebase | Preferencia de la persona; Postgres con RLS |
| D3 | Sin login; acceso por ID de espacio secreto en enlace de invitación | Simplicidad; aceptable para una lista no sensible |
| D4 | RLS por cabecera `x-space-id` | Aísla espacios sin autenticación |
| D5 | Sincronización con Broadcast como aviso + refetch + refresco al enfocar | Los cambios en vivo de Postgres no pueden usar cabeceras personalizadas |
| D6 | Valoraciones por nombre de perfil guardado en `localStorage` | Sin login, "yo" y "pareja" no son identificables |
| D7 | Carga manual con `source = 'manual'` y `tmdb_id = null`; todo ítem es editable | El catálogo no siempre tiene el título |
| D8 | `id` de ítem generado en el cliente (uuid) | Los casos de uso no dependen del backend |
| D9 | zod solo en infraestructura para validar datos externos | Mantiene el dominio sin dependencias |
| D10 | Sin emojis; solo lucide-react | Requisito de estilo de la persona |
| D11 | Workflow `keepalive.yml` diario | Evitar pausa por inactividad del plan gratuito de Supabase (verificar política vigente) |
| D12 | Sin Supabase Storage en v1 | Póster por URL; subida de imágenes queda como mejora futura |

Para añadir una decisión: nueva fila con número consecutivo, fecha y motivo.

## 5. Pendiente de la persona

- [ ] Indicar el nombre del repositorio y el usuario de GitHub.
- [ ] Crear el proyecto de Supabase y compartir (de forma segura) la URL y la clave `anon`.
- [ ] Ejecutar `supabase/schema.sql` en el SQL Editor cuando el agente lo genere (Fase 4).
- [ ] Obtener la API key v3 de TMDB.
- [ ] Guardar los *secrets* en el repositorio de GitHub.
- [ ] Activar GitHub Pages con fuente "GitHub Actions" (Fase 10).

## 6. Preguntas abiertas

- Ninguna por ahora. Registrar aquí dudas que requieran respuesta de la persona, con fecha.

## 7. Notas técnicas y problemas conocidos

- TMDB exige mostrar su atribución; añadirla en el pie (Fase 11).
- La clave `anon` y la key de TMDB quedan visibles en el bundle; es esperado. La protección real está en RLS.
- El cliente de Supabase debe crearse con el `spaceId` ya conocido: la composición se hace después del onboarding (`createContainer(spaceId)`).
- Registrar aquí cualquier comportamiento inesperado, workaround o deuda técnica con fecha.

## 8. Glosario

- **Espacio:** conjunto de ítems compartido, identificado por un ID aleatorio.
- **Ítem:** película o serie con estado, progreso, valoraciones y notas.
- **Perfil:** nombre que cada persona elige en su dispositivo; se usa para sus valoraciones.
- **Puerto:** interfaz definida en `application` que la infraestructura implementa.
- **Caso de uso:** operación de negocio única, orquesta dominio y puertos.

## 9. Registro de sesiones

Formato: una entrada por sesión, la más reciente arriba.

```
### AAAA-MM-DD
- Hecho: ...
- Decisiones: ... (referencia D#)
- Problemas: ...
- Siguiente acción: ...
```

### Sesión inicial
- Hecho: plan, `AGENTS.md` y `MEMORY.md` creados.
- Siguiente acción: completar la Fase 0 y empezar la Fase 1.