# AGENTS.md — Guía de Trabajo para Agentes y Desarrollo en CodeBridge

## Contexto del Proyecto
- **Proyecto:** CodeBridge (plataforma educativa de microaprendizaje de lógica, fundamentos conceptuales y depuración guiada por MichiCode).
- **Alcance actual:** Entrega Unidad 3 (MVP v2 en modalidad individual: Java 21/24 + Spring Boot 4.2.0 + Spring Security JWT/RBAC + PostgreSQL 16 + MongoDB 7.0 en Docker Compose + React/TypeScript/Vite/Tailwind).
- **Arquitectura Backend (`cl.codebridge.backend`):**
  - `controller`: exposición de endpoints REST, validación de entrada (`@Valid`) y autorización por rol (`@PreAuthorize`). No contiene lógica de negocio ni acceso directo a repositorios.
  - `service`: reglas de negocio, verificación de propiedad por usuario autenticado, actualización de avance, borrado lógico/restauración y resiliencia ante indisponibilidad de MongoDB.
  - `repository`: interfaces Spring Data JPA (`PostgreSQL`) y Spring Data MongoDB (`TrazaInteraccionRepository`).
  - `model`: entidades JPA relacionales (`Usuario` con herencia `JOINED` → `Estudiante` / `Docente`, `Curso`, `Inscripcion`, `Fundamento`, `NotaEstudiante`) con auditoría y borrado lógico.
  - `document`: documentos NoSQL en MongoDB (`TrazaInteraccion`).
  - `dto`: Java `record` inmutables (`*RequestDTO`, `*ResponseDTO`, `AuthRequest`, `AuthResponse`, `RegisterRequest`) para desacoplar la API de las entidades.
  - `security`: filtro JWT (`JwtAuthenticationFilter`), proveedor de tokens (`JwtService`) y configuración stateless (`SecurityConfig`).
  - `validation`: anotaciones y validadores Bean Validation personalizados (`@CorreoInstitucionalValido`).
  - `exception` y `config`: manejo global de errores (`ProblemDetail` RFC 7807), CORS, OpenAPI/Swagger y sembrado inicial idempotente (`DataInitializer`).
- **Arquitectura Frontend (`frontend/src`):** Vistas, servicios HTTP y componentes modulares en React + TypeScript.

## Convenciones de Nombres y Diseño
- **Clases y paquetes:** `PascalCase` para clases/interfaces/DTOs; `camelCase` para métodos y variables; paquetes en minúsculas bajo `cl.codebridge.backend.*`.
- **DTOs:** Nunca exponer entidades JPA directamente en respuestas HTTP; usar `*RequestDTO` y `*ResponseDTO`.
- **Borrado lógico:** Usar flags `eliminado` y `fechaEliminacion` en entidades principales en lugar de `DELETE` físico en cascada.
- **Perfiles de entorno:** `dev` (desarrollo local), `test` (pruebas automatizadas) y `prod` (sin secretos por defecto ni semillas automáticas).

## Reglas Operativas y Restricciones
1. **Respetar estrictamente la separación de capas:** Los controladores solo delegan en interfaces `*Service`; los servicios encapsulan la lógica y transacciones (`@Transactional`).
2. **Seguridad y control de acceso:** Todo endpoint privado exige JWT válido (`Authorization: Bearer <token>`) y validación de rol (`ESTUDIANTE` / `DOCENTE`) más validación de propietario en el servicio (`403 Forbidden` si un estudiante intenta operar sobre recursos ajenos).
3. **Tolerancia a fallos NoSQL:** El registro de trazas en MongoDB no debe interrumpir el flujo principal ni derribar la aplicación si MongoDB no está disponible.
4. **No versionar secretos ni artefactos compilados:** Nunca incluir contraseñas reales, claves `JWT_SECRET` de producción, ni carpetas `target/` o `node_modules/`.
5. **Pruebas y cobertura:** Toda lógica nueva en `service` o `validation` debe acompañarse de pruebas unitarias con JUnit 5 y Mockito (`*Test.java`), manteniendo la cobertura de `cl.codebridge.backend.service` en **$\ge 50\%$** en JaCoCo.
6. **Commits convencionales:** Registrar cambios en Git usando mensajes claros (`feat(unidad3): ...`, `test(unidad3): ...`, `docs(unidad3): ...`, `fix(unidad3): ...`).