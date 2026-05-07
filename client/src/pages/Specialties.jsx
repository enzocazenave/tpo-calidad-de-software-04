import { useEffect, useState } from 'react';
import api from '../api.js';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';

export default function Specialties() {
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/specialties')
      .then((res) => setSpecialties(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Error al cargar especialidades'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Cargando...</p>;
  if (error) return <Alert type="error">{error}</Alert>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Especialidades</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {specialties.map((s) => (
          <Card key={s}>
            <p className="font-medium">{s}</p>
          </Card>
        ))}
        {specialties.length === 0 && <p className="text-slate-500">No hay especialidades disponibles.</p>}
      </div>
    </div>
  );
}
