# Roadmap — gastos-app

> Estrategia: **esqueleto andante (walking skeleton)**. Primero un "Hola mundo" que recorre todo el
> sistema (React → FastAPI → PostgreSQL, en Docker, con CI). Después, cada fase agrega profundidad
> a algo que ya funciona. Ningún paso avanza sin confirmación de Fabricio.

Estado: ⬜ pendiente · 🟨 en curso · ✅ hecho

---

## Fase 0 — Entorno, Git y esqueleto andante 🟨
| Paso | Qué | Hecho cuando… |
|---|---|---|
| 0.1 ✅ | Inventario e instalación de herramientas base (git, Docker, Python/uv, Node) en WSL | Todas responden `--version` |
| 0.2 ✅ | Linux esencial: sistema de archivos, permisos, paquetes (apt) | Fabricio navega y explica `ls -la` |
| 0.3 ✅ | Git + GitHub: identidad, llave SSH, repo, `.gitignore`, protección de `main` | Primer PR mergeado |
| 0.4 ✅ | Estructura del monorepo + `CLAUDE.md` + `docs/` | Estructura en `main` |
| 0.5 ✅ | PostgreSQL en Docker Compose | `psql` conecta al contenedor |
| 0.6 ✅ | Esqueleto: FastAPI `/health` (consulta la BD) + página React que lo muestra | Navegador muestra "API ok · DB ok" |
| 0.7 ✅ | CI básico en GitHub Actions (lint + tests) | PR con check verde |
| 0.8 ✅ | Agente `code-reviewer` + flujo de PR con revisión | Un PR revisado por el agente |
| 0.9 | AWS seguro: MFA en root, AWS Budget $1, usuario IAM Identity Center | Alerta de budget activa |
| 0.10 | Manual Fase 0 | `docs/manuales/fase-0-entorno.md` |

## Fase 1 — Base de datos y API ⬜
- Modelo de datos: usuarios, categorías, transacciones, presupuestos, **audit_log**.
- Migraciones (Alembic), usuario de BD con mínimos privilegios, SQL parametrizado.
- CRUD de transacciones en FastAPI + validación Pydantic + tests (pytest).
- Lógica de presupuesto y recomendación de ahorro.
- Agentes: `test-engineer`, `docs-writer`.
- **Hito:** primer despliegue mínimo en la MacBook (`docker compose up`).
- Manual Fase 1.

## Fase 2 — Autenticación, RBAC y defensa ⬜
- Hashing de contraseñas (Argon2/bcrypt), sesiones vs JWT (con ADR), refresh tokens, cookies seguras.
- Roles (RBAC) y protección de rutas en el backend.
- OWASP Top 10 aplicado: inyección, broken access control, rate limiting, CORS, headers de seguridad.
- Controles ISO 27001: logging, autenticación segura, criptografía, gestión de secretos.
- Agente: `security-auditor`.
- Manual Fase 2.

## Fase 3 — UI/UX y frontend ⬜
- **Cuestionario previo** de estilo, colores, flujo y comportamiento de la tabla.
- React + TS + Tailwind; tabla editable (decidir entre librería y desarrollo propio con un ADR).
- Login, rutas protegidas, edición de celdas, filtros, borrado y feedback de guardado.
- Agente: `qa-ux`.
- Manual Fase 3.

## Fase 4 — Docker de producción ⬜
- Dockerfiles multi-stage, usuario no-root, imágenes mínimas.
- Builds multi-arquitectura (`docker buildx`: amd64 + arm64).
- Compose de producción vs desarrollo; healthchecks; volúmenes.
- Agente: `devops-reviewer`.
- Manual Fase 4.

## Fase 5 — Servidor on-premise (MacBook Pro M1 Pro) ⬜
- Estructura de servidor, usuarios y permisos; evaluar una VM Ubuntu (UTM/OrbStack) para imitar un servidor real.
- Proxy inverso (Nginx o Caddy), certificados TLS locales, acceso desde la LAN.
- Acceso remoto seguro desde fuera de casa con VPN (Tailscale/WireGuard), **sin abrir puertos**.
- Energía y suspensión de la Mac como servidor 24/7.
- Manual Fase 5.

## Fase 6 — Nube (AWS) + CD ⬜
- Redes (VPC, Security Groups), IAM con mínimos privilegios, cómo escalaría en una empresa.
- CD desde GitHub Actions con OIDC (sin llaves de larga duración).
- **Decisión pendiente (ADR):** la cuenta ya no tiene los 12 meses gratis. Opciones a evaluar:
  - A) Serverless *Always Free* (Lambda + CloudFront) y una BD que encaje en $0.
  - B) Laboratorio EC2 por horas con IaC, que se destruye al terminar (costo de centavos, con aprobación previa).
  - C) Diseño completo documentado + práctica local (por ejemplo, LocalStack).
- Manual Fase 6.

## Fase 7 — Auditoría, backups y mantenimiento ⬜
- Ethical hacking básico contra la propia app (OWASP ZAP, escaneo de dependencias e imágenes).
- Backups de PostgreSQL y prueba de restauración.
- Plan de mantenimiento: actualizaciones, rotación de secretos, monitoreo.
- Manual Fase 7.

---

## Decisiones pendientes
- Regla de recomendación de gasto/ahorro (por ejemplo, 50/30/20 o presupuesto por categoría) → Fase 1.
- ~~Docker Desktop (integración WSL) vs Docker Engine nativo en Ubuntu → Paso 0.1.~~ ✅ Resuelta: Docker Engine nativo ([ADR 0001](adr/0001-docker-engine-nativo.md)).
- Arquitectura AWS a $0 → Fase 6.
