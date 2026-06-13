import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Plus, Trash2, UserCircle, Shield, RefreshCw,
  X, Check, AlertTriangle, Eye, EyeOff
} from 'lucide-react';

const defaultForm = { username: '', password: '', name: '', role: 'kasir' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    if (!form.username || !form.password || !form.name) return setError('Semua field wajib diisi');
    setSaving(true);
    setError('');
    try {
      await axios.post('/api/users', form);
      setShowModal(false);
      setForm(defaultForm);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/users/${id}`);
      setDeleteConfirm(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Manajemen User</h1>
          <p className="text-gray-500 text-sm mt-0.5">Kelola akun kasir dan admin</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchUsers} className="btn-secondary p-2.5">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => { setForm(defaultForm); setError(''); setShowModal(true); }} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tambah Kasir
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 max-w-sm">
        <div className="card bg-orange-50 border-0">
          <div className="text-xs text-gray-500 font-medium">Total User</div>
          <div className="text-3xl font-display font-bold text-gray-900 mt-1">{users.length}</div>
        </div>
        <div className="card bg-blue-50 border-0">
          <div className="text-xs text-gray-500 font-medium">Kasir Aktif</div>
          <div className="text-3xl font-display font-bold text-blue-600 mt-1">{users.filter(u => u.role === 'kasir').length}</div>
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 text-center py-10 text-gray-400">Memuat data...</div>
        ) : users.map(user => (
          <div key={user.id} className="card hover:shadow-md transition-all duration-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0
                  ${user.role === 'admin' ? 'bg-gradient-to-br from-orange-400 to-orange-600' : 'bg-gradient-to-br from-blue-400 to-blue-600'}`}>
                  {user.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{user.name}</div>
                  <div className="text-gray-400 text-sm">@{user.username}</div>
                </div>
              </div>
              {user.role !== 'admin' && (
                <button
                  onClick={() => setDeleteConfirm(user)}
                  className="p-2 rounded-lg text-red-400 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className={`badge ${user.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                {user.role === 'admin' ? '👑 Admin' : '💼 Kasir'}
              </span>
              <span className="text-xs text-gray-400">
                Bergabung {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(user.created_at))}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="font-display font-bold text-gray-900 text-lg">Tambah Kasir Baru</h3>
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
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nama Lengkap *</label>
                <input
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  className="input-field"
                  placeholder="Contoh: Budi Santoso"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Username *</label>
                <input
                  value={form.username}
                  onChange={e => setForm({...form, username: e.target.value})}
                  className="input-field"
                  placeholder="Contoh: kasir2"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password *</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    className="input-field pr-10"
                    placeholder="Minimal 6 karakter"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Role</label>
                <select
                  value={form.role}
                  onChange={e => setForm({...form, role: e.target.value})}
                  className="input-field"
                >
                  <option value="kasir">💼 Kasir</option>
                  <option value="admin">👑 Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-100">
              <button onClick={() => setShowModal(false)} className="flex-1 btn-secondary">Batal</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 btn-primary flex items-center justify-center gap-2">
                {saving
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <Check className="w-4 h-4" />
                }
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
            <h3 className="font-display font-bold text-gray-900 text-lg mb-2">Hapus User?</h3>
            <p className="text-gray-500 text-sm mb-5">
              Yakin ingin menghapus akun <strong className="text-gray-900">{deleteConfirm.name}</strong>?
              Tindakan ini tidak dapat dibatalkan.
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
