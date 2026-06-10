# Guía de Contribución — DocTurnos

Convención de administración de la configuración del proyecto. Documenta cómo se
versiona, ramifica y etiqueta el código, alineado con el pipeline de CI (GitHub Actions).

## Estrategia de ramas (GitFlow simplificado)

| Rama | Propósito |
|---|---|
| `main` | Rama estable, siempre desplegable. Refleja el código en producción. |
| `develop` | Rama de integración donde convergen las funcionalidades antes de un release. |
| `feature/*` | Una rama por requerimiento o tarea (ej. `feature/rf03-cancelacion-turnos`). Nace de `develop` y se reintegra por Pull Request. |
| `hotfix/*` | Correcciones urgentes sobre producción; nace de `main` y se reintegra a `main` y `develop`. |

### Flujo de trabajo

1. Crear la rama de trabajo desde `develop`: `git checkout -b feature/mi-tarea develop`.
2. Commitear con mensajes descriptivos.
3. Abrir un Pull Request hacia `develop`.
4. El merge requiere **revisor obligatorio** y que el pipeline de CI finalice en verde
   (*política de fusión bloqueante*).
5. Para un release, `develop` se integra a `main` y se etiqueta.

## Versionado semántico (SemVer)

Formato `MAJOR.MINOR.PATCH`. Cada release estable de `main` se marca con un tag anotado:

- `MAJOR` — cambios incompatibles en la API.
- `MINOR` — nueva funcionalidad retrocompatible.
- `PATCH` — corrección de bugs sin cambios de comportamiento.

```bash
git tag -a v1.0.0 -m "Release inicial"
```

## Higiene de configuración

- Se versionan los lockfiles (`package-lock.json`) para builds reproducibles.
- `.gitignore` excluye `node_modules`, `.env`, la base SQLite local y el cliente generado de Prisma.
- Las variables sensibles se documentan en `server/.env.example` (sin credenciales reales).
