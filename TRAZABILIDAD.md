# Trazabilidad: requisitos y casos de prueba

Acá relacionamos los requerimientos funcionales de DocTurnos (los que están en la
sección 2.1.2 del informe) con los tests automáticos del backend. Sirve para saber, de
un vistazo, qué requerimiento está cubierto por qué prueba y al revés.

Los tests corren con `npm test` (Vitest + Supertest) desde `/server`.

## Requerimiento → prueba

| Requerimiento | Dónde vive en el código | Archivo de test | Qué verifica |
|---|---|---|---|
| **RF01** – Solicitud de turno (registro, búsqueda de médico, reserva) | `routes/auth.js`, `routes/doctors.js`, `routes/appointments.js` | `tests/routes/auth.test.js`, `tests/routes/doctors.test.js`, `tests/routes/appointments.test.js` | Registro y login del paciente; listado público de médicos; reserva que arranca en estado `SCHEDULED` y queda asociada al paciente logueado. |
| **RF02** – Gestión de agenda del médico (alta/edición de médicos) | `routes/doctors.js` | `tests/routes/doctors.test.js` | Alta y edición de médicos solo por ADMIN; rechazo 401/403 a quien no corresponde; 404 si el ID no existe. |
| **RF03** – Cancelación / reprogramación de turnos | `routes/appointments.js` | `tests/routes/appointments.test.js` | El paciente cancela su turno (200 y pasa a `CANCELLED`); 403 si intenta cancelar uno ajeno; el ADMIN puede cancelar cualquiera. |
| **RF05** – Historial de turnos | `routes/appointments.js` | `tests/routes/appointments.test.js` | El paciente solo ve sus turnos (filtra por `userId`) y el ADMIN ve todos. |
| **Seguridad (transversal)** – Autenticación y autorización | `middleware/auth.js` | `tests/middleware/auth.test.js` | Validación del JWT (token faltante, mal formado, firma inválida) y control de rol `adminOnly` (403 al paciente, paso al ADMIN). |

## Lo que todavía no está cubierto

El **RF04 (recordatorio automático por email/SMS)** está especificado pero todavía no
lo implementamos ni tiene tests. Lo dejamos anotado acá para no perderlo de vista; queda
para la próxima iteración.
