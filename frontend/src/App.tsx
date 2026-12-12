import { useEffect, useState } from 'react'

// Forma de la respuesta de GET /health en el backend (backend/app/main.py).
type Health = {
  api: string
  db: string
}

// Los tres estados posibles de la página.
type Status =
  | { kind: 'loading' }
  | { kind: 'ok'; health: Health }
  | { kind: 'error'; message: string }

function App() {
  const [status, setStatus] = useState<Status>({ kind: 'loading' })

  useEffect(() => {
    // AbortController: si el componente se desmonta antes de que llegue la
    // respuesta, cancelamos la petición y no tocamos el estado.
    const controller = new AbortController()

    async function load() {
      try {
        const res = await fetch('/api/health', { signal: controller.signal })
        // Ojo: con la BD caída el backend responde 503 PERO con JSON válido
        // ({ api: "ok", db: "error" }). Por eso no tratamos !res.ok como fallo:
        // intentamos leer el JSON y solo si no se puede, es un error.
        const body: unknown = await res.json()
        if (!isHealth(body)) {
          throw new Error(`Respuesta inesperada (HTTP ${res.status})`)
        }
        setStatus({ kind: 'ok', health: body })
      } catch (err) {
        if (controller.signal.aborted) return
        // fetch lanza TypeError cuando no hay conexión (API apagada, red caída).
        // res.json() lanza SyntaxError si el proxy devuelve HTML/texto (p. ej. 502).
        const message =
          err instanceof TypeError || err instanceof SyntaxError
            ? 'No se pudo contactar con la API. ¿Está corriendo en http://localhost:8000?'
            : err instanceof Error
              ? err.message
              : 'Error desconocido'
        setStatus({ kind: 'error', message })
      }
    }

    load()
    return () => controller.abort()
  }, [])

  return (
    <main className="p-8 font-sans">
      <h1 className="text-xl font-bold">gastos-app</h1>
      <p className="mt-4" role="status">
        {status.kind === 'loading' && 'cargando…'}
        {status.kind === 'ok' &&
          `API: ${status.health.api} · DB: ${status.health.db}`}
        {status.kind === 'error' && (
          <span className="text-red-600">{status.message}</span>
        )}
      </p>
    </main>
  )
}

// Validación mínima en tiempo de ejecución: TypeScript no comprueba nada
// de lo que llega por la red, solo lo que escribimos nosotros.
function isHealth(value: unknown): value is Health {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Health).api === 'string' &&
    typeof (value as Health).db === 'string'
  )
}

export default App
