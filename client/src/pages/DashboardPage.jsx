import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HiOutlineCube, HiOutlineCurrencyDollar, HiOutlineExclamation, HiOutlineArchive, HiOutlineTrendingUp, HiOutlineTrendingDown } from 'react-icons/hi';
import './Dashboard.css';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    try { const { data } = await dashboardAPI.getStats(); setStats(data); }
    catch (err) { console.error('Failed to load dashboard:', err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="page-header"><h1 className="page-title">Dashboard</h1></div>
        <div className="stats-grid">
          {[1,2,3,4].map(i => <div key={i} className="stat-card"><div className="skeleton" style={{width:'100%',height:80}}/></div>)}
        </div>
      </div>
    );
  }

  const fmt = (v) => `$${Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2})}`;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Dashboard</h1><p className="page-subtitle">Overview of your warehouse operations</p></div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(59,130,246,0.15)',color:'#3b82f6'}}><HiOutlineCube/></div>
          <div className="stat-info"><h4>Total Products</h4><div className="stat-value">{stats?.totalProducts||0}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(16,185,129,0.15)',color:'#10b981'}}><HiOutlineCurrencyDollar/></div>
          <div className="stat-info"><h4>Inventory Value</h4><div className="stat-value">{fmt(stats?.totalValue)}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(139,92,246,0.15)',color:'#8b5cf6'}}><HiOutlineArchive/></div>
          <div className="stat-info"><h4>Items in Stock</h4><div className="stat-value">{stats?.totalItems||0}</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:stats?.lowStockCount>0?'rgba(245,158,11,0.15)':'rgba(16,185,129,0.15)',color:stats?.lowStockCount>0?'#f59e0b':'#10b981'}}><HiOutlineExclamation/></div>
          <div className="stat-info"><h4>Low Stock Alerts</h4><div className="stat-value">{stats?.lowStockCount||0}</div></div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card dashboard-chart-card">
          <h3>Stock Movement <span className="chart-subtitle">Last 7 days</span></h3>
          {stats?.stockMovement?.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.stockMovement} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="date" tick={{fill:'#94a3b8',fontSize:12}} tickFormatter={(v)=>new Date(v).toLocaleDateString('en-US',{month:'short',day:'numeric'})} />
                <YAxis tick={{fill:'#94a3b8',fontSize:12}} />
                <Tooltip contentStyle={{background:'#1e293b',border:'1px solid rgba(148,163,184,0.2)',borderRadius:10,color:'#f1f5f9'}} />
                <Bar dataKey="stock_in" name="Stock In" fill="#10b981" radius={[4,4,0,0]} />
                <Bar dataKey="stock_out" name="Stock Out" fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><p>No stock movements in the last 7 days</p></div>}
        </div>

        <div className="glass-card dashboard-alert-card">
          <h3>Low Stock Items</h3>
          {stats?.lowStockProducts?.length > 0 ? (
            <div className="low-stock-list">
              {stats.lowStockProducts.map(p => (
                <div key={p.id} className="low-stock-item">
                  <div className="low-stock-info">
                    <span className="low-stock-name">{p.name}</span>
                    <span className="low-stock-code">{p.code}</span>
                  </div>
                  <div className="low-stock-qty">
                    <span className={p.quantity===0?'qty-zero':'qty-low'}>{p.quantity}</span>
                    <span className="qty-min"> / {p.min_stock} min</span>
                  </div>
                  <div className="low-stock-bar"><div className="low-stock-bar-fill" style={{width:`${Math.min((p.quantity/(p.min_stock||1))*100,100)}%`,background:p.quantity===0?'#ef4444':'#f59e0b'}}/></div>
                </div>
              ))}
            </div>
          ) : <div className="empty-state"><p>All products are well-stocked 🎉</p></div>}
        </div>

        <div className="glass-card dashboard-recent-card">
          <h3>Recent Activity</h3>
          {stats?.recentTransactions?.length > 0 ? (
            <div className="recent-list">
              {stats.recentTransactions.slice(0,8).map(tx => (
                <div key={tx.id} className="recent-item">
                  <div className={`recent-type-icon ${tx.type==='stock_in'?'type-in':'type-out'}`}>
                    {tx.type==='stock_in'?<HiOutlineTrendingUp/>:<HiOutlineTrendingDown/>}
                  </div>
                  <div className="recent-info">
                    <span className="recent-product">{tx.product_name||'Unknown'}</span>
                    <span className="recent-time">{new Date(tx.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
                  </div>
                  <div className={`recent-qty ${tx.type==='stock_in'?'qty-positive':'qty-negative'}`}>
                    {tx.type==='stock_in'?'+':'-'}{tx.quantity}
                  </div>
                </div>
              ))}
            </div>
          ) : <div className="empty-state"><p>No recent transactions</p></div>}
        </div>

        <div className="glass-card dashboard-category-card">
          <h3>Categories</h3>
          {stats?.categoryDistribution?.length > 0 ? (
            <div className="category-list">
              {stats.categoryDistribution.map((c,i) => (
                <div key={i} className="category-item">
                  <span className="category-name">{c.category}</span>
                  <span className="category-count">{c.count} products · {c.total_quantity} items</span>
                </div>
              ))}
            </div>
          ) : <div className="empty-state"><p>No categories yet</p></div>}
        </div>
      </div>
    </div>
  );
}
