import { Link } from 'react-router-dom';
import Card from '../components/Card.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Bienvenido a DocTurnos</h1>
      <p className="text-slate-600">
        Reservá turnos médicos de forma simple y rápida.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mt-6">
        <Card>
          <h2 className="font-semibold mb-1">Médicos</h2>
          <p className="text-sm text-slate-600 mb-3">Conocé a los profesionales disponibles.</p>
          <Link to="/doctors" className="text-blue-600 hover:underline text-sm">Ver médicos →</Link>
        </Card>
        <Card>
          <h2 className="font-semibold mb-1">Especialidades</h2>
          <p className="text-sm text-slate-600 mb-3">Buscá por área de atención.</p>
          <Link to="/specialties" className="text-blue-600 hover:underline text-sm">Ver especialidades →</Link>
        </Card>
        {!user && (
          <Card>
            <h2 className="font-semibold mb-1">Ingresá</h2>
            <p className="text-sm text-slate-600 mb-3">Iniciá sesión para reservar turnos.</p>
            <Link to="/login" className="text-blue-600 hover:underline text-sm">Login →</Link>
          </Card>
        )}
        {user?.role === 'PATIENT' && (
          <Card>
            <h2 className="font-semibold mb-1">Mis turnos</h2>
            <p className="text-sm text-slate-600 mb-3">Gestioná tus turnos reservados.</p>
            <Link to="/appointments" className="text-blue-600 hover:underline text-sm">Ver mis turnos →</Link>
          </Card>
        )}
        {user?.role === 'ADMIN' && (
          <Card>
            <h2 className="font-semibold mb-1">Panel admin</h2>
            <p className="text-sm text-slate-600 mb-3">Gestioná médicos y turnos del sistema.</p>
            <Link to="/admin" className="text-blue-600 hover:underline text-sm">Ir al panel →</Link>
          </Card>
        )}
      </div>
    </div>
  );
}
