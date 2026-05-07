import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 20 },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1500'],
  },
};

const BASE_URL = 'https://qa.turnos.example.com/api';

export default function () {
  const login = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({
      email: 'paciente@test.com',
      password: 'Test1234!',
    }),
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  check(login, {
    'login OK': (r) => r.status === 200,
  });

  const token = login.json('token');

  const headers = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const turnos = http.get(
    `${BASE_URL}/turnos/disponibles?especialidad=clinica`,
    headers
  );

  check(turnos, {
    'turnos OK': (r) => r.status === 200,
  });

  const reserva = http.post(
    `${BASE_URL}/turnos/reservar`,
    JSON.stringify({
      turnoId: turnos.json('0.id'),
    }),
    headers
  );

  check(reserva, {
    'reserva creada': (r) => r.status === 201,
  });

  sleep(1);
}