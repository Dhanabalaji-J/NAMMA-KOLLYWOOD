import movies2010 from "../data/movies2010";

const movieData = [
  ...movies2010
];

export function getAllMovies() {
  return movieData;
}

export function getMoviesByCategory(category) {
  return movieData.filter(movie =>
    movie.category?.some(
      cat => cat.toLowerCase() === category.toLowerCase()
    )
  );
}

export function getMovieDetails(movieName) {
  return movieData.find(
    movie => movie.name === movieName
  );
}

export function searchMovies(query) {
  const searchTerm = query.toLowerCase().trim();

  if (!searchTerm) return [];

  return movieData.filter(movie =>
    movie.name.toLowerCase().includes(searchTerm) ||
    movie.genre?.toLowerCase().includes(searchTerm) ||
    movie.language?.toLowerCase().includes(searchTerm) ||
    movie.description?.toLowerCase().includes(searchTerm) ||
    String(movie.year).includes(searchTerm)
  );
}