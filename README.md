# Plataforma de Eventos

Temática: plataforma para una veterinaria, donde los dueños de mascotas pueden reservar turnos de atención (baño, corte, vacunas, consultas) según el cupo disponible, y consultar el historial de servicios realizados a su mascota.

## Tecnologías
Node.js, Express, MongoDB (Mongoose), dotenv, ESM, bcrypt, validator, jsonwebtoken, cookie-parser, passport, passport-local, passport-jwt

## Instalación
```bash
npm install
```

## Variables de entorno
Copia `.env.example` a `.env` y completa los valores:
```
PORT
NODE_ENV
MONGO_URL
JWT_SECRET
JWT_EXPIRES_IN
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor |
| `NODE_ENV` | `development` o `production`. En `production` la cookie se marca como `secure` |
| `MONGO_URL` | URL de conexión a MongoDB Atlas |
| `JWT_SECRET` | Clave secreta para firmar y verificar el JWT (la usan el controller y la estrategia `current`) |
| `JWT_EXPIRES_IN` | Duración del JWT (por ejemplo `1h`) |

## Cómo ejecutar
```bash
npm run dev   # modo desarrollo
npm start     # modo producción
```

## Estructura de carpetas
```
proyecto-backend2/
├── src/
│   ├── app.js                      # configura Express e inicializa Passport
│   ├── server.js                   # levanta el servidor
│   ├── config/
│   │   ├── env.config.js
│   │   ├── db.config.js
│   │   └── passport.config.js      # estrategias 'register', 'login' y 'current'
│   ├── controllers/
│   │   ├── events.controller.js
│   │   ├── sessions.controller.js  # genera el JWT y setea la cookie
│   │   └── users.controller.js
│   ├── dao/
│   │   ├── events.dao.js
│   │   └── users.dao.js
│   ├── middlewares/
│   │   ├── auth.middleware.js      # middleware de JWT de la Pre-entrega 3 (/current ahora usa Passport)
│   │   └── middleware.js           # errorHandler
│   ├── models/
│   │   ├── Event.js
│   │   └── User.js
│   ├── repositories/
│   │   ├── events.repository.js
│   │   └── users.repository.js
│   ├── routes/
│   │   ├── events.router.js
│   │   ├── sessions.router.js      # rutas delegan en passport.authenticate(...)
│   │   └── users.router.js
│   ├── services/
│   │   ├── events.service.js
│   │   ├── sessions.service.js
│   │   └── users.service.js
│   └── utils/
│       ├── hash.js                 # hashPassword, comparedPassword
│       ├── jwt.js                  # generateToken, verifyToken
│       └── createdError.js         # createdError(message, status)
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Modelo de usuario
| Campo | Tipo | Detalle |
|---|---|---|
| first_name | String | obligatorio |
| last_name | String | obligatorio |
| email | String | obligatorio, único |
| password | String | obligatorio, se guarda hasheada con bcrypt |
| role | String | `user`, `organizer` o `admin`, por defecto `user` |

## Modelo de evento
| Campo | Tipo | Detalle |
|---|---|---|
| title | String | obligatorio |
| description | String | obligatorio |
| capacity | Number | obligatorio |
| location | String | obligatorio |
| date | Date | obligatorio |

## Manejo de errores
El middleware `errorHandler` (`src/middlewares/middleware.js`) captura los errores de las rutas y responde en JSON con el status correspondiente.

Para lanzar errores con status propio se usa el helper `createdError(message, status)` (`src/utils/createdError.js`), que crea un `Error` con la propiedad `.status`.

Los errores que lanza el service dentro de una estrategia de Passport se pasan con `done(error)` y terminan en el `errorHandler`, por lo que las respuestas (400, 401, 409) se mantienen.

## Rutas disponibles

| Método | Ruta | Descripción | Autenticación |
|---|---|---|---|
| GET | `/api/health` | Estado del servidor | No |
| GET | `/api/events` | Lista todos los eventos | No |
| POST | `/api/events/create` | Crea un evento | No |
| GET | `/api/users` | Ruta de usuarios (en desarrollo, todavía sin conectar a la capa de servicio) | No |
| POST | `/api/sessions/register` | Registro seguro de usuarios | Estrategia `register` de Passport |
| POST | `/api/sessions/login` | Inicia sesión y guarda el JWT en una cookie | Estrategia `login` de Passport |
| GET | `/api/sessions/current` | Devuelve el usuario autenticado | Estrategia `current` de Passport (cookie) |
| POST | `/api/sessions/logout` | Cierra sesión y elimina la cookie | No (no pasa por Passport) |

## Eventos (Pre-entrega 1)

Flujo por capas: ruta → controlador → servicio → repositorio → DAO → modelo.

### GET /api/events
Devuelve todos los eventos.

Response 200:
```json
{
  "status": "success",
  "payload": [
    {
      "_id": "665f2a...",
      "title": "Jornada de vacunación antirrábica",
      "description": "Vacunación para perros y gatos, con cupo limitado",
      "capacity": 15,
      "location": "Veterinaria, sede San Miguel",
      "date": "2026-12-20T10:00:00.000Z"
    }
  ]
}
```

Response 404 (todavía no hay eventos creados):
```json
{ "status": "error", "message": "Hasta el momento no hay ningún evento creado" }
```

### POST /api/events/create
Crea un evento. Todos los campos son obligatorios.

Request:
```json
{
  "title": "Jornada de vacunación antirrábica",
  "description": "Vacunación para perros y gatos, con cupo limitado",
  "capacity": 15,
  "location": "Veterinaria, sede San Miguel",
  "date": "2026-12-20T10:00:00.000Z"
}
```

Response 201:
```json
{
  "status": "success",
  "payload": {
    "_id": "665f2a...",
    "title": "Jornada de vacunación antirrábica",
    "description": "Vacunación para perros y gatos, con cupo limitado",
    "capacity": 15,
    "location": "Veterinaria, sede San Miguel",
    "date": "2026-12-20T10:00:00.000Z"
  }
}
```

Response 400 (falta algún campo):
```json
{ "status": "error", "message": "Todos los campos son obligatorios" }
```

## Registro seguro de usuarios (Pre-entrega 2)

**Endpoint:** `POST /api/sessions/register`

Crea un usuario. Valida los campos obligatorios, normaliza el email, rechaza duplicados y guarda la contraseña hasheada. El `role` enviado en el body se ignora.

### Dependencias agregadas
- `bcrypt`
- `validator`

Request:
```json
{
  "first_name": "Ana",
  "last_name": "Pérez",
  "email": "ana@mail.com",
  "password": "Secreta123"
}
```

Response 201:
```json
{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "first_name": "Ana",
    "last_name": "Pérez",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

Response 400 (campos faltantes, email inválido o contraseña corta), por ejemplo:
```json
{ "status": "error", "message": "Email invalido" }
```

Response 409 (email duplicado):
```json
{ "status": "error", "message": "Este email ya existe" }
```

## Autenticación con JWT y cookies (Pre-entrega 3)

### Dependencias agregadas
- `jsonwebtoken`
- `cookie-parser`

### Cómo funciona
1. En el login se validan las credenciales y se genera un JWT con el payload `{ id, email, role }`, firmado con `JWT_SECRET` y con la expiración de `JWT_EXPIRES_IN`.
2. El token se guarda en la cookie `currentUser` con estas opciones:
   - `httpOnly: true` (JavaScript del navegador no puede leerla)
   - `sameSite: "lax"`
   - `maxAge: 3600000` (1 hora)
   - `secure: true` solo cuando `NODE_ENV` es `production`
3. En `/api/sessions/current` se lee la cookie, se verifica el JWT y se deja el usuario en `req.user`. Desde la Pre-entrega 4 esto lo hace la estrategia `current` de Passport.
4. El logout elimina la cookie.

El `password` nunca se incluye en el JWT ni en ninguna respuesta.

### POST /api/sessions/login
Valida las credenciales y, si son correctas, setea la cookie `currentUser`.

Request:
```json
{ "email": "ana@mail.com", "password": "Secreta123" }
```

Response 200 (además setea la cookie `currentUser`):
```json
{ "status": "success", "message": "Login correcto" }
```

Response 400 (falta email o contraseña):
```json
{ "status": "error", "message": "Es obligatorio el email y la contraseña" }
```

Response 401 (email inexistente o contraseña incorrecta, con el mismo mensaje para no revelar cuál falló):
```json
{ "status": "error", "message": "Credenciales inválidas" }
```

### GET /api/sessions/current
Devuelve los datos del usuario autenticado. Requiere la cookie `currentUser` (el cliente la envía automáticamente después del login).

Response 200:
```json
{
  "status": "success",
  "payload": { "id": "665f2a...", "email": "ana@mail.com", "role": "user" }
}
```

Response 401:
- Sin cookie, token manipulado o expirado: responde Passport directamente con el texto `Unauthorized`.
- Token válido pero el usuario ya no existe en la base:
```json
{ "status": "error", "message": "Sesión inválida, volvé a ingresar" }
```

### POST /api/sessions/logout
Elimina la cookie `currentUser`.

Response 200:
```json
{ "status": "success", "message": "Sesión cerrada" }
```

## Autenticación centralizada con Passport.js (Pre-entrega 4)

Se refactorizó la autenticación para que pase por estrategias de Passport. **El contrato externo de la API no cambia**: las rutas y sus respuestas son las mismas que en la Pre-entrega 3. Lo que cambia es la organización interna.

### Dependencias agregadas
- `passport`
- `passport-local`
- `passport-jwt`

### Integración
- Passport se inicializa en `src/app.js` (`startPassport()` y `app.use(passport.initialize())`).
- Todas las estrategias viven en `src/config/passport.config.js`, no en `app.js`.
- Las rutas delegan en `passport.authenticate(...)` con `{ session: false }`, porque la sesión se maneja con JWT en cookie y no con sesiones del servidor.
- Las estrategias **usan** la capa de servicio (`SessionsService`), no la reemplazan: la lógica de negocio sigue en el service y la estrategia lo llama.

Flujo: ruta → `passport.authenticate` → estrategia → service → repository → DAO → modelo. El resultado queda en `req.user` y lo toma el controller.

### Estrategias implementadas

| Estrategia | Tipo | Qué hace |
|---|---|---|
| `register` | `passport-local` | Toma `email` y `password` del body (más `first_name` y `last_name` con `passReqToCallback`) y llama a `SessionsService.register`, que valida, normaliza el email, chequea duplicados, hashea con bcrypt y asigna el rol por defecto. Deja el usuario creado en `req.user`. |
| `login` | `passport-local` | Llama a `SessionsService.login`, que valida las credenciales. Si son correctas, deja `{ id, email, role }` en `req.user`. La estrategia **no** genera el token. |
| `current` | `passport-jwt` | Lee el JWT de la cookie `currentUser`, lo verifica con `JWT_SECRET` y busca el usuario en la base con el `id` del token. Deja `{ id, email, role }` en `req.user`. |

Convención: éxito con `done(null, user)` y error con `done(error)`, que termina en el `errorHandler`.

### Responsabilidades
- **Estrategia:** autentica y deja el usuario en `req.user`.
- **Controller:** genera el JWT (`generateToken(req.user)`) y setea la cookie `currentUser` con `httpOnly: true`. Passport **no** genera el token.
- **Service:** reglas de negocio (validaciones, duplicados, hash, comparación de contraseña).
- **Repository y DAO:** acceso a datos.

### Logout
`POST /api/sessions/logout` solo elimina la cookie `currentUser`. No pasa por Passport.

### Preparado para providers externos
`passport.config.js` está estructurado para sumar nuevas estrategias (Google, GitHub, etc.) con un `passport.use("nombre", new Strategy(...))` adicional dentro de `startPassport()`, **sin tocar `app.js`**. Cada estrategia nueva puede reutilizar el mismo `SessionsService` y el mismo flujo del controller para generar el JWT y la cookie.

## Pruebas realizadas en Postman (puerto 8080)

### Pre-entrega 1: arquitectura por capas
- `GET /api/health`: 200, `{ "status": "ok", "message": "Servidor activo" }`.
- `GET /api/events` sin eventos creados: 404 `"Hasta el momento no hay ningún evento creado"`.
- `POST /api/events/create` con todos los campos: 201 y el evento queda guardado en MongoDB.
- `POST /api/events/create` con campos faltantes: 400 `"Todos los campos son obligatorios"`.
- `GET /api/events` con eventos creados: 200 con la lista.
- Conexión a MongoDB Atlas al levantar el servidor.

### Pre-entrega 2: registro
- Registro exitoso: 201, email normalizado, role `"user"`, sin `password` en la respuesta.
- Email duplicado (con mayúsculas y espacios): 409.
- Role enviado en el body: ignorado.
- Campos faltantes, email inválido y contraseña corta: 400.
- Contraseña hasheada en MongoDB (`$2b$...`).

### Pre-entrega 3: login y sesión
- Registro, login, `/current` y logout: el flujo completo funciona.
- Login correcto: 200 y cookie `currentUser` en la respuesta (HttpOnly, SameSite=Lax).
- Login con email inexistente: 401 `"Credenciales inválidas"`.
- Login con contraseña incorrecta: 401 `"Credenciales inválidas"`.
- Login sin email o sin contraseña: 400.
- `/current` con la cookie: 200 con `{ id, email, role }`.
- `/current` sin cookie: 401.
- `/current` con token manipulado: 401.
- `/current` después del logout: 401.

### Pre-entrega 4: Passport.js
Se repitió el flujo con las estrategias de Passport:
- Registro (estrategia `register`): 201, con `id`, `first_name`, `last_name`, `email` y `role: "user"`, sin `password`.
- Login (estrategia `login`): 200 `"Login correcto"` y cookie `currentUser`; el controller genera el JWT.
- `/current` (estrategia `current`): 200 con `{ id, email, role }`, sin `password`.
- Logout: 200 `"Sesión cerrada"`.
- `/current` después del logout: 401.