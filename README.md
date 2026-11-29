# CodeBridge — Monorepo (Unidad 2)

Plataforma full-stack de apoyo al aprendizaje de programación y depuración con explicaciones guiadas por **MichiCode**, diferenciando flujos de **Estudiante** y **Docente**.

## Stack Tecnológico
- **Backend:** Java 21/24, Spring Boot 4.2.0, Spring Data JPA, Bean Validation, SpringDoc OpenAPI (Swagger UI).
- **Base de Datos:** PostgreSQL 16 (ejecutada en contenedor Docker).
- **Frontend:** React, TypeScript, Vite y Tailwind CSS.

## Puesta en Marcha Local
1. **Base de datos (Docker):** Levantar PostgreSQL 16 en `localhost:5433` con la base `codebridge_db`.
2. **Variables de entorno (opcional):** Definir `DB_USERNAME` y `DB_PASSWORD` si difieren de los valores locales por defecto.
3. **Backend:** Ejecutar `./mvnw spring-boot:run` dentro de `backend/` (expone la API en `http://localhost:8081` y Swagger UI en `http://localhost:8081/swagger-ui.html`).
4. **Frontend:** Ejecutar `npm install` y `npm run dev` dentro de `frontend/` (interfaz web en `http://localhost:8443`).