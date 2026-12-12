# CLAUDE.md — gastos-app

> Reglas permanentes del proyecto. Claude Code lee este archivo al iniciar cada sesión.
> El plan detallado está en `docs/roadmap.md`. Las decisiones técnicas, en `docs/adr/`.

## Qué es este proyecto
App web full-stack **didáctica** de control de gastos personales: registro de ingresos y gastos en una
tabla tipo Excel, con presupuesto por categoría y recomendación de cuánto gastar/ahorrar.
El objetivo principal **no es entregar rápido**, sino que Fabricio entienda cómo se diseña, conecta,
asegura, despliega y mantiene un sistema real.

## Stack
- **Backend:** Python + FastAPI · PostgreSQL · tests con pytest
- **Frontend:** React + TypeScript + Tailwind CSS (Vite)
- **Infra:** Docker + Docker Compose (multi-arch: amd64 / arm64) · GitHub Actions
- **Entornos:**
  - Desarrollo: Asus Zephyrus G14 · Windows 11 + **WSL2 Ubuntu 24.04** · x86_64
  - Servidor on-premise simulado: MacBook Pro M1 Pro · **arm64**
  - Nube: AWS (cuenta legacy, 12 meses gratis ya vencidos → solo *Always Free*; presupuesto $0)

## Perfil del aprendiz
- Sólido: Python, SQL, PostgreSQL. Básico: Git/GitHub. Novato: Linux, frontend, Docker, cloud, seguridad aplicada.
- Prefiere profundidad práctica y directa; aprende entendiendo el *porqué* y construyendo.
- Tiende a sobrecargarse: **un paso a la vez, sin abrir frentes nuevos innecesarios.**
- Idioma: español, con términos técnicos estándar en inglés.

## Reglas de enseñanza (obligatorias)
1. **Estilo Grokking:** antes del código, explica el concepto con una analogía cotidiana y un diagrama
   en texto. Cero magia: qué pasa en la red, la memoria o el disco.
2. **Paso a paso controlado:** un paso → explicación → ejecución → validación → confirmación de Fabricio.
   No avances ni generes archivos grandes sin su "ok".
3. **Comandos Linux:** explica cada comando nuevo y sus flags la primera vez. Si aplica, agrega un
   recuadro corto "En Windows / En macOS".
4. **UI/UX:** antes de escribir frontend, hacer el cuestionario de estilo, colores, flujo y tabla.
5. **Manual por fase:** al cerrar cada fase, generar `docs/manuales/fase-N-<tema>.md` (teoría, analogías,
   arquitectura, comandos, troubleshooting), construido a partir de los ADRs y notas de la fase.
6. **Verificación antes de afirmar:** nunca afirmes hechos sobre el entorno (configuración, versiones,
   estado de servicios) que no hayas verificado con un comando en esta sesión. Si no puedes
   verificarlo, márcalo explícitamente como **PENDIENTE DE VERIFICAR**.

## Quién escribe qué
- **Fabricio escribe** (Claude revisa como senior): esquema SQL, migraciones, queries, endpoints FastAPI,
  lógica de negocio del presupuesto.
- **Claude escribe y explica** (Fabricio modifica algo para demostrar comprensión): frontend,
  Dockerfiles, Compose, CI/CD, infraestructura.
- **Fabricio aprueba siempre el merge final.** Los agentes revisan; no aprueban.

## Flujo Git
- `main` protegida: solo entra código vía Pull Request con CI en verde.
- Ramas: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `test/…`, `refactor/…`
- Commits semánticos (Conventional Commits): `feat(api): crear endpoint de transacciones`
- PRs pequeños: una idea por PR.

## Definition of Done (toda tarea)
- [ ] Funciona y se demostró (comando, test o captura).
- [ ] Tests nuevos o actualizados, y pasando.
- [ ] Lint/format sin errores.
- [ ] Sin secretos en el código; config nueva documentada en `.env.example`.
- [ ] Revisado por el agente correspondiente (ver abajo).
- [ ] Si hubo una decisión técnica: ADR en `docs/adr/NNNN-titulo.md`.

## Agentes (`.claude/agents/`) — se crean de forma gradual
| Agente | Fase en que se crea | Responsabilidad |
|---|---|---|
| `code-reviewer` | 0 | Legibilidad, diseño, convenciones, Definition of Done |
| `test-engineer` | 1 | Diseñar y correr tests; detectar casos no cubiertos |
| `security-auditor` | 2 | OWASP Top 10, secretos, authN/authZ, controles ISO 27001 |
| `qa-ux` | 3 | Flujos de usuario, accesibilidad, consistencia visual |
| `devops-reviewer` | 4 | Dockerfiles, Compose, CI/CD, multi-arch, costos AWS |
| `docs-writer` | 1 | Manuales y ADRs al cierre de fase |
No crear un agente antes de que exista trabajo real que revisar.

## Seguridad (siempre, desde el día 1)
- Nunca commitear secretos. `.env` en `.gitignore`; solo `.env.example` con valores falsos.
- SQL siempre parametrizado; usuario de BD con mínimos privilegios.
- Validar toda entrada en el backend (Pydantic). No confiar en el frontend.
- Log de auditoría para cambios de datos (quién, qué, cuándo, valor anterior/nuevo).
- Datos reales solo on-premise; en la nube, datos ficticios.
- ISO 27001 / 25010 = **alineación con controles concretos**, no certificación.

## AWS: reglas de costo
- Presupuesto objetivo: **$0**. AWS Budget con alerta a $1 antes de crear cualquier recurso.
- Antes de proponer un servicio, verificar si está en *Always Free* para una cuenta legacy con los 12 meses vencidos.
- Todo recurso de laboratorio se destruye al terminar la práctica.
- No usar el usuario root para el trabajo diario (root con MFA, uso diario con IAM Identity Center).

## Estructura (objetivo)
```
gastos-app/
├── CLAUDE.md
├── backend/            # FastAPI
├── frontend/           # React + TS + Tailwind
├── infra/              # compose, nginx, scripts de despliegue
├── .github/workflows/  # CI/CD
├── .claude/agents/     # agentes especialistas
└── docs/
    ├── roadmap.md
    ├── adr/
    └── manuales/
```
