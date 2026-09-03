import movies2010 from "../data/movies2010";
import movies2011 from "../data/movies2011";
import movies2012 from "../data/movies2012";
import movies2013 from "../data/movies2013";
import movies2014 from "../data/movies2014";
import movies2015 from "../data/movies2015";
import movies2016 from "../data/movies2016";
import movies2017 from "../data/movies2017";
import movies2018 from "../data/movies2018";
import movies2019 from "../data/movies2019";
import movies2020 from "../data/movies2020";
import movies2021 from "../data/movies2021";
import movies2022 from "../data/movies2022";
import movies2023 from "../data/movies2023";
import movies2024 from "../data/movies2024";
import movies2025 from "../data/movies2025";

const movieData = [
  ...movies2010,
  ...movies2011,
  ...movies2012,
  ...movies2013,
  ...movies2014,
  ...movies2015,
  ...movies2016,
  ...movies2017,
  ...movies2018,
  ...movies2019,
  ...movies2020,
  ...movies2021,
  ...movies2022,
  ...movies2023,
  ...movies2024,
  ...movies2025,
  
];
const uniqueMovieData = Array.from(
  new Map(
    movieData.map(movie => [
      `${movie.name?.trim().toLowerCase()}-${movie.year}`,
      movie
    ])
  ).values()
);

export function getAllMovies() {
  return uniqueMovieData;
}

export function getMoviesByCategory(category) {
  return uniqueMovieData.filter(movie =>
    movie.category?.some(
      cat => cat.toLowerCase() === category.toLowerCase()
    )
  );
}

export function getMovieDetails(movieName) {
  return uniqueMovieData.find(
    movie => movie.name === movieName
  );
}

export function searchMovies(query) {
  const searchTerm = query.toLowerCase().trim();

  if (!searchTerm) return [];

  return uniqueMovieData.filter(movie =>
    movie.name.toLowerCase().includes(searchTerm) ||
    movie.genre?.toString().toLowerCase().includes(searchTerm) ||
    movie.language?.toLowerCase().includes(searchTerm) ||
    movie.description?.toLowerCase().includes(searchTerm) ||
    String(movie.year).includes(searchTerm)
  );
}
