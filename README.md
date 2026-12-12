# CodeBridge — Monorepo (Unidad 3 / MVP v2)

Plataforma full-stack de apoyo al aprendizaje de programación y depuración con explicaciones guiadas por **MichiCode**, diferenciando flujos de **Estudiante** y **Docente**, con autenticación JWT, autorización por roles (RBAC) y doble persistencia relacional y documental.

## Stack Tecnológico
- **Backend:** Java 21/24, Spring Boot 4.2.0, Spring Security (JWT + BCrypt + `@PreAuthorize`), Spring Data JPA, Spring Data MongoDB, Bean Validation y SpringDoc OpenAPI (Swagger UI).
- **Bases de Datos:** PostgreSQL 16 (relacional, puerto `5433`) y MongoDB 7.0 (trazas de interacción, puerto `27017`), ejecutadas mediante Docker Compose.
- **Frontend:** React, TypeScript, Vite y Tailwind CSS (`http://localhost:8443`).
- **Pruebas y Cobertura:** JUnit 5, Mockito y reportes de cobertura con JaCoCo.

## Variables de Entorno
En los perfiles `dev` y `test` existen valores por defecto en `backend/src/main/resources/application.yml` para desarrollo local; en `prod` las credenciales deben configurarse mediante variables de entorno:

| Variable | Descripción | Valor por defecto (`dev`) |
| :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Perfil activo (`dev`, `test`, `prod`) | `dev` |
| `SERVER_PORT` | Puerto HTTP de la API | `8081` |
| `DB_HOST` | Host de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5433` |
| `DB_NAME` | Base de datos relacional | `codebridge_db` |
| `DB_USERNAME` | Usuario de PostgreSQL | `codebridge_user` |
| `DB_PASSWORD` | Contraseña de PostgreSQL | `codebridge_pass` |
| `MONGO_HOST` | Host de MongoDB | `localhost` |
| `MONGO_PORT` | Puerto de MongoDB | `27017` |
| `MONGO_DB` | Base de datos NoSQL de logs | `codebridge_logs` |
| `MONGO_USERNAME` | Usuario de MongoDB | `codebridge_mongo` |
| `MONGO_PASSWORD` | Contraseña de MongoDB | `codebridge_mongo_pass` |
| `JWT_SECRET` | Clave secreta para firmar tokens JWT | *(definir vía entorno en prod)* |
| `JWT_EXPIRATION_MS` | Expiración del token JWT en ms | `86400000` |
| `CORS_ALLOWED_ORIGINS` | Origen permitido para CORS | `http://localhost:8443` |

## Puesta en Marcha Local (< 5 minutos)
1. **Infraestructura (Docker Compose):** Desde la raíz del monorepo, levantar PostgreSQL 16 (`5433`) y MongoDB 7.0 (`27017`):
   ```powershell
   docker compose up -d