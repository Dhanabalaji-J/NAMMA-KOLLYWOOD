import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Movies from './pages/Movies';
import Heroes from './pages/Heroes';
import Heroines from './pages/Heroines';
import KollywoodHistory from './pages/KollywoodHistory';
import Trailers from './pages/Trailers';
import './styles.css';
import './refresh.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/trailers" element={<Trailers />} />
        <Route path="/heroes" element={<Heroes />} />
        <Route path="/heroines" element={<Heroines />} />
        <Route path="/kollywood-history" element={<KollywoodHistory />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
