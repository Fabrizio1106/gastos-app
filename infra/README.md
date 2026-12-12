# infra/

Todo lo necesario para levantar el sistema fuera del código de la app: Docker Compose,
configuración de Nginx (proxy inverso) y scripts de despliegue para el servidor on-premise y AWS.

## ¿Dónde están los archivos de Compose?

- **Desarrollo:** `compose.yaml` vive en la **raíz** del repo por comodidad: `docker compose up -d`
  funciona directamente desde la raíz, sin `-f`, y lee el `.env` de la raíz.
- **Producción** (servidor on-premise y AWS): sus archivos de Compose irán en esta carpeta `infra/`
  y se invocarán explícitamente, p. ej. `docker compose -f infra/compose.prod.yaml up -d`.
