const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { nowWIB } = require('../database');

// Tanggal hari ini WIB format YYYY-MM-DD
function todayWIB() {
  return nowWIB().toISOString().split('T')[0];
}

// PostgreSQL mengembalikan hasil SUM()/COUNT() sebagai string (bigint).
// Helper ini mengubahnya jadi number agar aman dipakai di frontend.
function num(v) { return v === null || v === undefined ? 0 : Number(v); }

module.exports = ({ db, dbGet, dbAll }) => {
  router.get('/dashboard', authenticate, asyncHandler(async (req, res) => {
    const like = todayWIB() + '%';

    const todaySummary = await dbGet(db,
      "SELECT COUNT(*) as total_transaksi, COALESCE(SUM(total), 0) as total_omset FROM transaksi WHERE created_at LIKE ? AND status = 'selesai'",
      [like]
    );

    const itemsSold = await dbGet(db,
      "SELECT COALESCE(SUM(td.jumlah), 0) as total_items FROM transaksi_detail td JOIN transaksi t ON td.transaksi_id = t.id WHERE t.created_at LIKE ? AND t.status = 'selesai'",
      [like]
    );

    const lowStock = await dbAll(db, 'SELECT * FROM menu WHERE stok < 10 ORDER BY stok ASC');

    const bestSellerRaw = await dbAll(db,
      "SELECT td.menu_nama, SUM(td.jumlah) as total_terjual FROM transaksi_detail td JOIN transaksi t ON td.transaksi_id = t.id WHERE t.created_at LIKE ? AND t.status = 'selesai' GROUP BY td.menu_nama ORDER BY total_terjual DESC LIMIT 5",
      [like]
    );

    const platformBreakdownRaw = await dbAll(db,
      "SELECT platform, COUNT(*) as jumlah, SUM(total) as omset FROM transaksi WHERE created_at LIKE ? AND status = 'selesai' GROUP BY platform",
      [like]
    );

    res.json({
      today: {
        total_transaksi: num(todaySummary.total_transaksi),
        total_omset: num(todaySummary.total_omset),
        total_items: num(itemsSold.total_items),
      },
      low_stock: lowStock,
      best_seller_today: bestSellerRaw.map(r => ({ menu_nama: r.menu_nama, total_terjual: num(r.total_terjual) })),
      platform_breakdown: platformBreakdownRaw.map(r => ({ platform: r.platform, jumlah: num(r.jumlah), omset: num(r.omset) })),
    });
  }));

  router.get('/chart/revenue', authenticate, asyncHandler(async (req, res) => {
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const wib = nowWIB();
      wib.setUTCDate(wib.getUTCDate() - i);
      const dateStr = wib.toISOString().split('T')[0];
      const like = dateStr + '%';

      const row = await dbGet(db,
        "SELECT COALESCE(SUM(total), 0) as omset, COUNT(*) as transaksi FROM transaksi WHERE created_at LIKE ? AND status = 'selesai'",
        [like]
      );
      result.push({ tanggal: dateStr, omset: num(row?.omset), transaksi: num(row?.transaksi) });
    }
    res.json(result);
  }));

  router.get('/harian', authenticate, asyncHandler(async (req, res) => {
    const { platform } = req.query;
    const tanggal = req.query.tanggal || todayWIB();
    const like = tanggal + '%';

    let sql = `SELECT * FROM transaksi WHERE created_at LIKE ?`;
    const params = [like];
    if (platform && platform !== 'all') { sql += ' AND platform = ?'; params.push(platform); }
    sql += ' ORDER BY created_at DESC';

    const trx = await dbAll(db, sql, params);

    let sumSql = "SELECT COUNT(*) as total_transaksi, COALESCE(SUM(total), 0) as total_omset FROM transaksi WHERE created_at LIKE ? AND status = 'selesai'";
    const sumParams = [like];
    if (platform && platform !== 'all') { sumSql += ' AND platform = ?'; sumParams.push(platform); }
    const summaryRaw = await dbGet(db, sumSql, sumParams);
    const summary = { total_transaksi: num(summaryRaw.total_transaksi), total_omset: num(summaryRaw.total_omset) };

    const topMenuRaw = await dbAll(db,
      "SELECT td.menu_nama, SUM(td.jumlah) as total_terjual, SUM(td.subtotal) as total_omset FROM transaksi_detail td JOIN transaksi t ON td.transaksi_id = t.id WHERE t.created_at LIKE ? AND t.status = 'selesai' GROUP BY td.menu_nama ORDER BY total_terjual DESC LIMIT 5",
      [like]
    );
    const topMenu = topMenuRaw.map(r => ({ menu_nama: r.menu_nama, total_terjual: num(r.total_terjual), total_omset: num(r.total_omset) }));

    res.json({ tanggal, transaksi: trx, summary, top_menu: topMenu });
  }));

  return router;
};
