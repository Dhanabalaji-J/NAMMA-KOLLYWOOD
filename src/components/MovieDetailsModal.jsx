import MoviePoster from './MoviePoster';

export default function MovieDetailsModal({ movie, onClose }) {
  if (!movie) return null;
  return (
    <>
      <div className="overlay" onClick={onClose}></div>
      <div className="movie-details">
        <h2>{movie.name}</h2>
        <div className="movie-detail-content">
          <MoviePoster movie={movie} alt={movie.name} className="detail-img" />
          <div className="detail-info">
            <p><strong>Year:</strong> {movie.year}</p>
            <p><strong>Certificate:</strong> {movie.certificate}</p>
            <p><strong>Genre:</strong> {movie.genre}</p>
            <p><strong>Language:</strong> {movie.language}</p>
            <p><strong>Runtime:</strong> {movie.runtime} min</p>
            <p><strong>Rating:</strong> ⭐ {movie.rating} ({movie.numberOfRatings} ratings)</p>
            <p className="description"><strong>Description:</strong> {movie.description}</p>
          </div>
        </div>
        <button className="close-btn" onClick={onClose}>Close</button>
      </div>
    </>
  );
}
