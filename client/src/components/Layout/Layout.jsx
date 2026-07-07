import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { dashboardAPI } from '../../services/api';
import './Layout.css';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => { loadLowStockCount(); }, []);

  const loadLowStockCount = async () => {
    try {
      const { data } = await dashboardAPI.getStats();
      setLowStockCount(data.lowStockCount || 0);
    } catch { /* silent */ }
  };

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} lowStockCount={lowStockCount} />
      <main className="main-content animate-fade-in">
        <Outlet context={{ refreshLowStock: loadLowStockCount }} />
      </main>
    </div>
  );
}
