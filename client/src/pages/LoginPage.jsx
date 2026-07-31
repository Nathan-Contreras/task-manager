import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, clearError } from '../redux/slices/authSlice';
import { ArrowRight, CheckSquare, Lock, Mail, AlertCircle } from 'lucide-react';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const { user, loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    // Si ya hay usuario autenticado, redirigir al Dashboard
    if (user) {
      navigate('/dashboard');
    }
    return () => dispatch(clearError());
  }, [user, navigate, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser(formData));
  };

  return (
    <div className="login-page">
      <main className="login-main">
        <div className="login-brand">
          <div className="login-brand-mark"><CheckSquare aria-hidden="true" /></div>
          <span className="login-brand-name">Task Manager <em>VR</em></span>
          <span className="login-brand-tagline">Simple. Visible. In motion.</span>
        </div>

        <section className="login-panel">
          <div className="login-heading">
            <p className="login-kicker">Tu espacio de trabajo</p>
            <h1>Bienvenido de vuelta</h1>
            <p>Organiza el movimiento de tus tareas desde un solo lugar.</p>
          </div>

        {error && (
          <div className="login-error">
            <AlertCircle aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <label className="login-field">
            <span>Correo electrónico</span>
            <div className="login-input-wrap">
              <Mail aria-hidden="true" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="admin@vrinsitu.com"
                className="login-input"
              />
            </div>
          </label>

          <label className="login-field">
            <span>Contraseña</span>
            <div className="login-input-wrap">
              <Lock aria-hidden="true" />
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="login-input"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="login-submit"
          >
            <span>{loading ? 'Ingresando...' : 'Iniciar sesión'}</span>
            <ArrowRight aria-hidden="true" />
          </button>
        </form>

        <p className="login-register">
          ¿No tienes una cuenta?{' '}
          <Link to="/register">
            Regístrate aquí
          </Link>
        </p>
        </section>
      </main>

      <footer className="login-footer">
        <div>
          <span className="footer-label">Task Manager VR</span>
          <span>Ordena el trabajo. Mantén el ritmo.</span>
        </div>
        <span className="footer-contact">Nathan Contreras</span>
        <span className="footer-copy">© {new Date().getFullYear()} VR In Situ</span>
      </footer>
    </div>
  );
};

export default LoginPage;