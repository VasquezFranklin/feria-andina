# Instrucciones para GitHub Copilot · Feria Andina

Seguí las mismas reglas definidas en `AGENTS.md` para todo el repositorio:

## Estructura y stack
- `web/`: frontend en TypeScript estricto (`strict: true`) con Vitest para tests.
- `api/`: backend en Node.js / TypeScript.
- Comandos en `web/`: `npm test` (Vitest) y `npm run typecheck` (`tsc --noEmit`).

## Convenciones de código
- Tipá explícitamente parámetros, interfaces y retornos. No uses `any` ni `@ts-ignore` / `@ts-nocheck`.
- Preferí funciones puras, cortas y con validación temprana de entradas inválidas lanzando `Error` con mensajes claros.
- Creá tests unitarios con Vitest (`describe`, `it`, `expect`) en archivos `*.test.ts` junto al módulo correspondiente.
- Mantené nombres de dominio y mensajes en español.
- Hacé commits pequeños y descriptivos.

## Restricciones
- Nunca generes ni commitees secretos, credenciales o archivos `.env`.
- No agregues dependencias externas innecesarias.
- No asumas que los tests pasan: verificá siempre ejecutando `npm test` y `npm run typecheck`.
