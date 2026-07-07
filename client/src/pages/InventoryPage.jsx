import { useState, useEffect } from 'react';
import { productAPI, inventoryAPI } from '../services/api';
import { toast } from 'react-toastify';
import { HiOutlineTrendingUp, HiOutlineTrendingDown, HiOutlineSearch } from 'react-icons/hi';
import { useOutletContext } from 'react-router-dom';
import './Pages.css';

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionType, setActionType] = useState('stock_in');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { refreshLowStock } = useOutletContext();

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = async () => {
    try { const { data } = await productAPI.getAll({ limit: 500 }); setProducts(data.products); }
    catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct || !quantity) { toast.warning('Please select a product and enter quantity'); return; }
    setSubmitting(true);
    try {
      const payload = { product_id: parseInt(selectedProduct), quantity: parseInt(quantity), notes };
      if (actionType === 'stock_in') { await inventoryAPI.stockIn(payload); toast.success(`Stock in recorded: +${quantity} items`); }
      else { await inventoryAPI.stockOut(payload); toast.success(`Stock out recorded: -${quantity} items`); }
      setSelectedProduct(''); setQuantity(''); setNotes('');
      loadProducts(); refreshLowStock();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setSubmitting(false); }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase())
  );

  const getStockClass = (p) => {
    if (p.quantity === 0) return 'stock-critical';
    if (p.quantity <= p.min_stock) return 'stock-warning';
    return 'stock-healthy';
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Inventory</h1><p className="page-subtitle">Manage stock levels and record transactions</p></div>
      </div>

      {/* Stock Action Form */}
      <div className="glass-card inventory-form-card">
        <div className="inventory-type-toggle">
          <button className={`toggle-btn ${actionType==='stock_in'?'toggle-active toggle-in':''}`} onClick={()=>setActionType('stock_in')}><HiOutlineTrendingUp /> Stock In</button>
          <button className={`toggle-btn ${actionType==='stock_out'?'toggle-active toggle-out':''}`} onClick={()=>setActionType('stock_out')}><HiOutlineTrendingDown /> Stock Out</button>
        </div>
        <form onSubmit={handleSubmit} className="inventory-form">
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Product *</label>
              <select className="form-select" value={selectedProduct} onChange={e=>setSelectedProduct(e.target.value)} required>
                <option value="">Select a product...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code}) — {p.quantity} {p.unit}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity *</label>
              <input type="number" min="1" className="form-input" value={quantity} onChange={e=>setQuantity(e.target.value)} placeholder="Enter quantity" required />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input className="form-input" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Optional notes..." />
            </div>
          </div>
          <button type="submit" className={`btn ${actionType==='stock_in'?'btn-primary':'btn-danger'} btn-lg`} disabled={submitting}>
            {submitting ? 'Processing...' : actionType==='stock_in' ? '+ Record Stock In' : '- Record Stock Out'}
          </button>
        </form>
      </div>

      {/* Current Stock Levels */}
      <h3 className="section-title">Current Stock Levels</h3>
      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <HiOutlineSearch className="search-icon" />
          <input className="form-input" placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="table-container">{[1,2,3,4].map(i => <div key={i} className="skeleton" style={{height:52,marginBottom:1}}/>)}</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Product</th><th>Code</th><th>Current Stock</th><th>Min. Stock</th><th>Status</th></tr></thead>
            <tbody>
              {filteredProducts.map(p => (
                <tr key={p.id}>
                  <td><span className="product-name-cell">{p.name}</span></td>
                  <td><code className="product-code-cell">{p.code}</code></td>
                  <td><strong>{p.quantity}</strong> {p.unit}</td>
                  <td>{p.min_stock} {p.unit}</td>
                  <td><span className={`stock-indicator ${getStockClass(p)}`}>{p.quantity === 0 ? 'Out of Stock' : p.quantity <= p.min_stock ? 'Low Stock' : 'In Stock'}</span></td>
                </tr>
              ))}
              {filteredProducts.length === 0 && <tr><td colSpan={5} className="empty-state">No products found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
