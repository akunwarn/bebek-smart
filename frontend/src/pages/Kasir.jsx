import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Plus, Minus, Trash2, ShoppingCart, Receipt, AlertCircle,
  CheckCircle, Search
} from 'lucide-react';

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
}

// Format waktu WIB
function formatWaktuWIB(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  }).format(date) + ' WIB';
}

const PLATFORMS = [
  { value: 'offline', label: '🏪 Offline' },
  { value: 'gofood', label: '🛵 GoFood' },
  { value: 'grabfood', label: '🟢 GrabFood' },
  { value: 'shopeefood', label: '🧡 ShopeeFood' },
];

const PAYMENT_METHODS = [
  { value: 'tunai', label: '💵 Tunai' },
  { value: 'qris', label: '📱 QRIS' },
  { value: 'transfer', label: '🏦 Transfer Bank' },
];

export default function Kasir() {
  const { user } = useAuth();
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [kategori, setKategori] = useState('all');
  const [form, setForm] = useState({
    nama_pelanggan: '',
    platform: 'offline',
    metode_pembayaran: 'tunai',
    bayar: '',
  });
  const [processing, setProcessing] = useState(false);
  const [struk, setStruk] = useState(null);
  // Simpan cart snapshot saat transaksi berhasil, untuk ditampilkan di struk
  const [strukCart, setStrukCart] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { fetchMenu(); }, []);

  const fetchMenu = async () => {
    try {
      const res = await axios.get('/api/menu');
      setMenu(res.data);
    } catch (err) { console.error(err); }
  };

  const filteredMenu = menu.filter(m => {
    const matchSearch = m.nama.toLowerCase().includes(search.toLowerCase());
    const matchKategori = kategori === 'all' || m.kategori === kategori;
    return matchSearch && matchKategori;
  });

  const categories = ['all', ...new Set(menu.map(m => m.kategori))];

  const addToCart = (item) => {
    if (item.status === 'habis' || item.stok === 0) return;
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        if (existing.jumlah >= item.stok) return prev;
        return prev.map(c => c.id === item.id ? { ...c, jumlah: c.jumlah + 1 } : c);
      }
      return [...prev, { ...item, jumlah: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(c => {
      if (c.id !== id) return c;
      const newQty = c.jumlah + delta;
      if (newQty <= 0) return null;
      return { ...c, jumlah: Math.min(newQty, c.stok) };
    }).filter(Boolean));
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(c => c.id !== id));

  const total = cart.reduce((sum, c) => sum + c.harga * c.jumlah, 0);
  const kembalian = form.metode_pembayaran === 'tunai' ? (parseInt(form.bayar) || 0) - total : 0;

  const handleCheckout = async () => {
    if (cart.length === 0) return setError('Keranjang masih kosong!');
    if (form.metode_pembayaran === 'tunai' && (parseInt(form.bayar) || 0) < total) {
      return setError('Uang bayar kurang dari total belanja!');
    }

    setError('');
    setProcessing(true);

    // Simpan snapshot cart & form sebelum di-reset
    const cartSnapshot = [...cart];
    const formSnapshot = { ...form };
    const waktuTransaksi = formatWaktuWIB();

    try {
      const payload = {
        nama_pelanggan: form.nama_pelanggan || 'Pelanggan Umum',
        platform: form.platform,
        metode_pembayaran: form.metode_pembayaran,
        bayar: form.metode_pembayaran === 'tunai' ? parseInt(form.bayar) : total,
        items: cart.map(c => ({ menu_id: c.id, jumlah: c.jumlah })),
      };
      const res = await axios.post('/api/transaksi', payload);

      // Simpan struk dengan data dari snapshot, bukan dari response (yang bisa campur)
      setStruk({
        ...res.data,
        kasir_nama: user.name,
        waktu_transaksi: waktuTransaksi,
        // Gunakan items dari cart snapshot untuk tampilan struk yang akurat
        items_struk: cartSnapshot.map(c => ({
          menu_nama: c.nama,
          jumlah: c.jumlah,
          harga: c.harga,
          subtotal: c.harga * c.jumlah,
        })),
        nama_pelanggan_struk: formSnapshot.nama_pelanggan || 'Pelanggan Umum',
        platform_struk: formSnapshot.platform,
        metode_struk: formSnapshot.metode_pembayaran,
        bayar_struk: formSnapshot.metode_pembayaran === 'tunai' ? parseInt(formSnapshot.bayar) : total,
        kembalian_struk: formSnapshot.metode_pembayaran === 'tunai' ? parseInt(formSnapshot.bayar) - total : 0,
        total_struk: total,
      });

      setStrukCart(cartSnapshot);
      setCart([]);
      setForm({ nama_pelanggan: '', platform: 'offline', metode_pembayaran: 'tunai', bayar: '' });
      fetchMenu();
    } catch (err) {
      setError(err.response?.data?.message || 'Transaksi gagal');
    } finally {
      setProcessing(false);
    }
  };

  const handleTutupStruk = () => {
    setStruk(null);
    setStrukCart([]);
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Menu */}
      <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-100">
        <div className="p-5 border-b border-gray-100 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-xl font-bold text-gray-900">Menu</h1>
            <span className="text-sm text-gray-400">{filteredMenu.length} item</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari menu..."
              className="input-field pl-9"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setKategori(cat)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200
                  ${kategori === cat ? 'bg-orange-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {cat === 'all' ? 'Semua' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredMenu.map(item => {
              const inCart = cart.find(c => c.id === item.id);
              const isAvailable = item.status === 'tersedia' && item.stok > 0;
              return (
                <button
                  key={item.id}
                  onClick={() => addToCart(item)}
                  disabled={!isAvailable}
                  className={`relative text-left rounded-2xl p-4 transition-all duration-200 border
                    ${isAvailable
                      ? 'bg-white hover:border-orange-300 hover:shadow-md hover:shadow-orange-50 active:scale-95 border-gray-100'
                      : 'bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed'
                    }
                    ${inCart ? 'border-orange-300 shadow-md shadow-orange-50 ring-1 ring-orange-200' : ''}
                  `}
                >
                  {inCart && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {inCart.jumlah}
                    </div>
                  )}
                  <div className="text-3xl mb-2">{item.kategori === 'Makanan' ? '🍱' : '🥤'}</div>
                  <div className="font-semibold text-gray-900 text-sm leading-tight">{item.nama}</div>
                  <div className="text-orange-500 font-bold text-sm mt-1">{formatRupiah(item.harga)}</div>
                  <div className={`text-xs mt-1.5 font-medium ${item.stok < 10 && item.stok > 0 ? 'text-amber-500' : item.stok === 0 ? 'text-red-500' : 'text-gray-400'}`}>
                    {item.stok === 0 ? '❌ Habis' : item.stok < 10 ? `⚠️ Stok: ${item.stok}` : `Stok: ${item.stok}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-80 xl:w-96 flex flex-col bg-white">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-orange-500" />
            <h2 className="font-display font-bold text-gray-900">Keranjang</h2>
            {cart.length > 0 && (
              <span className="ml-auto badge bg-orange-100 text-orange-700">{cart.length} item</span>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <div className="text-4xl mb-2">🛒</div>
              <p className="text-gray-400 text-sm">Keranjang kosong</p>
              <p className="text-gray-300 text-xs">Klik menu untuk menambahkan</p>
            </div>
          ) : cart.map(item => (
            <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-900 truncate">{item.nama}</div>
                <div className="text-orange-500 text-xs font-medium">{formatRupiah(item.harga)}</div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{item.jumlah}</span>
                <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center hover:bg-orange-600 transition-colors">
                  <Plus className="w-3 h-3 text-white" />
                </button>
              </div>
              <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-100 space-y-3">
          <div className="flex items-center justify-between py-2">
            <span className="font-semibold text-gray-700">Total Bayar</span>
            <span className="font-display text-xl font-bold text-orange-500">{formatRupiah(total)}</span>
          </div>

          <input
            value={form.nama_pelanggan}
            onChange={e => setForm({ ...form, nama_pelanggan: e.target.value })}
            placeholder="Nama pelanggan (opsional)"
            className="input-field text-sm"
          />

          <div className="grid grid-cols-2 gap-2">
            <select value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })} className="input-field text-sm">
              {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
            <select value={form.metode_pembayaran} onChange={e => setForm({ ...form, metode_pembayaran: e.target.value })} className="input-field text-sm">
              {PAYMENT_METHODS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>

          {form.metode_pembayaran === 'tunai' && (
            <div>
              <input
                type="number"
                value={form.bayar}
                onChange={e => setForm({ ...form, bayar: e.target.value })}
                placeholder="Uang yang dibayar"
                className="input-field text-sm"
              />
              {form.bayar && (
                <div className={`flex justify-between mt-1.5 px-1 text-sm ${kembalian >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  <span className="font-medium">Kembalian</span>
                  <span className="font-bold">{kembalian >= 0 ? formatRupiah(kembalian) : '❌ Kurang'}</span>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-2 rounded-xl text-xs border border-red-100">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={processing || cart.length === 0}
            className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Receipt className="w-5 h-5" />
                Proses Pembayaran
              </>
            )}
          </button>
        </div>
      </div>

      {/* Struk Modal */}
      {struk && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in no-print">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-400 p-5 text-white text-center flex-shrink-0">
              <CheckCircle className="w-10 h-10 mx-auto mb-1" />
              <div className="font-display text-lg font-bold">Pembayaran Berhasil!</div>
              <div className="text-orange-100 text-xs mt-0.5">{struk.kode_transaksi}</div>
            </div>

            {/* Struk isi — scrollable */}
            <div className="overflow-y-auto flex-1 p-5 struk-print">
              {/* Header toko */}
              <div className="text-center mb-3 pb-3 border-b border-dashed border-gray-200">
                <div className="text-xl mb-1">🦆</div>
                <div className="font-bold">Bebek Smart POS</div>
                <div className="text-xs text-gray-500">Warung Nasi Bebek Mbak Tia</div>
                <div className="text-xs text-gray-400">Jatinegara, Jakarta Timur</div>
              </div>

              {/* Info transaksi */}
              <div className="text-xs space-y-1 mb-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Pelanggan</span>
                  <span className="font-medium">{struk.nama_pelanggan_struk}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Platform</span>
                  <span className="font-medium capitalize">{struk.platform_struk}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Kasir</span>
                  <span className="font-medium">{struk.kasir_nama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Waktu</span>
                  <span className="font-medium text-right">{struk.waktu_transaksi}</span>
                </div>
              </div>

              {/* Daftar item pesanan */}
              <div className="border-t border-dashed border-gray-200 pt-3 mb-3">
                <div className="text-xs font-semibold text-gray-500 mb-2">PESANAN</div>
                <div className="space-y-1.5">
                  {struk.items_struk?.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <div>
                        <span className="font-medium">{item.menu_nama}</span>
                        <span className="text-gray-400"> x{item.jumlah}</span>
                      </div>
                      <span className="font-medium">{formatRupiah(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total & pembayaran */}
              <div className="border-t border-dashed border-gray-200 pt-3 space-y-1">
                <div className="flex justify-between font-bold text-sm">
                  <span>TOTAL</span>
                  <span className="text-orange-500">{formatRupiah(struk.total_struk)}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Metode Bayar</span>
                  <span className="capitalize font-medium">{struk.metode_struk}</span>
                </div>
                {struk.metode_struk === 'tunai' && (
                  <>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Uang Bayar</span>
                      <span className="font-medium">{formatRupiah(struk.bayar_struk)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-green-600">
                      <span>Kembalian</span>
                      <span>{formatRupiah(struk.kembalian_struk)}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="text-center mt-4 pt-3 border-t border-dashed border-gray-200 text-xs text-gray-400">
                <div>🙏 Terima kasih telah berkunjung!</div>
                <div>Jl. Jatinegara, Jakarta Timur</div>
              </div>
            </div>

            {/* Tombol aksi */}
            <div className="p-4 border-t border-gray-100 flex-shrink-0">
              <button onClick={handleTutupStruk} className="w-full btn-primary flex items-center justify-center gap-2 text-sm py-3">
                <CheckCircle className="w-4 h-4" />
                Selesai & Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
