# AGENTS.md — Guía de Trabajo para Agentes y Desarrollo en CodeBridge

## Contexto del Proyecto
- **Proyecto:** CodeBridge (plataforma educativa de microaprendizaje de lógica, fundamentos conceptuales y depuración guiada por MichiCode).
- **Alcance actual:** Entrega Unidad 2 (MVP v1 en modalidad individual: backend Java/Spring Boot 4 + PostgreSQL 16 en Docker + frontend React/Vite/Tailwind).
- **Arquitectura:** Separación por capas en el backend (`controller`, `service`, `repository`, `model`, `dto`, `exception`, `config`) y vistas/servicios modulares en el frontend (`src/views`, `src/services`, `src/components`).

## Reglas Operativas
1. No mezclar alcance de Unidad 3 (Spring Security/JWT, MongoDB, herencia avanzada, JaCoCo) dentro de los entregables de Unidad 2 salvo que se solicite explícitamente.
2. Mantener DTOs de entrada/salida (`RequestDTO` / `ResponseDTO`) y validaciones Bean Validation en endpoints REST; usar `ProblemDetail` para respuestas de error.
3. No versionar credenciales ni secretos reales; utilizar variables de entorno (`DB_USERNAME`, `DB_PASSWORD`, etc.).
4. Respetar la estética visual existente en React y verificar que no queden errores de compilación/TypeScript antes de cerrar un paso.
5. Usar commits convencionales (`feat:`, `fix:`, `docs:`, `chore:`) al registrar avances en Git.