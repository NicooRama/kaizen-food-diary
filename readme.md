# Mi diario alimenticio

Registro de comidas contra la dieta activa, hábitos, eventos (entrenos, peso, suplementos, digestión) y progreso. Implementa el diseño `Diario Alimenticio v2` de claude.ai/design.

## Stack

- **client/**: React 19 + Vite 8 + TypeScript, `@consus/react-ui` v5 + Tailwind 4, TanStack Query 5, React Router 7, Auth0 (`@auth0/auth0-react`), PWA.
- **server/**: Express + TypeScript, `@consus/node-core` (ApiController, validación Joi, logging), Mongoose 6, Auth0 JWT (`checkAuth0Jwt`). Tests de integración con Jest + supertest + mongodb-memory-server.

## Pantallas

| Ruta | Qué hace |
| --- | --- |
| `/hoy?fecha=YYYY-MM-DD` | Timeline del día: comidas sugeridas por la dieta (rotan por la que hace más que no se come), "Lo comí", cambiar opción, eventos, hábitos, observaciones con autoguardado, tip del plan |
| `/progreso` | Peso promedio semanal, recomendación (±kcal), semana con calorías por día, calendario de cumplimiento |
| `/dietas` | Dietas con objetivos, comidas y opciones, días de entrenamiento y notas. Autoguardado |
| `/platos` | Recetas por comida con foto (subida, de Google Imágenes o generada con IA a partir de sus ingredientes), ingredientes y totales |
| `/ingredientes` | Despensa: carga rápida («Nombre: kcal P C G»), pegar lista, FODMAP, foto (Google Imágenes vía SerpApi o generada con IA, `OPENAI_IMAGE_MODEL`) y macros estimados con IA (OpenAI, `OPENAI_API_KEY`; sin clave usa Open Food Facts) |

Una cuenta nueva puede cargar el plan de ejemplo «Volumen low FODMAP» (52 ingredientes, 18 platos, 2 dietas) desde Hoy.

## Desarrollo

```bash
npm install            # instala server y client
# server/.env: MONGO_URI apunta a mongodb://localhost:27017/diario-alimenticio
# client/.env.local: VITE_AUTH0_* (ver client/.env.example)
npm run dev            # server en :8091 + client en http://localhost:5173/food-diary/
npm test               # tests de integración del server
```

### Auth0

Cliente y server usan el mismo tenant: el SPA (`VITE_AUTH0_CLIENT_ID`) pide un token con `audience = AUTH0_AUDIENCE`, y el server lo valida con `checkAuth0Jwt`. `req.user._id` es el `sub` del token y todos los documentos se guardan con ese `userId`.

En la app de Auth0 hay que permitir `http://localhost:5173/food-diary/hoy` (callback), `http://localhost:5173/food-diary/` (logout) y `http://localhost:5173` (web origins), más los equivalentes del dominio de producción.

## API

Toda la app se sirve bajo `/food-diary/` (la `base` de Vite y `config.basePath` del server); la API va bajo `/food-diary/api`, autenticada:

- `GET/POST/PATCH/DELETE /foods` (+ `POST /foods/bulk`), `/dishes`, `/diets`
- `POST /entries`, `PUT/DELETE /entries/:id` — registrar una comida del plan reemplaza la de ese día; `extra` se acumula
- `POST/PATCH/DELETE /events`, `GET /events/weights`
- `PATCH /days/:date` — nota, hábitos y cambios de opción, campo por campo
- `GET /diary?from=&to=` — comidas, eventos y días del rango
- `GET/PATCH /profile` — peso inicial/objetivo y dieta activa
- `POST /seed/sample-plan` — plan de ejemplo (solo en cuenta vacía)

## Producción

`npm run build:all && npm start` (el server sirve `client/dist`), o Docker: copiar `.env.production.example` a `.env.production` y `npm run deploy:docker`.

Deploy en el server (como stockear): `npm run deploy:remote -- <password>` entra por SSH a `consus@192.168.1.38`, hace `git pull origin master` en `~/Projects/food-diary` y corre `npm run deploy:docker` ahí. También acepta `SSH_PASSWORD=<password>` y nombres de servicio (`app`) para redeployar solo esos.
