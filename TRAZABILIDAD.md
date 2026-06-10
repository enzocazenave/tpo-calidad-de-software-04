# Matriz de Trazabilidad — Requisitos ↔ Casos de Prueba

Este documento establece la trazabilidad bidireccional entre los requerimientos
funcionales de DocTurnos (ver sección 2.1.2 del informe) y los casos de prueba
automatizados del backend. Garantiza que cada requerimiento crítico cuenta con
cobertura verificable y que cada prueba responde a una necesidad funcional concreta.

La suite se ejecuta con `npm test` (Vitest + Supertest) desde `/server`.

## Matriz RF → Pruebas

| Requerimiento | Componente del código | Archivo de prueba | Casos de prueba que lo verifican |
|---|---|---|---|
| **RF01** – Solicitud de turno (registro, búsqueda de médico, reserva) | `routes/auth.js`, `routes/doctors.js`, `routes/appointments.js` | `tests/routes/auth.test.js`, `tests/routes/doctors.test.js`, `tests/routes/appointments.test.js` | Registro y login de paciente; listado público de médicos; reserva con estado inicial `SCHEDULED` asociada al paciente autenticado. |
| **RF02** – Gestión de agenda del médico (alta/edición de médicos) | `routes/doctors.js` | `tests/routes/doctors.test.js` | Creación y edición de médicos por ADMIN; rechazo 401/403 a no autorizados; 404 ante IDs inexistentes. |
| **RF03** – Cancelación / reprogramación de turnos | `routes/appointments.js` | `tests/routes/appointments.test.js` | Cancelación del turno propio (200 → `CANCELLED`); rechazo 403 al cancelar turno ajeno; privilegio global del ADMIN. |
| **RF05** – Historial de turnos | `routes/appointments.js` | `tests/routes/appointments.test.js` | Listado dinámico con aislamiento de datos: paciente filtra por su `userId`, ADMIN ve todos. |
| **Seguridad (transversal)** – Autenticación y autorización | `middleware/auth.js` | `tests/middleware/auth.test.js` | Validación de JWT (token faltante / malformado / firma inválida); control de rol `adminOnly` (403 a pacientes, paso a ADMIN). |

## Gaps de cobertura conocidos

| Requerimiento | Estado | Plan |
|---|---|---|
| **RF04** – Recordatorio automático por email/SMS | Especificado, **no implementado ni cubierto por pruebas** | Ítem priorizado del backlog para la próxima iteración. Se documenta como *gap* de trazabilidad para mantener visibilidad sobre lo pendiente. |

> Documentar explícitamente lo que falta cubrir es parte de una buena práctica de
> trazabilidad: se conoce qué requerimiento queda sin red de pruebas y por qué.
