import { useEffect, useState } from 'react';
import api from '../api.js';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';

export default function Appointments() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/appointments')
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Error al cargar turnos'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    setMessage('');
    setError('');
    try {
      await api.patch(`/appointments/${id}/cancel`);
      setMessage('Turno cancelado correctamente');
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cancelar turno');
    }
  };

  if (loading) return <p className="text-slate-500">Cargando...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Mis turnos</h1>
      {message && <Alert type="success">{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}
      <div className="grid sm:grid-cols-2 gap-4">
        {items.map((a) => (
          <Card key={a.id}>
            <h2 className="font-semibold">{a.doctor.name}</h2>
            <p className="text-sm text-slate-600">{a.doctor.specialty}</p>
            <p className="text-sm mt-2">
              <span className="font-medium">Fecha:</span>{' '}
              {new Date(a.date).toLocaleString()}
            </p>
            <p className="text-sm">
              <span className="font-medium">Estado:</span>{' '}
              <span className={a.status === 'CANCELLED' ? 'text-red-600' : 'text-green-700'}>
                {a.status === 'CANCELLED' ? 'Cancelado' : 'Reservado'}
              </span>
            </p>
            {a.status === 'SCHEDULED' && (
              <Button variant="danger" onClick={() => cancel(a.id)} className="mt-3">
                Cancelar
              </Button>
            )}
          </Card>
        ))}
        {items.length === 0 && <p className="text-slate-500">No tenés turnos reservados.</p>}
      </div>
    </div>
  );
}
