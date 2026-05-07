import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api.js';
import Card from '../components/Card.jsx';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/doctors/${doctorId}`)
      .then((res) => setDoctor(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Médico no encontrado'));
  }, [doctorId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await api.post('/appointments', { doctorId: Number(doctorId), date });
      setMessage('Turno reservado correctamente');
      setTimeout(() => navigate('/appointments'), 800);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al reservar turno');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <h1 className="text-2xl font-bold mb-1">Reservar turno</h1>
        {doctor && (
          <p className="text-sm text-slate-600 mb-4">
            {doctor.name} — {doctor.specialty}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Fecha y hora"
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          {message && <Alert type="success">{message}</Alert>}
          {error && <Alert type="error">{error}</Alert>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Reservando...' : 'Confirmar reserva'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
