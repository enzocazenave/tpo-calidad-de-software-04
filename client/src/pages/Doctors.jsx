import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Doctors() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/doctors')
      .then((res) => setDoctors(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Error al cargar médicos'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Cargando...</p>;
  if (error) return <Alert type="error">{error}</Alert>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Médicos</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.map((d) => (
          <Card key={d.id}>
            <h2 className="font-semibold">{d.name}</h2>
            <p className="text-sm text-slate-600 mb-3">{d.specialty}</p>
            {!user && (
              <Link to="/login" className="text-sm text-blue-600 hover:underline">
                Iniciá sesión para reservar
              </Link>
            )}
            {user?.role === 'PATIENT' && (
              <Link
                to={`/book/${d.id}`}
                className="inline-block px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Reservar turno
              </Link>
            )}
            {user?.role === 'ADMIN' && (
              <span className="text-xs text-slate-500 italic">
                Los admins no reservan turnos
              </span>
            )}
          </Card>
        ))}
        {doctors.length === 0 && <p className="text-slate-500">No hay médicos cargados.</p>}
      </div>
    </div>
  );
}
