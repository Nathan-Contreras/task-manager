import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { LogOut, CheckSquare } from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <nav className="app-nav">
      <div className="brand-lockup">
        <div className="brand-mark">
          <CheckSquare aria-hidden="true" />
        </div>
        <div>
          <span className="brand-name">
            Task Manager <em>VR</em>
          </span>
          <span className="brand-subtitle">Simple. Visible. In motion.</span>
        </div>
      </div>

      <div className="session-area">
        <div className="session-user">
          <div className="avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <span className="session-name">{user?.name}</span>
          <span className="session-role">
            {user?.role}
          </span>
        </div>

        <button
          onClick={() => dispatch(logout())}
          className="logout-button"
          title="Cerrar sesión"
        >
          <LogOut aria-hidden="true" />
          <span>Salir</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;