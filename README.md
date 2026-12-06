# Plataforma de Eventos

Temática: plataforma para una veterinaria, donde los dueños de mascotas pueden reservar turnos de atención (baño, corte, vacunas, consultas) según el cupo disponible, y consultar el historial de servicios realizados a su mascota.

## Tecnologías
Node.js, Express, MongoDB (Mongoose), dotenv, ESM, bcrypt, validator, jsonwebtoken, cookie-parser, supertest (tests)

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
MONGO_URL_TEST
JWT_SECRET
JWT_EXPIRES_IN
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor |
| `NODE_ENV` | `development` o `production`. En `production` la cookie se marca como `secure` |
| `MONGO_URL` | URL de conexión a MongoDB Atlas |
| `MONGO_URL_TEST` | URL de una base de datos aparte, usada solo por los tests |
| `JWT_SECRET` | Clave secreta para firmar el JWT |
| `JWT_EXPIRES_IN` | Duración del JWT (por ejemplo `1h`) |

## Cómo ejecutar
```bash
npm run dev   # modo desarrollo
npm start     # modo producción
```

## Tests
Los tests del registro usan el test runner de Node y `supertest`. Corren contra una base de datos aparte (`MONGO_URL_TEST`) y la limpian al terminar.

```bash
npm test
```

Casos cubiertos (`test/register.test.js`):
- Registro exitoso: 201 y la respuesta no incluye el `password`.
- Email duplicado: 409.
- Email inválido: 400.

## Estructura de carpetas
```
proyecto-backend2/
├── src/
│   ├── app.js                      # configura Express
│   ├── server.js                   # levanta el servidor
│   ├── config/
│   │   ├── env.config.js
│   │   └── db.config.js
│   ├── controllers/
│   │   ├── events.controller.js
│   │   ├── sessions.controller.js
│   │   └── users.controller.js
│   ├── dao/
│   │   ├── events.dao.js
│   │   └── users.dao.js
│   ├── middlewares/
│   │   ├── auth.middleware.js      # autenticación con JWT desde la cookie
│   │   └── middleware.js           # errorHandler
│   ├── models/
│   │   ├── Event.js
│   │   └── User.js
│   ├── repositories/
│   │   ├── events.repository.js
│   │   └── users.repository.js
│   ├── routes/
│   │   ├── events.router.js
│   │   ├── sessions.router.js
│   │   └── users.router.js
│   ├── services/
│   │   ├── events.service.js
│   │   ├── sessions.service.js
│   │   └── users.service.js
│   └── utils/
│       ├── bcrypt.js               # hashPassword, comparedPassword
│       ├── jwt.js                  # generateToken, verifyToken
│       └── createdError.js         # createdError(message, status)
├── test/
│   └── register.test.js            # tests del registro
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

## Rutas disponibles

| Método | Ruta | Descripción | Autenticación |
|---|---|---|---|
| GET | `/api/health` | Estado del servidor | No |
| GET | `/api/events` | Lista todos los eventos | No |
| POST | `/api/events/create` | Crea un evento | No |
| GET | `/api/users` | Ruta de usuarios (en desarrollo, todavía sin conectar a la capa de servicio) | No |
| POST | `/api/sessions/register` | Registro seguro de usuarios | No |
| POST | `/api/sessions/login` | Inicia sesión y guarda el JWT en una cookie | No |
| GET | `/api/sessions/current` | Devuelve el usuario autenticado | Sí (cookie) |
| POST | `/api/sessions/logout` | Cierra sesión y elimina la cookie | No |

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
- `supertest` (desarrollo, para los tests)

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
3. En las rutas protegidas, el middleware `auth.middleware.js` lee la cookie, verifica el JWT y guarda el payload en `req.user`. Si no hay cookie o el token es inválido o expiró, responde 401.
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

Response 401 (sin cookie, token inválido o expirado):
```json
{ "status": "error", "message": "No autenticado" }
```

### POST /api/sessions/logout
Elimina la cookie `currentUser`.

Response 200:
```json
{ "status": "success", "message": "Sesión cerrada" }
```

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
- Tests automatizados con `npm test`: registro exitoso, email duplicado y email inválido.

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