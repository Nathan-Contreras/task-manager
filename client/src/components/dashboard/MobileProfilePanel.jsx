import { LogOut } from 'lucide-react';

const MobileProfilePanel = ({ user, onLogout }) => (
  <section className="profile-panel">
    <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</div>
    <p className="eyebrow">Tu sesión</p>
    <h2>{user?.name || 'Usuario'}</h2>
    <p>{user?.role || 'Usuario'} · Task Manager VR</p>
    <button type="button" onClick={onLogout} className="profile-logout"><LogOut /> Cerrar sesión</button>
  </section>
);

export default MobileProfilePanel;
