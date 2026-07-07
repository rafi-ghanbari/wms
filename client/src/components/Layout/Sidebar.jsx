import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiOutlineViewGrid, HiOutlineCube, HiOutlineClipboardList, HiOutlineSwitchHorizontal, HiOutlineUser, HiOutlineLogout, HiOutlineX } from 'react-icons/hi';
import './Layout.css';

const navItems = [
  { path: '/', icon: HiOutlineViewGrid, label: 'Dashboard' },
  { path: '/products', icon: HiOutlineCube, label: 'Products' },
  { path: '/inventory', icon: HiOutlineClipboardList, label: 'Inventory' },
  { path: '/transactions', icon: HiOutlineSwitchHorizontal, label: 'Transactions' },
  { path: '/profile', icon: HiOutlineUser, label: 'Profile' },
];

export default function Sidebar({ isOpen, onToggle }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onToggle} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">📦</div>
            <div className="logo-text">
              <h2>WMS</h2>
              <span>Warehouse Manager</span>
            </div>
          </div>
          <button className="sidebar-close-btn" onClick={onToggle}><HiOutlineX /></button>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
              end={item.path === '/'}
              onClick={() => window.innerWidth < 768 && onToggle()}>
              <item.icon className="nav-icon" />
              <span className="nav-label">{item.label}</span>
              {location.pathname === item.path && <div className="nav-active-indicator" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{user?.username?.charAt(0).toUpperCase() || 'U'}</div>
            <div className="user-info">
              <span className="user-name">{user?.username || 'User'}</span>
              <span className="user-email">{user?.email || ''}</span>
            </div>
          </div>
          <button className="btn-logout" onClick={logout} title="Logout"><HiOutlineLogout /></button>
        </div>
      </aside>
    </>
  );
}
