# 0001 — Docker Engine nativo en WSL2 en vez de Docker Desktop

- **Estado:** Aceptada
- **Fecha:** 2026-12-12
- **Paso del roadmap:** 0.1

## Contexto
El entorno de desarrollo es Windows 11 + WSL2 (Ubuntu 24.04). Para correr PostgreSQL y, más adelante,
la app completa en contenedores necesitamos un motor de Docker accesible desde la terminal de WSL.
El objetivo del proyecto es didáctico: entender qué pasa "debajo" (daemon, socket, grupos de Linux),
y el servidor on-premise (Fase 5) será un Linux sin interfaz gráfica, donde Docker Desktop no existe.

**Evidencia del entorno** (verificada el 2026-12-12 en WSL2):

| Comando | Resultado | Qué demuestra |
|---|---|---|
| `cat /etc/wsl.conf` | `[boot]` · `systemd=true` | WSL está configurado para arrancar con systemd |
| `ps -p 1 -o comm=` | `systemd` | El proceso PID 1 (el primero del sistema) es systemd |
| `systemctl is-active docker` | `active` | systemd gestiona el daemon de Docker y está corriendo |

## Decisión
Instalar **Docker Engine nativo** dentro de Ubuntu (WSL2) desde el repositorio oficial de Docker
(`docker-ce`, `docker-ce-cli`, `containerd.io`, plugins `buildx` y `compose`), y agregar al usuario
al grupo `docker` para usarlo sin `sudo`.

## Alternativas consideradas
- **Docker Desktop con integración WSL2:** instalación sencilla y GUI, pero agrega una VM propia,
  consumo extra de memoria, licencia con restricciones para empresas y oculta cómo funciona el daemon.
  Además, no se parece a lo que tendremos en un servidor real.
- **Podman (rootless por defecto):** más seguro de base, pero su compatibilidad con Docker Compose y
  la documentación del ecosistema añaden fricción innecesaria para un primer contacto con contenedores.
- **Docker rootless desde el inicio:** mejor aislamiento, pero más pasos de configuración y casos
  límite (puertos < 1024, redes) que distraen en la Fase 0.

## Consecuencias
- ✅ El entorno de desarrollo se parece al del servidor: mismos comandos, mismo daemon (`dockerd`),
  mismo socket `/var/run/docker.sock`.
- ✅ Menos consumo de recursos que Docker Desktop y sin dependencias de licencia.
- ⚠️ **Pertenecer al grupo `docker` equivale a tener root** en la máquina: quien puede hablar con el
  socket puede lanzar un contenedor que monte `/` del host y modificar cualquier archivo.
  **Aceptado en desarrollo** (máquina personal, un solo usuario).
- 🔜 En el servidor de la **Fase 5** se evaluará **Docker rootless** (o no agregar usuarios al grupo
  `docker`) para reducir este riesgo; esa evaluación tendrá su propio ADR.
- ⚠️ El daemon debe arrancar dentro de WSL (systemd habilitado en `/etc/wsl.conf`); no hay GUI que lo gestione.
