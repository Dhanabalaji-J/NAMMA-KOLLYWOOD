import { useEffect, useRef } from 'react';
import MoviePoster from './MoviePoster';

export default function MovieDetailsModal({ movie, onClose }) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!movie) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [movie, onClose]);

  if (!movie) return null;

  return (
    <>
      <button
        type="button"
        className="overlay"
        aria-label="Close movie details"
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        className="movie-details"
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-dialog-title"
        tabIndex={-1}
      >
        <h2 id="movie-dialog-title">{movie.name}</h2>
        <div className="movie-detail-content">
          <MoviePoster movie={movie} alt={`${movie.name} movie poster`} className="detail-img" />
          <div className="detail-info">
            <p><strong>Year:</strong> {movie.year || 'Not available'}</p>
            <p><strong>Certificate:</strong> {movie.certificate || 'Not available'}</p>
            <p><strong>Genre:</strong> {Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre || 'Not available'}</p>
            <p><strong>Language:</strong> {movie.language || 'Not available'}</p>
            <p><strong>Runtime:</strong> {movie.runtime ? `${movie.runtime} min` : 'Not available'}</p>
            <p><strong>Rating:</strong> {movie.rating ?? 'Not rated'}{movie.numberOfRatings ? ` (${movie.numberOfRatings} ratings)` : ''}</p>
            <p className="description"><strong>Description:</strong> {movie.description || 'No description is available for this movie yet.'}</p>
          </div>
        </div>
        <button ref={closeButtonRef} type="button" className="close-btn" onClick={onClose}>
          Close
        </button>
      </section>
    </>
  );
}
