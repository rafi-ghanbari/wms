import { useAuth } from '../../context/AuthContext';
import { HiOutlineMenuAlt2, HiOutlineBell } from 'react-icons/hi';
import './Layout.css';

export default function Header({ onToggleSidebar, lowStockCount = 0 }) {
  const { user } = useAuth();
  return (
    <header className="app-header">
      <div className="header-left">
        <button className="header-menu-btn" onClick={onToggleSidebar}><HiOutlineMenuAlt2 /></button>
      </div>
      <div className="header-right">
        {lowStockCount > 0 && (
          <div className="header-notification" title={`${lowStockCount} low stock items`}>
            <HiOutlineBell />
            <span className="notification-badge">{lowStockCount}</span>
          </div>
        )}
        <div className="header-user-brief">
          <span className="header-greeting">Hello, <strong>{user?.username || 'User'}</strong></span>
        </div>
      </div>
    </header>
  );
}
