import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './ManageMenu.css';

const EMPTY = { name:'', description:'', price:'', category:'food', available:true };

const ManageMenu = () => {
  const [items,   setItems]   = useState([]);
  const [form,    setForm]    = useState(EMPTY);
  const [editId,  setEditId]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);

  const fetchItems = () => {
    api.get('/menu')
      .then((res) => setItems(res.data.items))
      .catch(() => toast.error('Failed to load menu.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) return toast.error('Name, price and category are required.');
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/menu/${editId}`, form);
        toast.success('Item updated.');
      } else {
        await api.post('/menu', form);
        toast.success('Item created.');
      }
      setForm(EMPTY); setEditId(null); fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally { setSaving(false); }
  };

  const startEdit = (item) => {
    setEditId(item._id);
    setForm({ name:item.name, description:item.description||'', price:item.price, category:item.category, available:item.available });
    window.scrollTo({ top:0, behavior:'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.delete(`/menu/${id}`);
      toast.success('Item deleted.');
      fetchItems();
    } catch { toast.error('Delete failed.'); }
  };

  return (
    <div className="container mt-3">
      <h1 className="page-title">Manage Menu</h1>
      <div className="card manage-form">
        <h3>{editId ? 'Edit Item' : 'Add New Item'}</h3>
        <form onSubmit={handleSubmit} className="menu-form">
          <div className="form-group">
            <label>Item Name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Flat White" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input name="description" value={form.description} onChange={handleChange} placeholder="Short description" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price ($)</label>
              <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="coffee">Coffee</option>
                <option value="food">Food</option>
                <option value="drinks">Drinks</option>
                <option value="desserts">Desserts</option>
              </select>
            </div>
            <div className="form-group avail-group">
              <label>Available</label>
              <input type="checkbox" name="available" checked={!!form.available} onChange={handleChange} />
            </div>
          </div>
          <div className="flex gap-1">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : editId ? 'Update Item' : 'Add Item'}
            </button>
            {editId && (
              <button type="button" className="btn-outline" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>
            )}
          </div>
        </form>
      </div>
      {loading ? <p style={{ color:'var(--muted)' }}>Loading…</p> : (
        <div className="menu-table-wrap">
          <table className="menu-table">
            <thead>
              <tr><th>Name</th><th>Category</th><th>Price</th><th>Available</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td><strong>{item.name}</strong><br /><span style={{ fontSize:'0.78rem', color:'var(--muted)' }}>{item.description}</span></td>
                  <td>{item.category}</td>
                  <td>${parseFloat(item.price).toFixed(2)}</td>
                  <td>{item.available ? '✅' : '❌'}</td>
                  <td>
                    <div className="flex gap-1">
                      <button className="btn-outline btn-sm" onClick={() => startEdit(item)}>Edit</button>
                      <button className="btn-danger btn-sm" onClick={() => handleDelete(item._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageMenu;
