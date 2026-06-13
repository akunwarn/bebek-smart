import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import App from './App.jsx';
import './index.css';

// ===== Konfigurasi alamat Backend =====
// - Saat development lokal (npm run dev): VITE_API_URL kosong, request ke "/api/..."
//   akan diteruskan via proxy Vite ke http://localhost:3001 (lihat vite.config.js)
// - Saat production (dideploy di Vercel): isi VITE_API_URL dengan URL backend Render,
//   contoh: https://bebek-smart-api.onrender.com
axios.defaults.baseURL = import.meta.env.VITE_API_URL || '';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
