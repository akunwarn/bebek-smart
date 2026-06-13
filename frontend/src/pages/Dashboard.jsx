import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  TrendingUp, ShoppingBag, Package, AlertTriangle,
  Star, RefreshCw, Utensils, Smartphone, Truck
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const platformConfig = {
  offline: { label: 'Offline', color: 'bg-gray-100 text-gray-700', icon: '🏪' },
  gofood: { label: 'GoFood', color: 'bg-red-100 text-red-700', icon: '🛵' },
  grabfood: { label: 'GrabFood', color: 'bg-green-100 text-green-700', icon: '🟢' },
  shopeefood: { label: 'ShopeeFood', color: 'bg-orange-100 text-orange-700', icon: '🧡' },
};

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
}

function formatDate(dateStr) {
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(dateStr));
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 shadow-lg rounded-xl p-3">
        <p className="text-xs text-gray-500 mb-1">{formatDate(label)}</p>
        <p className="font-bold text-orange-500 text-sm">{formatRupiah(payload[0].value)}</p>
        <p className="text-xs text-gray-400">{payload[1]?.value} transaksi</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [chart, setChart] = useState([]);
  const [todayTrx, setTodayTrx] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dashRes, chartRes, trxRes] = await Promise.all([
        axios.get('/api/laporan/dashboard'),
        axios.get('/api/laporan/chart/revenue'),
        axios.get('/api/transaksi/today'),
      ]);
      setData(dashRes.data);
      setChart(chartRes.data);
      setTodayTrx(trxRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="text-4xl mb-3">🦆</div>
        <div className="text-orange-500 font-semibold animate-pulse">Memuat data...</div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(new Date())}
          </p>
        </div>
        <button onClick={fetchData} className="btn-secondary flex items-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card bg-gradient-to-br from-orange-500 to-orange-400 text-white border-0">
          <div className="flex items-center justify-between mb-3">
            <span className="text-orange-100 text-sm font-medium">Total Omset Hari Ini</span>
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-display font-bold">{formatRupiah(data?.today?.total_omset || 0)}</div>
          <div className="text-orange-100 text-xs mt-1">{data?.today?.total_transaksi || 0} transaksi selesai</div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-500 text-sm font-medium">Transaksi Hari Ini</span>
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <div className="text-3xl font-display font-bold text-gray-900">{data?.today?.total_transaksi || 0}</div>
          <div className="text-gray-400 text-xs mt-1">{data?.today?.total_items || 0} item terjual</div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-500 text-sm font-medium">Stok Menipis</span>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${data?.low_stock?.length > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
              <AlertTriangle className={`w-5 h-5 ${data?.low_stock?.length > 0 ? 'text-red-500' : 'text-green-500'}`} />
            </div>
          </div>
          <div className="text-3xl font-display font-bold text-gray-900">{data?.low_stock?.length || 0}</div>
          <div className="text-gray-400 text-xs mt-1">menu dengan stok {"<"} 10</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-gray-900">Pendapatan 7 Hari Terakhir</h3>
              <p className="text-xs text-gray-400 mt-0.5">Grafik pendapatan harian</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chart} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
              <XAxis dataKey="tanggal" tickFormatter={formatDate} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="omset" fill="#f97316" radius={[6, 6, 0, 0]} />
              <Bar dataKey="transaksi" fill="#fed7aa" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Low Stock Alert */}
          {data?.low_stock?.length > 0 && (
            <div className="card border-red-100 bg-red-50">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <h3 className="font-semibold text-red-700 text-sm">⚠️ Stok Menipis</h3>
              </div>
              <div className="space-y-2">
                {data.low_stock.map(item => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">{item.nama}</span>
                    <span className={`badge ${item.stok === 0 ? 'bg-red-200 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {item.stok === 0 ? 'Habis' : `${item.stok} sisa`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Best Seller */}
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 text-orange-500" />
              <h3 className="font-semibold text-gray-900 text-sm">Menu Terlaris Hari Ini</h3>
            </div>
            {data?.best_seller_today?.length > 0 ? (
              <div className="space-y-2">
                {data.best_seller_today.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0
                      ${i === 0 ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-700 truncate">{item.menu_nama}</div>
                    </div>
                    <div className="badge bg-orange-50 text-orange-700">{item.total_terjual} terjual</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Belum ada penjualan hari ini</p>
            )}
          </div>
        </div>
      </div>

      {/* Platform Breakdown */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-gray-900">Platform Hari Ini</h3>
            <p className="text-xs text-gray-400 mt-0.5">Breakdown pesanan per platform</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(platformConfig).map(([key, cfg]) => {
            const found = data?.platform_breakdown?.find(p => p.platform === key);
            return (
              <div key={key} className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">{cfg.icon}</div>
                <div className="font-semibold text-gray-900 text-sm">{cfg.label}</div>
                <div className="text-2xl font-display font-bold text-gray-900 mt-1">{found?.jumlah || 0}</div>
                <div className="text-xs text-gray-500 mt-0.5">{found ? formatRupiah(found.omset) : 'Rp 0'}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Transaksi Hari Ini</h3>
          <span className="badge bg-orange-100 text-orange-700">{todayTrx.length} transaksi</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th className="pb-3 font-semibold">Kode</th>
                <th className="pb-3 font-semibold">Pelanggan</th>
                <th className="pb-3 font-semibold">Platform</th>
                <th className="pb-3 font-semibold">Pembayaran</th>
                <th className="pb-3 font-semibold text-right">Total</th>
                <th className="pb-3 font-semibold text-right">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {todayTrx.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-gray-400">Belum ada transaksi hari ini</td></tr>
              ) : todayTrx.slice(0, 10).map(trx => {
                const cfg = platformConfig[trx.platform] || platformConfig.offline;
                return (
                  <tr key={trx.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 font-mono text-xs text-gray-600">{trx.kode_transaksi}</td>
                    <td className="py-3 text-gray-700">{trx.nama_pelanggan}</td>
                    <td className="py-3">
                      <span className={`badge ${cfg.color}`}>{cfg.icon} {cfg.label}</span>
                    </td>
                    <td className="py-3 capitalize text-gray-600">{trx.metode_pembayaran}</td>
                    <td className="py-3 text-right font-semibold text-gray-900">{formatRupiah(trx.total)}</td>
                    <td className="py-3 text-right text-gray-400 text-xs">
                      {new Date(trx.created_at).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour:'2-digit', minute:'2-digit' }) + ' WIB'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
