import { useEffect, useState } from 'react';
import api from '../api.js';
import Card from '../components/Card.jsx';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';

export default function Admin() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadAll = async () => {
    try {
      const [d, a] = await Promise.all([api.get('/doctors'), api.get('/appointments/all')]);
      setDoctors(d.data);
      setAppointments(a.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar datos');
    }
  };

  useEffect(() => { loadAll(); }, []);

  const resetForm = () => {
    setName('');
    setSpecialty('');
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await api.put(`/doctors/${editingId}`, { name, specialty });
        setMessage('Médico actualizado correctamente');
      } else {
        await api.post('/doctors', { name, specialty });
        setMessage('Médico creado correctamente');
      }
      resetForm();
      loadAll();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar médico');
    }
  };

  const handleEdit = (d) => {
    setEditingId(d.id);
    setName(d.name);
    setSpecialty(d.specialty);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este médico?')) return;
    setError('');
    setMessage('');
    try {
      await api.delete(`/doctors/${id}`);
      setMessage('Médico eliminado correctamente');
      loadAll();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar médico');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Panel de administración</h1>
      {message && <Alert type="success">{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <Card>
        <h2 className="font-semibold mb-3">
          {editingId ? 'Editar médico' : 'Nuevo médico'}
        </h2>
        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-3 items-end">
          <Input label="Nombre" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Especialidad" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required />
          <div className="sm:col-span-2 flex gap-2">
            <Button type="submit">{editingId ? 'Guardar cambios' : 'Crear médico'}</Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold mb-3">Médicos ({doctors.length})</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {doctors.map((d) => (
            <div key={d.id} className="border border-slate-200 rounded-md p-3">
              <p className="font-medium">{d.name}</p>
              <p className="text-sm text-slate-600">{d.specialty}</p>
              <div className="flex gap-2 mt-2">
                <Button variant="secondary" onClick={() => handleEdit(d)}>Editar</Button>
                <Button variant="danger" onClick={() => handleDelete(d.id)}>Eliminar</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-3">Turnos del sistema ({appointments.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-600 border-b">
              <tr>
                <th className="py-2 pr-3">Paciente</th>
                <th className="py-2 pr-3">Médico</th>
                <th className="py-2 pr-3">Fecha</th>
                <th className="py-2 pr-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id} className="border-b last:border-0">
                  <td className="py-2 pr-3">{a.user.name}</td>
                  <td className="py-2 pr-3">{a.doctor.name}</td>
                  <td className="py-2 pr-3">{new Date(a.date).toLocaleString()}</td>
                  <td className="py-2 pr-3">
                    <span className={a.status === 'CANCELLED' ? 'text-red-600' : 'text-green-700'}>
                      {a.status === 'CANCELLED' ? 'Cancelado' : 'Reservado'}
                    </span>
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr><td colSpan="4" className="py-3 text-slate-500">No hay turnos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
