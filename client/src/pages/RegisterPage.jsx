import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, CheckSquare, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { clearError, registerUser } from '../redux/slices/authSlice';
import AppFooter from '../components/AppFooter';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [localError, setLocalError] = useState('');
  const { user, loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      toast.success('Cuenta creada con éxito. Bienvenido a Task Manager VR.');
      navigate('/dashboard');
    }
    return () => dispatch(clearError());
  }, [user, navigate, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (localError) {
      setLocalError('');
    }
  };

  const validateForm = () => {
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (trimmedName.length < 2) {
      return 'El nombre debe tener al menos 2 caracteres.';
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      return 'Ingresa un correo electrónico válido.';
    }

    if (formData.password.length < 8) {
      return 'La contraseña debe tener al menos 8 caracteres.';
    }

    if (!/[A-Z]/.test(formData.password) || !/\d/.test(formData.password)) {
      return 'La contraseña debe incluir al menos una mayúscula y un número.';
    }

    if (formData.password !== formData.confirmPassword) {
      return 'Las contraseñas no coinciden.';
    }

    return '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    dispatch(registerUser({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
    }));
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
            <p className="login-kicker">Crea tu cuenta</p>
            <h1>Regístrate</h1>
            <p>Comienza a organizar tus tareas con una visión más clara del trabajo.</p>
          </div>

          {(error || localError) && (
            <div className="login-error">
              <AlertCircle aria-hidden="true" />
              <p>{error || localError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <label className="login-field">
              <span>Nombre completo</span>
              <div className="login-input-wrap">
                <User aria-hidden="true" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Tu nombre"
                  className="login-input"
                />
              </div>
            </label>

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
                  placeholder="tucorreo@empresa.com"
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

            <label className="login-field">
              <span>Confirmar contraseña</span>
              <div className="login-input-wrap">
                <Lock aria-hidden="true" />
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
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
              <span>{loading ? 'Creando cuenta...' : 'Crear cuenta'}</span>
              <ArrowRight aria-hidden="true" />
            </button>
          </form>

          <p className="login-register">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login">
              Inicia sesión
            </Link>
          </p>
        </section>
      </main>

      <AppFooter />
    </div>
  );
};

export default RegisterPage;
