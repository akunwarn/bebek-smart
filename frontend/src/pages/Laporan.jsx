import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Filter, RefreshCw, TrendingUp, Receipt, Star, Printer } from 'lucide-react';

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
}

function formatTanggalIndo(str) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric', month: 'long', year: 'numeric'
  }).format(new Date(str));
}

function formatTanggalPendek(str) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric', month: 'short'
  }).format(new Date(str));
}

function formatWaktuWIB(str) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).format(new Date(str)) + ' WIB';
}

const platformConfig = {
  offline:    { label: 'Offline',    icon: '🏪', color: 'bg-gray-100 text-gray-700' },
  gofood:     { label: 'GoFood',     icon: '🛵', color: 'bg-red-100 text-red-700' },
  grabfood:   { label: 'GrabFood',   icon: '🟢', color: 'bg-green-100 text-green-700' },
  shopeefood: { label: 'ShopeeFood', icon: '🧡', color: 'bg-orange-100 text-orange-700' },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 shadow-lg rounded-xl p-3 text-sm">
        <p className="text-gray-500 text-xs mb-1">{formatTanggalPendek(label)}</p>
        <p className="font-bold text-orange-500">{formatRupiah(payload[0]?.value || 0)}</p>
      </div>
    );
  }
  return null;
};

export default function Laporan() {
  const [laporan, setLaporan] = useState(null);
  const [chart, setChart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    tanggal: new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }),
    platform: 'all',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [lapRes, chartRes] = await Promise.all([
        axios.get('/api/laporan/harian', { params: filters }),
        axios.get('/api/laporan/chart/revenue'),
      ]);
      setLaporan(lapRes.data);
      setChart(chartRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handlePrint = () => window.print();

  return (
    <div className="p-6 space-y-6 animate-fade-in">

      {/* ===== LAYAR (no-print) ===== */}
      <div className="no-print">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Laporan Keuangan</h1>
            <p className="text-gray-500 text-sm mt-0.5">Analisis pendapatan dan transaksi harian</p>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchData} className="btn-secondary p-2.5">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={handlePrint} className="btn-primary flex items-center gap-2 text-sm">
              <Printer className="w-4 h-4" />
              Cetak Laporan
            </button>
          </div>
        </div>

        {/* Filter */}
        <div className="card mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="font-semibold text-gray-700 text-sm">Filter</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Tanggal</label>
              <input type="date" value={filters.tanggal}
                onChange={e => setFilters({ ...filters, tanggal: e.target.value })}
                className="input-field text-sm" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Platform</label>
              <select value={filters.platform}
                onChange={e => setFilters({ ...filters, platform: e.target.value })}
                className="input-field text-sm">
                <option value="all">Semua Platform</option>
                <option value="offline">🏪 Offline</option>
                <option value="gofood">🛵 GoFood</option>
                <option value="grabfood">🟢 GrabFood</option>
                <option value="shopeefood">🧡 ShopeeFood</option>
              </select>
            </div>
            <div className="flex items-end">
              <button onClick={fetchData} className="btn-primary text-sm px-6">Terapkan</button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="card bg-gradient-to-br from-orange-500 to-orange-400 text-white border-0">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-orange-100" />
              <span className="text-orange-100 text-sm">Total Pendapatan</span>
            </div>
            <div className="text-3xl font-display font-bold">{formatRupiah(laporan?.summary?.total_omset || 0)}</div>
            <div className="text-orange-100 text-xs mt-1">{formatTanggalIndo(filters.tanggal)}</div>
          </div>
          <div className="card">
            <div className="flex items-center gap-2 mb-2">
              <Receipt className="w-5 h-5 text-blue-500" />
              <span className="text-gray-500 text-sm">Jumlah Transaksi</span>
            </div>
            <div className="text-3xl font-display font-bold text-gray-900">{laporan?.summary?.total_transaksi || 0}</div>
            <div className="text-gray-400 text-xs mt-1">transaksi selesai</div>
          </div>
          <div className="card">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5 text-amber-500" />
              <span className="text-gray-500 text-sm">Menu Terlaris</span>
            </div>
            <div className="text-xl font-display font-bold text-gray-900 truncate">
              {laporan?.top_menu?.[0]?.menu_nama || '-'}
            </div>
            <div className="text-gray-400 text-xs mt-1">
              {laporan?.top_menu?.[0] ? `${laporan.top_menu[0].total_terjual} terjual` : 'Belum ada data'}
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="card mb-6">
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900">Pendapatan 7 Hari Terakhir</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
              <XAxis dataKey="tanggal" tickFormatter={formatTanggalPendek} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="omset" stroke="#f97316" strokeWidth={2.5} dot={{ fill: '#f97316', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Tabel Transaksi */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Daftar Transaksi</h3>
            <span className="badge bg-gray-100 text-gray-600">{laporan?.transaksi?.length || 0} transaksi</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="pb-2 font-semibold">Kode</th>
                  <th className="pb-2 font-semibold">Pelanggan</th>
                  <th className="pb-2 font-semibold">Platform</th>
                  <th className="pb-2 font-semibold">Waktu</th>
                  <th className="pb-2 font-semibold">Metode</th>
                  <th className="pb-2 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr><td colSpan={6} className="py-6 text-center text-gray-400">Memuat...</td></tr>
                ) : !laporan?.transaksi?.length ? (
                  <tr><td colSpan={6} className="py-8 text-center text-gray-400">Tidak ada transaksi pada tanggal ini</td></tr>
                ) : laporan.transaksi.map(trx => {
                  const cfg = platformConfig[trx.platform] || platformConfig.offline;
                  return (
                    <tr key={trx.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-2.5 font-mono text-xs text-gray-500">{trx.kode_transaksi}</td>
                      <td className="py-2.5 text-gray-700">{trx.nama_pelanggan}</td>
                      <td className="py-2.5">
                        <span className={`badge text-xs ${cfg.color}`}>{cfg.icon} {cfg.label}</span>
                      </td>
                      <td className="py-2.5 text-xs text-gray-400">{formatWaktuWIB(trx.created_at)}</td>
                      <td className="py-2.5 capitalize text-gray-500 text-xs">{trx.metode_pembayaran}</td>
                      <td className="py-2.5 text-right font-semibold text-orange-500">{formatRupiah(trx.total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ===== PRINT ONLY (hanya muncul saat print) ===== */}
      <div className="hidden print:block text-black text-sm" style={{ fontFamily: 'Arial, sans-serif' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid black', paddingBottom: '10px', marginBottom: '10px' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>🦆 BEBEK SMART POS</div>
          <div>Warung Nasi Bebek Mbak Tia</div>
          <div style={{ fontSize: '12px' }}>Jatinegara, Jakarta Timur</div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '10px' }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>LAPORAN HARIAN</div>
          <div>{formatTanggalIndo(filters.tanggal)}</div>
          {filters.platform !== 'all' && <div>Platform: {platformConfig[filters.platform]?.label}</div>}
          <div style={{ fontSize: '11px', color: '#666' }}>Dicetak: {new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'full', timeStyle: 'short' }).format(new Date())} WIB</div>
        </div>

        {/* Ringkasan */}
        <div style={{ border: '1px solid #ccc', padding: '8px', marginBottom: '12px', borderRadius: '4px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>RINGKASAN</div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Total Pendapatan</span>
            <span style={{ fontWeight: 'bold' }}>{formatRupiah(laporan?.summary?.total_omset || 0)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Jumlah Transaksi</span>
            <span style={{ fontWeight: 'bold' }}>{laporan?.summary?.total_transaksi || 0} transaksi</span>
          </div>
          {laporan?.top_menu?.[0] && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Menu Terlaris</span>
              <span style={{ fontWeight: 'bold' }}>{laporan.top_menu[0].menu_nama} ({laporan.top_menu[0].total_terjual}x)</span>
            </div>
          )}
        </div>

        {/* Tabel transaksi */}
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>DETAIL TRANSAKSI</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr style={{ background: '#f0f0f0' }}>
              <th style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'left' }}>Kode</th>
              <th style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'left' }}>Pelanggan</th>
              <th style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'left' }}>Platform</th>
              <th style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'left' }}>Waktu</th>
              <th style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'left' }}>Metode</th>
              <th style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {laporan?.transaksi?.length ? laporan.transaksi.map((trx, i) => (
              <tr key={trx.id} style={{ background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                <td style={{ border: '1px solid #ccc', padding: '4px 6px', fontFamily: 'monospace', fontSize: '11px' }}>{trx.kode_transaksi}</td>
                <td style={{ border: '1px solid #ccc', padding: '4px 6px' }}>{trx.nama_pelanggan}</td>
                <td style={{ border: '1px solid #ccc', padding: '4px 6px', textTransform: 'capitalize' }}>{trx.platform}</td>
                <td style={{ border: '1px solid #ccc', padding: '4px 6px' }}>{formatWaktuWIB(trx.created_at)}</td>
                <td style={{ border: '1px solid #ccc', padding: '4px 6px', textTransform: 'capitalize' }}>{trx.metode_pembayaran}</td>
                <td style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'right', fontWeight: 'bold' }}>{formatRupiah(trx.total)}</td>
              </tr>
            )) : (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '8px', color: '#666' }}>Tidak ada transaksi</td></tr>
            )}
          </tbody>
          <tfoot>
            <tr style={{ background: '#fff3e0', fontWeight: 'bold' }}>
              <td colSpan={5} style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'right' }}>TOTAL</td>
              <td style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'right' }}>{formatRupiah(laporan?.summary?.total_omset || 0)}</td>
            </tr>
          </tfoot>
        </table>

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '11px', color: '#666', borderTop: '1px solid #ccc', paddingTop: '8px' }}>
          Dokumen ini dicetak dari Bebek Smart POS — Warung Nasi Bebek Mbak Tia
        </div>
      </div>

    </div>
  );
}
