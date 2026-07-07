import { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import { toast } from 'react-toastify';
import { HiOutlineSearch, HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX, HiOutlineExclamation } from 'react-icons/hi';
import './Pages.css';

const emptyProduct = { name:'', code:'', description:'', category:'General', price:0, quantity:0, min_stock:10, unit:'pcs' };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { loadProducts(); loadCategories(); }, [search, categoryFilter, lowStockFilter]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (lowStockFilter) params.lowStock = 'true';
      const { data } = await productAPI.getAll(params);
      setProducts(data.products);
    } catch (err) { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  const loadCategories = async () => {
    try { const { data } = await productAPI.getCategories(); setCategories(data); }
    catch {}
  };

  const openCreate = () => { setEditProduct(null); setForm(emptyProduct); setModalOpen(true); };
  const openEdit = (p) => { setEditProduct(p); setForm({ name:p.name, code:p.code, description:p.description||'', category:p.category||'General', price:p.price||0, quantity:p.quantity||0, min_stock:p.min_stock||10, unit:p.unit||'pcs' }); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditProduct(null); setForm(emptyProduct); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editProduct) {
        await productAPI.update(editProduct.id, form);
        toast.success('Product updated');
      } else {
        await productAPI.create(form);
        toast.success('Product created');
      }
      closeModal(); loadProducts(); loadCategories();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      setDeleteConfirm(null);
      loadProducts();
    } catch (err) { toast.error('Failed to delete product'); }
  };

  const getStockBadge = (p) => {
    if (p.quantity === 0) return <span className="badge badge-danger">Out of Stock</span>;
    if (p.quantity <= p.min_stock) return <span className="badge badge-warning">Low Stock</span>;
    return <span className="badge badge-success">In Stock</span>;
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Products</h1><p className="page-subtitle">Manage your warehouse products</p></div>
        <button className="btn btn-primary" onClick={openCreate}><HiOutlinePlus /> Add Product</button>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <HiOutlineSearch className="search-icon" />
          <input className="form-input" placeholder="Search by name, code, or description..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select filter-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className={`btn ${lowStockFilter ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setLowStockFilter(!lowStockFilter)}>
          <HiOutlineExclamation /> Low Stock
        </button>
      </div>

      {loading ? (
        <div className="table-container">{[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{height:52,marginBottom:1}}/>)}</div>
      ) : products.length === 0 ? (
        <div className="glass-card empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No products found</h3>
          <p>Try adjusting your search or filters, or add a new product.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Product</th><th>Code</th><th>Category</th><th>Price</th><th>Quantity</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><span className="product-name-cell">{p.name}</span></td>
                  <td><code className="product-code-cell">{p.code}</code></td>
                  <td>{p.category}</td>
                  <td>${Number(p.price).toFixed(2)}</td>
                  <td><span className="quantity-cell">{p.quantity} {p.unit}</span></td>
                  <td>{getStockBadge(p)}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)} title="Edit"><HiOutlinePencil /></button>
                      <button className="btn btn-ghost btn-sm danger-ghost" onClick={() => setDeleteConfirm(p.id)} title="Delete"><HiOutlineTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={closeModal}><HiOutlineX /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row-2">
                  <div className="form-group"><label className="form-label">Product Name *</label><input className="form-input" value={form.name} onChange={e => setForm({...form,name:e.target.value})} required /></div>
                  <div className="form-group"><label className="form-label">Product Code *</label><input className="form-input" value={form.code} onChange={e => setForm({...form,code:e.target.value})} required disabled={!!editProduct} /></div>
                </div>
                <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" value={form.description} onChange={e => setForm({...form,description:e.target.value})} rows={2} /></div>
                <div className="form-row-3">
                  <div className="form-group"><label className="form-label">Category</label><input className="form-input" value={form.category} onChange={e => setForm({...form,category:e.target.value})} /></div>
                  <div className="form-group"><label className="form-label">Price ($)</label><input type="number" step="0.01" min="0" className="form-input" value={form.price} onChange={e => setForm({...form,price:parseFloat(e.target.value)||0})} /></div>
                  <div className="form-group"><label className="form-label">Unit</label><input className="form-input" value={form.unit} onChange={e => setForm({...form,unit:e.target.value})} /></div>
                </div>
                {!editProduct && (
                  <div className="form-row-2">
                    <div className="form-group"><label className="form-label">Initial Quantity</label><input type="number" min="0" className="form-input" value={form.quantity} onChange={e => setForm({...form,quantity:parseInt(e.target.value)||0})} /></div>
                    <div className="form-group"><label className="form-label">Min. Stock Level</label><input type="number" min="0" className="form-input" value={form.min_stock} onChange={e => setForm({...form,min_stock:parseInt(e.target.value)||0})} /></div>
                  </div>
                )}
                {editProduct && (
                  <div className="form-group"><label className="form-label">Min. Stock Level</label><input type="number" min="0" className="form-input" value={form.min_stock} onChange={e => setForm({...form,min_stock:parseInt(e.target.value)||0})} /></div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editProduct ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Delete Product</h3></div>
            <div className="modal-body"><p>Are you sure you want to delete this product? This will also remove all related transaction records.</p></div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

