---
name: verify
description: Verifica que un proyecto Angular compile y pase lint y tests. Úsala siempre antes de dar un cambio por terminado y antes de cada commit.
---

# Verificar

## 1. Descubrir comandos
Lee los `scripts` de `package.json` y la sección "Comandos" de CLAUDE.md. No inventes scripts que no existen.

## 2. Ejecutar en orden
1. **Build de producción**: `npm run build` (o `npx ng build --configuration production`). Revisa también los warnings de budgets y de dependencias CommonJS.
2. **Lint**: `npm run lint`, si existe.
3. **Tests**: `npm test -- --watch=false` (o el comando del runner del proyecto: Vitest, Karma o Jest), si hay tests.
4. **SSR** (si el proyecto usa `@angular/ssr`): confirma que el build generó la carpeta `server/` y que no hay errores tipo `window is not defined` o `document is not defined`.

## 3. Si algo falla
- **Error causado por el cambio actual**: corrígelo y vuelve a ejecutar desde el paso que falló.
- **Error que ya existía** (el archivo no fue tocado en este cambio; compruébalo con `git diff --name-only`): **no lo arregles por tu cuenta**, repórtalo.
- **Prohibido** hacer pasar la verificación con atajos: desactivar reglas de lint, `// @ts-ignore`, `any`, `eslint-disable`, saltar tests (`.skip`, `xit`) o subir budgets, salvo que yo lo apruebe.

## 4. Reporte
| Paso | Resultado | Notas |
|------|-----------|-------|
| Build | ✅/❌ | tamaño inicial, warnings |
| Lint | ✅/❌/— | |
| Tests | ✅/❌/— | pasados / fallidos |
| SSR | ✅/❌/— | |
