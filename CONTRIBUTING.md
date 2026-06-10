# Guía de contribución

Cómo trabajamos con el repo de DocTurnos: ramas, versiones y commits. La idea es que
todos sigamos la misma convención y que el CI (GitHub Actions) pueda validar cada cambio.

## Ramas

Usamos un esquema tipo GitFlow pero recortado:

- `main`: lo que está estable y se puede desplegar. Es lo que va a producción.
- `develop`: donde juntamos las funcionalidades antes de armar un release.
- `feature/*`: una rama por tarea o requerimiento, por ejemplo `feature/rf03-cancelacion-turnos`. Sale de `develop` y vuelve por Pull Request.
- `hotfix/*`: para arreglos urgentes en producción. Sale de `main` y se reintegra a `main` y a `develop`.

Flujo normal de trabajo:

1. `git checkout -b feature/mi-tarea develop`
2. Trabajar y commitear con mensajes que se entiendan.
3. Abrir el PR contra `develop`.
4. El merge necesita que alguien revise y que el CI pase en verde.
5. Cuando hay un release, `develop` se mergea a `main` y se le pone un tag.

## Versiones

Versionado semántico (`MAJOR.MINOR.PATCH`). Cada release estable de `main` lleva su tag:

- `MAJOR`: rompe compatibilidad de la API.
- `MINOR`: suma funcionalidad sin romper lo anterior.
- `PATCH`: arregla bugs sin cambiar comportamiento.

```bash
git tag -a v1.0.0 -m "Release inicial"
```

## Algunas reglas del repo

- Los `package-lock.json` van versionados así los builds son reproducibles.
- El `.gitignore` deja afuera `node_modules`, los `.env`, la base SQLite local y el cliente generado de Prisma.
- Las variables de entorno se documentan en `server/.env.example`, sin credenciales reales.
