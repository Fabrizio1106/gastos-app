# 0002 — Agente code-reviewer de solo lectura por instrucción

- **Estado:** Aceptada
- **Fecha:** 2026-12-12
- **Paso del roadmap:** 0.8

## Contexto
El agente `code-reviewer` (`.claude/agents/code-reviewer.md`) debe revisar sin modificar nada.
Para hacer su trabajo necesita `Bash`: comandos git de solo lectura, `gh pr view/diff/checks`,
ruff, pytest, `npm run lint` y `npm run build`.

El problema es que Bash es una puerta a todo el sistema operativo. Según la documentación oficial de
Claude Code, consultada el 2026-12-12:

| Fuente | Qué dice (cita textual) |
|---|---|
| [sub-agents](https://code.claude.com/docs/en/sub-agents) | Con `tools: Read, Grep, Glob, Bash`: *"The subagent can still change files through Bash."* |
| [sub-agents](https://code.claude.com/docs/en/sub-agents) | *"A `disallowedTools` entry with a specifier, such as `Bash(git push *)`, still removes the whole tool from the subagent, not only the matching commands. To keep Bash and block specific commands, add a Bash deny rule [...] to `permissions.deny` in your settings. The rule applies to the main conversation and to subagents."* |
| [permissions](https://code.claude.com/docs/en/permissions) | *"Bash permission patterns that try to constrain command arguments are fragile."* Por ejemplo, `Bash(rm *)` no detiene `/bin/rm -rf build/` ni `bash -c 'rm -rf build/'`. |
| [permissions](https://code.claude.com/docs/en/permissions) | *"For filesystem and network enforcement that doesn't depend on the command text, use sandboxing."* |

Conclusión: el frontmatter del agente **no permite** limitar Bash a comandos concretos.

## Decisión
El agente es **de solo lectura por instrucción**:

1. `tools: Read, Grep, Glob, Bash`. Es una lista de permitidas, así que el agente **no recibe** `Edit` ni `Write`.
2. Su prompt enumera los comandos de Bash permitidos y los prohibidos. Lo que no está en la lista, no
   lo ejecuta: lo anota en "No verificado".
3. Hereda los permisos de la sesión principal (`permissionMode` y reglas).
4. Defensa en profundidad fuera del agente: `main` protegida, CI obligatorio y merge aprobado
   siempre por Fabricio.

**Mitigación técnica, en un PR posterior:** reglas `permissions.deny` en `.claude/settings.json`
para los comandos de escritura más probables (`git commit`, `git push`, `rm`, `sed -i`, etc.).
Es el mecanismo que la documentación recomienda para bloquear comandos concretos.

## Alternativas consideradas
- **Restringir Bash por comando en el frontmatter (`tools: Bash(git log *)`):** la documentación no
  lo contempla en `tools`. Con `disallowedTools`, un patrón así quita Bash entero. Descartada.
- **Quitar Bash por completo:** el agente sería de solo lectura de verdad, pero no podría correr lint ni
  tests, y tampoco ver el diff de git. Perdería la mitad de su valor. Descartada.
- **Hook `PreToolUse` con una lista de comandos permitidos:** descartada por ahora. Hay que escribir y
  mantener un script, y los hooks del frontmatter no se ejecutan hasta que la carpeta del proyecto se
  marca como confiable. Además, comparte la limitación de fondo de las reglas: filtra el *texto* del
  comando, así que la advertencia de fragilidad aplica igual. La propia documentación lo admite en su
  ejemplo: *"The hook lets other writes through"*.
- **Sandboxing (aislamiento a nivel de sistema operativo):** es la única opción que la documentación
  presenta como independiente del texto del comando. Se pospone: abre un frente nuevo (configuración del
  sandbox en WSL2) que no es necesario en la Fase 0.

## Consecuencias
- ✅ El agente puede verificar de verdad (lint, tests, build) sin tener herramientas de edición.
- ⚠️ **El "solo lectura" de Bash depende del prompt, no de una barrera técnica.** Un error del modelo o
  una *prompt injection* dentro de un diff podría llevarlo a ejecutar un comando de escritura.
  **Aceptado en Fase 0:** repositorio personal, un solo usuario, `main` protegida y merge manual.
- ⚠️ Las reglas `deny` del PR posterior **reducen el riesgo pero no lo eliminan**, porque son patrones
  de texto y se pueden esquivar.
- ⚠️ Las verificaciones escriben en disco. Efectos aceptados: solo artefactos ignorados por
  `.gitignore` (`dist/`, `*.tsbuildinfo`, cachés de pytest y ruff). Por eso el agente usa
  `uv run --locked`: si `uv.lock` está desfasado, falla en vez de reescribirlo.
- 🔜 Si el agente pasa a revisar código de terceros (contenido no confiable), se reevalúa el sandboxing
  en un ADR nuevo.
