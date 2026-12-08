# Demo Munami Pets — Rtres Web Solutions

```yaml
agency_vault: /c/Users/RRamos/Agencia
client: rtres
project: demo-munami-pets
stack: angular-dotnet
```

## Contexto obligatorio (léelo antes de cambiar código)
1. `/c/Users/RRamos/Agencia/30-clientes/rtres/_cliente.md`: restricciones del cliente (tienen prioridad)
2. `/c/Users/RRamos/Agencia/30-clientes/rtres/proyectos/demo-munami-pets/_proyecto.md`
3. `/c/Users/RRamos/Agencia/30-clientes/rtres/proyectos/demo-munami-pets/estado.md`: en qué estamos
4. `/c/Users/RRamos/Agencia/30-clientes/rtres/proyectos/demo-munami-pets/tareas.md`: qué falta hacer
5. `/c/Users/RRamos/Agencia/20-estandares/stacks/angular-dotnet.md`

Lee a demanda: `/c/Users/RRamos/Agencia/20-estandares/_index.md` y `/c/Users/RRamos/Agencia/30-clientes/rtres/proyectos/demo-munami-pets/decisiones/`.
Reglas de escritura en el vault: `/c/Users/RRamos/Agencia/AGENTS.md`.

## Específico de este repo
<!-- Solo lo que NO está en el vault: lo propio del código. Completar. -->
- **Instalar:** `cd frontend && npm ci` (Node 24, ver `.nvmrc`)
- **Dev:** `npx ng serve --port 4300`
- **Tests:** `npx ng test --watch=false` (Vitest; correr antes de dar algo por terminado)
- **Lint/typecheck:** `npx ng build` (strict TS + templates estrictos)
- **Estructura:** prototipo de preventa solo frontend (Angular 22 zoneless + PWA, datos mock). `src/app/core/{models,data,services}` (recomendador puro en `services/nutrition.ts`), `shared/` (header, footer, popup de descuento, bolsa SVG), `features/{home,plan,catalogo,plato,checkout,cuenta,creditos}`. Fotos stand-in de Commons en `public/img` con `credits.json`. `noindex` en `index.html`.
- **Variables de entorno:** ver `.env.example` (los valores reales: ver `_proyecto.md` › Accesos y secretos)

## Al cerrar la sesión
Actualiza `estado.md` y agrega una entrada a `log.md` del proyecto en el vault (formato en `/c/Users/RRamos/Agencia/AGENTS.md` › Cierre de sesión).
