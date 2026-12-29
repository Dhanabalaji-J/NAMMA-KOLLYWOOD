import React from 'react';

function makeFallbackPoster(title, year) {
  const safeTitle = String(title || 'Tamil Cinema')
    .replace(/[&<>"]/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
    })[character]);
  const safeYear = String(year || 'KOLLYWOOD');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#171717"/><stop offset="1" stop-color="#55401b"/></linearGradient></defs>
    <rect width="600" height="900" fill="url(#g)"/>
    <circle cx="470" cy="160" r="190" fill="#e8ad24" opacity=".12"/>
    <circle cx="90" cy="780" r="220" fill="#e8ad24" opacity=".08"/>
    <text x="50%" y="43%" fill="#e8ad24" font-family="Arial,sans-serif" font-size="28" font-weight="700" letter-spacing="8" text-anchor="middle">NAMMA KOLLYWOOD</text>
    <path d="M120 475h360" stroke="#e8ad24" stroke-width="3" opacity=".7"/>
    <text x="50%" y="550" fill="#fff" font-family="Arial,sans-serif" font-size="38" font-weight="700" text-anchor="middle">${safeTitle.slice(0, 26)}</text>
    <text x="50%" y="610" fill="#d8c9a6" font-family="Arial,sans-serif" font-size="24" text-anchor="middle">${safeYear}</text>
    <text x="50%" y="820" fill="#d8c9a6" font-family="Arial,sans-serif" font-size="18" letter-spacing="5" text-anchor="middle">TAMIL CINEMA</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export default function MoviePoster({ movie, className = '', ...imageProps }) {
  const title = movie?.name || 'Tamil Cinema';
  const year = movie?.year || '';
  const filename = String(movie?.imgUrl || '').replace(/^\/+/, '');
  const source = filename.startsWith('assets/images/movies/')
    ? `/${filename}`
    : `/assets/images/movies/${filename}`;

  return (
    <img
      {...imageProps}
      className={className}
      src={source}
      alt={imageProps.alt || `${title} movie poster`}
      loading={imageProps.loading || 'lazy'}
      decoding="async"
      onError={event => {
        if (event.currentTarget.dataset.fallbackApplied) return;
        event.currentTarget.dataset.fallbackApplied = 'true';
        event.currentTarget.src = makeFallbackPoster(title, year);
      }}
    />
  );
}
