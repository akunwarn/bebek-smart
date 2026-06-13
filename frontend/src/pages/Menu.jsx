import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Plus, Pencil, Trash2, Search, AlertTriangle,
  Package, RefreshCw, X, Check, ChevronDown
} from 'lucide-react';

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
}

const defaultForm = {
  nama: '', harga: '', stok: '', kategori: 'Makanan', status: 'tersedia'
};

export default function Menu() {
  const { user } = useAuth();
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const isAdmin = user?.role === 'admin';

  useEffect(() => { fetchMenu(); }, []);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/menu');
      setMenu(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const filtered = menu.filter(m => m.nama.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => {
    setEditId(null);
    setForm(defaultForm);
    setError('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditId(item.id);
    setForm({ nama: item.nama, harga: item.harga, stok: item.stok, kategori: item.kategori, status: item.status });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.nama || !form.harga) return setError('Nama dan harga wajib diisi');
    setSaving(true);
    setError('');
    try {
      if (editId) {
        await axios.put(`/api/menu/${editId}`, form);
      } else {
        await axios.post('/api/menu', form);
      }
      setShowModal(false);
      fetchMenu();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/menu/${id}`);
      setDeleteConfirm(null);
      fetchMenu();
    } catch (err) {
      console.error(err);
    }
  };

  const statsTotal = menu.length;
  const statsAvail = menu.filter(m => m.status === 'tersedia').length;
  const statsLow = menu.filter(m => m.stok < 10 && m.stok > 0).length;
  const statsOut = menu.filter(m => m.stok === 0).length;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Menu & Stok</h1>
          <p className="text-gray-500 text-sm mt-0.5">Kelola daftar menu dan inventori stok</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchMenu} className="btn-secondary p-2.5">
            <RefreshCw className="w-4 h-4" />
          </button>
          {isAdmin && (
            <button onClick={openAdd} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Tambah Menu
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Menu', value: statsTotal, color: 'text-gray-900', bg: 'bg-gray-50' },
          { label: 'Tersedia', value: statsAvail, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Stok Menipis', value: statsLow, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Habis', value: statsOut, color: 'text-red-600', bg: 'bg-red-50' },
        ].map((s, i) => (
          <div key={i} className={`card ${s.bg} border-0`}>
            <div className="text-gray-500 text-xs font-medium">{s.label}</div>
            <div className={`text-3xl font-display font-bold mt-1 ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Search & Table */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari menu..."
              className="input-field pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th className="pb-3 font-semibold">Nama Menu</th>
                <th className="pb-3 font-semibold">Kategori</th>
                <th className="pb-3 font-semibold text-right">Harga</th>
                <th className="pb-3 font-semibold text-center">Stok</th>
                <th className="pb-3 font-semibold text-center">Status</th>
                {isAdmin && <th className="pb-3 font-semibold text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center text-gray-400">Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-gray-400">Tidak ada menu ditemukan</td></tr>
              ) : filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{item.kategori === 'Makanan' ? '🍱' : '🥤'}</div>
                      <div>
                        <div className="font-semibold text-gray-900">{item.nama}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <span className={`badge ${item.kategori === 'Makanan' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                      {item.kategori}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-semibold text-orange-500">{formatRupiah(item.harga)}</td>
                  <td className="py-3.5 text-center">
                    <span className={`font-bold text-sm ${item.stok === 0 ? 'text-red-500' : item.stok < 10 ? 'text-amber-500' : 'text-gray-700'}`}>
                      {item.stok}
                    </span>
                    {item.stok < 10 && item.stok > 0 && (
                      <AlertTriangle className="w-3 h-3 text-amber-400 inline ml-1" />
                    )}
                  </td>
                  <td className="py-3.5 text-center">
                    <span className={`badge ${item.status === 'tersedia' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {item.status === 'tersedia' ? '✓ Tersedia' : '✗ Habis'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="py-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(item)}
                          className="p-2 rounded-lg text-red-400 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="font-display font-bold text-gray-900 text-lg">
                {editId ? 'Edit Menu' : 'Tambah Menu Baru'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-2 rounded-xl text-sm border border-red-100">
                  <AlertTriangle className="w-4 h-4" />
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nama Menu *</label>
                <input value={form.nama} onChange={e => setForm({...form, nama: e.target.value})} className="input-field" placeholder="Contoh: Nasi Bebek Goreng" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Harga (Rp) *</label>
                  <input type="number" value={form.harga} onChange={e => setForm({...form, harga: e.target.value})} className="input-field" placeholder="25000" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Stok</label>
                  <input type="number" value={form.stok} onChange={e => setForm({...form, stok: e.target.value})} className="input-field" placeholder="50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Kategori</label>
                  <select value={form.kategori} onChange={e => setForm({...form, kategori: e.target.value})} className="input-field">
                    <option>Makanan</option>
                    <option>Minuman</option>
                    <option>Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="input-field">
                    <option value="tersedia">Tersedia</option>
                    <option value="habis">Habis</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowModal(false)} className="flex-1 btn-secondary">Batal</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 btn-primary flex items-center justify-center gap-2">
                {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="font-display font-bold text-gray-900 text-lg mb-2">Hapus Menu?</h3>
            <p className="text-gray-500 text-sm mb-5">
              Yakin ingin menghapus <strong className="text-gray-900">{deleteConfirm.nama}</strong>? Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 btn-secondary">Batal</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} className="flex-1 btn-danger">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
