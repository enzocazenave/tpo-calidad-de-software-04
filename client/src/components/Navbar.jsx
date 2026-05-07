import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
    }`;

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-2">
        <Link to="/" className="text-xl font-bold text-blue-600">
          DocTurnos
        </Link>
        <div className="flex items-center gap-1 flex-wrap">
          <NavLink to="/doctors" className={linkClass}>Médicos</NavLink>
          <NavLink to="/specialties" className={linkClass}>Especialidades</NavLink>
          {user?.role === 'PATIENT' && <NavLink to="/appointments" className={linkClass}>Mis turnos</NavLink>}
          {user?.role === 'ADMIN' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
          {!user ? (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <NavLink to="/register" className={linkClass}>Registro</NavLink>
            </>
          ) : (
            <>
              <span className="text-sm text-slate-600 px-2">Hola, {user.name}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-2 text-sm rounded-md bg-slate-200 hover:bg-slate-300"
              >
                Salir
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
