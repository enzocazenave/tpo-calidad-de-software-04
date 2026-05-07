# DocTurnos

> Plataforma SaaS para la gestión integral de turnos médicos online.
>
> Trabajo Práctico Obligatorio — **Calidad de Software** — UADE.

## Información académica

| | |
|---|---|
| **Materia** | Calidad de Software |
| **Universidad** | UADE |
| **Grupo** | G04 |
| **Docente** | Dra. Ing. Maria Roxana Martinez |

**Integrantes**

| Apellido y Nombre | Legajo |
|---|---|
| Billinghurst, Santiago Felipe | 1155689 |
| Cazenave, Enzo | 1153319 |
| Estarli, Juana | 1159610 |
| Garcia, Lautaro | 1153775 |
| Hay, Ramiro Eugenio | 1157968 |

## Tabla de contenidos

1. [Sobre el proyecto](#sobre-el-proyecto)
2. [Tecnologías](#tecnologías)
3. [Estructura del repositorio](#estructura-del-repositorio)
4. [Modelo de datos](#modelo-de-datos)
5. [Requisitos previos](#requisitos-previos)
6. [Instalación y ejecución local](#instalación-y-ejecución-local)
7. [Credenciales demo](#credenciales-demo)
8. [Endpoints de la API](#endpoints-de-la-api)
9. [Suite de tests](#suite-de-tests)
10. [Pipeline de CI/CD en Railway](#pipeline-de-cicd-en-railway)
11. [Scripts disponibles](#scripts-disponibles)
12. [Variables de entorno](#variables-de-entorno)
13. [Troubleshooting](#troubleshooting)

## Sobre el proyecto

**DocTurnos** es la plataforma ficticia elegida para materializar la Parte I del TPO. Es un sistema fullstack que permite a clínicas y consultorios gestionar turnos médicos online, con dos roles bien diferenciados:

- **Paciente**: se registra, consulta médicos y especialidades, reserva turnos y cancela los propios.
- **Administrador**: gestiona el catálogo de médicos (CRUD) y supervisa todos los turnos del sistema.

Como el TPO trata sobre **calidad de software**, el repositorio no es solo el producto sino también:

- una suite de **tests automatizados** que cubre el backend (unitarios + integración HTTP),
- un **pipeline de CI/CD** en Railway que ejecuta los tests con cobertura antes de cada deploy y bloquea el despliegue si algún test falla.

## Tecnologías

**Frontend**
- React 18 + Vite
- React Router DOM
- TailwindCSS
- Axios

**Backend**
- Node.js 18+ y Express
- Prisma ORM sobre SQLite (dev) / Postgres en Railway
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs` para hash de passwords

**Testing y calidad**
- Vitest 2 (test runner)
- Supertest (testing HTTP del Express app)
- `@vitest/coverage-v8` (cobertura de código)

**Infraestructura**
- Railway (Nixpacks builder) para CI/CD y hosting
- GitHub como origen del pipeline

## Estructura del repositorio

```
tpo-calidad-de-software/
├── client/                       # Frontend React + Vite
│   ├── src/
│   │   ├── components/           # Navbar, Card, Button, Input, Alert, ProtectedRoute
│   │   ├── context/              # AuthContext
│   │   ├── pages/                # Home, Login, Register, Doctors, Specialties,
│   │   │                         # Appointments, BookAppointment, Admin
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── index.css
│   ├── railway.json              # Config de deploy del frontend en Railway
│   └── package.json
│
├── server/                       # Backend Express + Prisma
│   ├── prisma/
│   │   ├── schema.prisma         # Modelos User / Doctor / Appointment
│   │   └── seed.js               # Datos demo (admin, pacientes, médicos)
│   ├── src/
│   │   ├── middleware/auth.js    # auth() y adminOnly()
│   │   ├── routes/
│   │   │   ├── auth.js           # /api/auth (register, login)
│   │   │   ├── doctors.js        # /api/doctors (CRUD)
│   │   │   ├── appointments.js   # /api/appointments (reserva, cancel)
│   │   │   └── specialties.js    # /api/specialties
│   │   ├── prisma.js             # Singleton del Prisma Client
│   │   ├── app.js                # createApp() — Express app sin listener
│   │   └── index.js              # Entry point: levanta el server
│   ├── tests/                    # Suite de tests (Vitest + Supertest)
│   │   ├── setup.js              # Setup global (env vars de test)
│   │   ├── helpers.js            # signToken, authHeader, etc.
│   │   ├── middleware/auth.test.js
│   │   └── routes/
│   │       ├── auth.test.js
│   │       ├── doctors.test.js
│   │       ├── appointments.test.js
│   │       └── specialties.test.js
│   ├── vitest.config.js          # Config de Vitest + cobertura v8
│   ├── railway.json              # Config de build/deploy del backend
│   └── package.json
│
├── k6-test.js                    # Script de pruebas de carga con K6
├── package.json                  # Scripts raíz (dev, test, seed)
├── pnpm-lock.yaml
└── README.md                     # Este archivo
```

## Modelo de datos

```
┌─────────────┐         ┌──────────────┐         ┌──────────┐
│    User     │ 1     N │ Appointment  │ N     1 │  Doctor  │
├─────────────┤◄────────┤──────────────┤────────►├──────────┤
│ id          │         │ id           │         │ id       │
│ name        │         │ userId  (FK) │         │ name     │
│ email (uq)  │         │ doctorId(FK) │         │ specialty│
│ password    │         │ date         │         │ createdAt│
│ role        │         │ status       │         └──────────┘
│ createdAt   │         │ createdAt    │
└─────────────┘         └──────────────┘
```

- `User.role`: `PATIENT` (por defecto) o `ADMIN`.
- `Appointment.status`: `SCHEDULED` (por defecto) o `CANCELLED`.
- Borrado en cascada: si se elimina un usuario o un médico, sus turnos asociados se borran automáticamente.

## Requisitos previos

- **Node.js** 18 o superior
- **npm** 9+ (incluido con Node 18+)
- **Git**

## Instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone https://github.com/enzocazenave/tpo-calidad-de-software.git
cd tpo-calidad-de-software
```

### 2. Instalar dependencias

```bash
npm run install:all
```

Este comando instala las dependencias de la raíz, del `server/` y del `client/`. El `postinstall` del server ejecuta `prisma generate` automáticamente para crear el cliente tipado de Prisma.

### 3. Configurar variables de entorno del backend

```bash
cp server/.env.example server/.env
```

El `.env.example` ya trae valores por defecto válidos para desarrollo (ver [Variables de entorno](#variables-de-entorno)).

### 4. Crear la base de datos SQLite y aplicar migraciones

```bash
npm --prefix server run prisma:migrate
```

### 5. Cargar datos de prueba

```bash
npm run seed
```

Esto crea el usuario admin, dos pacientes demo, tres médicos y algunos turnos iniciales.

### 6. Levantar el proyecto

```bash
npm run dev
```

Levanta backend y frontend en paralelo:

| Servicio | URL                    |
|----------|------------------------|
| Frontend | http://localhost:5173  |
| Backend  | http://localhost:4000  |

El frontend tiene configurado un proxy de Vite hacia `/api/*`, así que las llamadas HTTP se redirigen al backend de manera transparente.

## Credenciales demo

| Rol      | Email                  | Contraseña |
|----------|------------------------|------------|
| Admin    | admin@docturnos.com    | 123456     |
| Paciente | user@docturnos.com     | 123456     |
| Paciente | ana@docturnos.com      | 123456     |

## Endpoints de la API

| Método | Endpoint                          | Auth          | Descripción                            |
|--------|-----------------------------------|---------------|----------------------------------------|
| GET    | `/api/health`                     | público       | Health check (`{ ok: true }`)          |
| POST   | `/api/auth/register`              | público       | Registrar paciente (devuelve JWT)      |
| POST   | `/api/auth/login`                 | público       | Iniciar sesión (devuelve JWT)          |
| GET    | `/api/doctors`                    | público       | Listar médicos                         |
| GET    | `/api/doctors/:id`                | público       | Obtener un médico por id               |
| POST   | `/api/doctors`                    | admin         | Crear médico                           |
| PUT    | `/api/doctors/:id`                | admin         | Editar médico                          |
| DELETE | `/api/doctors/:id`                | admin         | Eliminar médico                        |
| GET    | `/api/specialties`                | público       | Listar especialidades únicas           |
| GET    | `/api/appointments`               | autenticado   | Listar turnos (todos si admin, propios si paciente) |
| GET    | `/api/appointments/all`           | admin         | Listar todos los turnos                |
| POST   | `/api/appointments`               | paciente      | Reservar turno                         |
| PATCH  | `/api/appointments/:id/cancel`    | autenticado   | Cancelar turno (propio o cualquiera si admin) |

Las rutas autenticadas esperan el header `Authorization: Bearer <token>` con el JWT emitido por `/api/auth/login` o `/api/auth/register`.

## Suite de tests

El backend cuenta con una suite de tests automatizados con **Vitest + Supertest**.

### Qué se testea

**Unitarios — middleware de autenticación**
- Token faltante → 401
- Header sin prefijo `Bearer` → 401
- Token inválido o firmado con otra secret → 401
- Token válido inyecta `req.user` y llama `next()`
- `adminOnly` permite admin / rechaza paciente / rechaza request sin user

**Integración HTTP — `routes/auth.js`**
- Validación de campos obligatorios en register y login
- Rechazo si el email ya está registrado
- Hash con `bcrypt` de la password (no se persiste en texto plano)
- Emisión correcta del JWT con id, role y name

**Integración HTTP — `routes/doctors.js`**
- Listado público sin auth
- 401 sin token al crear / editar / borrar
- 403 si el rol no es admin
- CRUD completo con admin
- 404 al editar o borrar un id inexistente

**Integración HTTP — `routes/appointments.js`**
- Paciente solo ve sus turnos; admin ve todos (filtro por `userId` o `where: {}`)
- 403 si un admin intenta reservar un turno
- 404 si el médico de la reserva no existe
- Creación con `status: SCHEDULED` y `userId` del request
- 403 si un paciente intenta cancelar un turno ajeno
- Admin puede cancelar turnos de cualquiera

**Integración HTTP — `routes/specialties.js`**
- Especialidades retornadas únicas y ordenadas alfabéticamente
- `/api/health` responde sin auth

### Estrategia de mocking

Los tests **no tocan una base real**. El cliente de Prisma (`src/prisma.js`) se mockea con `vi.mock` para que cada caso pueda controlar exactamente qué devuelve la DB. Esto los hace:

- **rápidos** (la suite completa corre en menos de 1s),
- **deterministas** (no dependen de estado previo),
- **aptos para CI** (no requieren orquestar un Postgres en el pipeline).

### Cómo correr los tests

```bash
# Desde la raíz del repo
npm test                   # corre la suite una vez
npm run test:coverage      # corre la suite con reporte de cobertura

# O directamente desde server/
cd server
npm test
npm run test:watch         # modo watch durante desarrollo
npm run test:coverage
```

### Cobertura actual

```
File              | % Stmts | % Branch | % Funcs | % Lines
------------------|---------|----------|---------|--------
All files         |  98.19  |  90.16   |   75    |  98.19
 src/middleware   |   100   |   100    |   100   |   100
  auth.js         |   100   |   100    |   100   |   100
 src/routes       |   100   |  89.13   |   100   |   100
  appointments.js |   100   |  94.44   |   100   |   100
  auth.js         |   100   |  86.66   |   100   |   100
  doctors.js      |   100   |  81.81   |   100   |   100
  specialties.js  |   100   |   100    |   100   |   100
```

El reporte HTML detallado se genera en `server/coverage/index.html` luego de correr `npm run test:coverage`.

### Pruebas de carga (K6)

Adicionalmente, en la raíz del repositorio se incluye [`k6-test.js`](k6-test.js), un script de [K6](https://k6.io/) para evaluar el rendimiento de la API bajo concurrencia. Se ejecuta con:

```bash
k6 run k6-test.js
```

## Pipeline de CI/CD en Railway

El proyecto está hosteado en Railway con dos servicios independientes (backend y frontend), cada uno con su propio `railway.json`. El flujo es:

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  git commit  │────►│   git push   │────►│   Railway    │────►│   Build      │
│  (developer) │     │   origin/main│     │   detecta    │     │   (Nixpacks) │
└──────────────┘     └──────────────┘     └──────────────┘     └──────┬───────┘
                                                                       │
                                                                       ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Producción │◄────│    Deploy    │◄────│ Tests verdes │◄────│ npm run      │
│   (live)     │     │  startCommand│     │   exit 0     │     │ test:coverage│
└──────────────┘     └──────────────┘     └──────────────┘     └──────┬───────┘
                                                  ▲                    │
                                                  │ exit ≠ 0           │
                                                  │                    ▼
                                          ┌──────────────────────────────────┐
                                          │  Build falla → deploy abortado   │
                                          │  Versión anterior sigue en aire  │
                                          └──────────────────────────────────┘
```

### Configuración del backend

[`server/railway.json`](server/railway.json):

```json
{
  "$schema": "https://railway.com/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npm install --include=dev && npm run test:coverage"
  },
  "deploy": {
    "startCommand": "npx prisma migrate deploy && node prisma/seed.js && node src/index.js"
  }
}
```

**Build phase**

1. **`npm install --include=dev`** — instala dependencias incluyendo las de desarrollo (Vitest, Supertest, coverage). El `postinstall` ejecuta `prisma generate` automáticamente.
2. **`npm run test:coverage`** — corre la suite completa con cobertura.
   - Si los **45 tests pasan** (`exit code 0`), el build avanza a la deploy phase.
   - Si **falla cualquier assertion** (`exit code ≠ 0`), Railway aborta el build, no toca producción y deja el log accesible desde el dashboard.

**Deploy phase** (solo si los tests pasaron)

1. **`prisma migrate deploy`** — aplica migraciones pendientes en la base de Railway.
2. **`node prisma/seed.js`** — semilla idempotente de datos demo.
3. **`node src/index.js`** — arranca el servidor Express.

### Configuración del frontend

[`client/railway.json`](client/railway.json):

```json
{
  "$schema": "https://railway.com/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npm install --include=dev && npm run build"
  },
  "deploy": {
    "startCommand": "npx --yes serve -s dist -l 3000"
  }
}
```

Compila Vite en `dist/` y sirve los assets estáticos con `serve`.

### Cómo ver el resultado de un deploy

**Desde el dashboard de Railway**
1. Entrar al proyecto → servicio (backend o frontend).
2. Pestaña **Deployments** → cliquear el deploy.
3. Tab **Build Logs**: salida completa de Vitest con tests verdes/rojos y la tabla de cobertura.
4. Tab **Deploy Logs**: salida del runtime una vez deployado.

**Desde la CLI de Railway**

```bash
brew install railway          # primera vez
railway login
railway link                  # asociar proyecto

railway logs --build          # logs del build (incluye tests)
railway logs --deployment     # logs del runtime
```

### Bloqueo automático de un deploy roto

Si por error se mergea a `main` un cambio que rompe los tests, el flujo es:

1. Railway detecta el push y arranca el build.
2. `npm run test:coverage` falla → exit code 1.
3. Railway marca el deploy como **Failed**.
4. **La versión anterior sigue corriendo sin interrupción.**
5. El log queda guardado en el dashboard para diagnóstico.

Esto cumple con dos objetivos del plan de calidad del TPO:
- **Defect Removal Effectiveness > 90%**: los bugs detectados en CI nunca llegan a producción.
- **Disponibilidad ≥ 99,5%**: un commit roto no produce downtime; la imagen anterior se mantiene activa.

## Scripts disponibles

### Raíz del repo

| Comando                  | Descripción                                          |
|--------------------------|------------------------------------------------------|
| `npm run install:all`    | Instala dependencias de raíz, server y client        |
| `npm run dev`            | Levanta backend (4000) y frontend (5173) en paralelo |
| `npm run seed`           | Carga datos iniciales en la DB                       |
| `npm test`               | Ejecuta la suite de tests del backend                |
| `npm run test:coverage`  | Ejecuta los tests con reporte de cobertura           |

### `server/`

| Comando                  | Descripción                                          |
|--------------------------|------------------------------------------------------|
| `npm run dev`            | Levanta el server con Nodemon (recarga al cambio)    |
| `npm start`              | Migrate + seed + start (modo producción)             |
| `npm run seed`           | Corre el seed de la DB                               |
| `npm run prisma:migrate` | Crea / aplica migraciones (entorno de desarrollo)    |
| `npm run prisma:generate`| Genera el Prisma Client                              |
| `npm test`               | Vitest run (single pass)                             |
| `npm run test:watch`     | Vitest en modo watch                                 |
| `npm run test:coverage`  | Vitest run con cobertura v8 (text + html + lcov)     |

### `client/`

| Comando                  | Descripción                                          |
|--------------------------|------------------------------------------------------|
| `npm run dev`            | Vite dev server                                      |
| `npm run build`          | Build de producción a `dist/`                        |
| `npm run preview`        | Preview del build de producción                      |

## Variables de entorno

### `server/.env`

| Variable        | Default (dev)                       | Descripción                                  |
|-----------------|-------------------------------------|----------------------------------------------|
| `DATABASE_URL`  | `file:./prisma/dev.db`              | Conexión a la base. SQLite en dev, Postgres en Railway |
| `JWT_SECRET`    | `change-me-in-prod`                 | Secret para firmar/verificar JWTs            |
| `PORT`          | `4000`                              | Puerto del backend                           |

En Railway, estas variables se configuran desde **Project → Variables**. `DATABASE_URL` se inyecta automáticamente al linkear el plugin de Postgres.

## Troubleshooting

**`prisma generate` falla en `npm install`**

```bash
cd server
npx prisma generate
```

**Tests fallan localmente porque la DB tiene estado raro**

Los tests no usan la DB real (mockean Prisma), pero si tu `dev.db` quedó corrupta para `npm run dev`, regenerala:

```bash
rm server/prisma/dev.db
npm --prefix server run prisma:migrate
npm run seed
```

**Railway no instala las devDependencies y los tests no encuentran Vitest**

Verificá que el `buildCommand` del `railway.json` use `npm install --include=dev` (no `npm ci --omit=dev`). Railway respeta `NODE_ENV=production` y por defecto no instala devDependencies.

**Coverage muestra 0% en `prisma.js`**

Es esperado: `src/prisma.js` está mockeado en los tests, así que su código real nunca se ejecuta durante la suite. No representa un problema de calidad porque es un thin wrapper sobre `new PrismaClient()`.
