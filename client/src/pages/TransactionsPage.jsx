import { useState, useEffect } from 'react';
import { transactionAPI, productAPI } from '../services/api';
import { toast } from 'react-toastify';
import { HiOutlineSearch, HiOutlineTrendingUp, HiOutlineTrendingDown } from 'react-icons/hi';
import './Pages.css';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ product_id: '', type: 'all', startDate: '', endDate: '' });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  useEffect(() => { loadTransactions(); loadProducts(); }, [filters]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 20 };
      if (filters.product_id) params.product_id = filters.product_id;
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const { data } = await transactionAPI.getAll(params);
      setTransactions(data.transactions);
      setPagination(data.pagination);
    } catch { toast.error('Failed to load transactions'); }
    finally { setLoading(false); }
  };

  const loadProducts = async () => {
    try { const { data } = await productAPI.getAll({ limit: 500 }); setProducts(data.products); }
    catch {}
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Transactions</h1><p className="page-subtitle">View inventory movement history</p></div>
        <span className="page-count">{pagination.total} total records</span>
      </div>

      <div className="search-filter-bar">
        <select className="form-select filter-select" value={filters.product_id} onChange={e => setFilters({...filters, product_id: e.target.value})}>
          <option value="">All Products</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
        </select>
        <select className="form-select filter-select" value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})}>
          <option value="all">All Types</option>
          <option value="stock_in">Stock In</option>
          <option value="stock_out">Stock Out</option>
        </select>
        <input type="date" className="form-input filter-date" value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} />
        <input type="date" className="form-input filter-date" value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} />
      </div>

      {loading ? (
        <div className="table-container">{[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{height:52,marginBottom:1}}/>)}</div>
      ) : transactions.length === 0 ? (
        <div className="glass-card empty-state">
          <div className="empty-state-icon">📋</div>
          <h3>No transactions found</h3>
          <p>Adjust your filters or perform stock operations to see records here.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Type</th><th>Product</th><th>Quantity</th><th>Previous</th><th>New</th><th>Notes</th><th>By</th><th>Date</th></tr></thead>
            <tbody>
              {transactions.map(tx => (
                <tr key={tx.id}>
                  <td>
                    <span className={`badge ${tx.type === 'stock_in' ? 'badge-success' : 'badge-danger'}`}>
                      {tx.type === 'stock_in' ? <><HiOutlineTrendingUp /> IN</> : <><HiOutlineTrendingDown /> OUT</>}
                    </span>
                  </td>
                  <td><span className="product-name-cell">{tx.product_name || 'Deleted'}</span><br/><small className="text-muted">{tx.product_code || ''}</small></td>
                  <td><strong className={tx.type === 'stock_in' ? 'qty-positive' : 'qty-negative'}>{tx.type === 'stock_in' ? '+' : '-'}{tx.quantity}</strong></td>
                  <td>{tx.previous_qty}</td>
                  <td>{tx.new_qty}</td>
                  <td className="text-muted">{tx.notes || '—'}</td>
                  <td>{tx.performed_by_name || '—'}</td>
                  <td className="text-muted nowrap">{formatDate(tx.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={pagination.page <= 1} onClick={() => { setPagination({...pagination, page: pagination.page - 1}); }}>Previous</button>
          <span className="pagination-info">Page {pagination.page} of {pagination.totalPages}</span>
          <button className="btn btn-secondary btn-sm" disabled={pagination.page >= pagination.totalPages} onClick={() => { setPagination({...pagination, page: pagination.page + 1}); }}>Next</button>
        </div>
      )}
    </div>
  );
}
