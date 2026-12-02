# AGENTS.md · Feria Andina (Cardón Software)

## Proyecto y estructura
Repositorio del proyecto **Feria Andina**, organizado en dos carpetas principales:
- `web/`: aplicación frontend en TypeScript.
- `api/`: servicios backend en Node.js / TypeScript.

## Stack
- **Lenguaje:** TypeScript (`strict: true`).
- **Runtime / Gestor de paquetes:** Node.js y npm.
- **Testing:** Vitest.

## Comandos
Ejecutar desde `web/` (o con `--prefix web`):
- `npm test` — corre la suite de tests con Vitest (`vitest run`).
- `npm run typecheck` — verifica tipos con `tsc --noEmit`.

## Convenciones
- Escribir código en TypeScript estricto; tipar parámetros y valores de retorno explícitamente.
- Usar funciones puras y pequeñas siempre que sea posible, validando entradas inválidas con `Error` y mensajes claros.
- Ubicar los tests junto al archivo probado usando el sufijo `*.test.ts` (ej. `archivo.test.ts`).
- Mantener los nombres de archivos, símbolos y mensajes de dominio en español de forma consistente.
- Hacer commits chicos, enfocados y con mensajes claros (ej. `feat: ...`, `chore: ...`, `docs: ...`).
- En backend (`api/`), usar siempre consultas SQL parametrizadas y seleccionar solo las columnas necesarias (evitar `SELECT *`), validando entradas con respuestas `{ error }` sin exponer trazas internas.
- En frontend (`web/`), usar hooks tipados de Redux (`useAppDispatch`, `useAppSelector`), CSS Modules tipados sin `any` y `key` estables por ID de dominio.

## Lo que la IA NO debe hacer
- **No** incluir credenciales, tokens, claves ni archivos `.env` en el repositorio.
- **No** usar `any`, `@ts-ignore` ni `@ts-nocheck` para silenciar errores de tipos.
- **No** instalar dependencias nuevas sin justificación ni modificar configuración global sin pedirlo.
- **No** hacer `git push` ni interactuar con repositorios remotos sin autorización explícita.
- **No** dar por válidos tests o compilaciones sin haberlos ejecutado y verificado su salida.
