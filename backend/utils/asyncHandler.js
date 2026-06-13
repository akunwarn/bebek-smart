// Membungkus async route handler agar error otomatis ditangkap
// dan diteruskan ke error handler Express, tanpa perlu try/catch di setiap route.
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
