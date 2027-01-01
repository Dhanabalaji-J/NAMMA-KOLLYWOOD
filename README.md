# Namma Kollywood

A Tamil-cinema discovery website built with React and Vite. Browse films, explore performers and the history of Kollywood, and find trailers in one responsive interface.

<p align="center">
  <img src="https://raw.githubusercontent.com/Dhanabalaji-J/NAMMA-KOLLYWOOD/main/public/assets/images/movies/24.jpg" alt="Tamil movie poster from the Namma Kollywood movie collection" width="220" />
</p>

<p align="center">
  <a href="https://namma-kollywood.vercel.app/">Live website</a> ·
  <a href="https://github.com/Dhanabalaji-J/NAMMA-KOLLYWOOD">Source code</a>
</p>

## Features

- Browse Tamil films and explore the movie collection by year.
- Search and filter films by title, genre and year.
- Sort movie results and switch between grid and list layouts.
- Open movie details from the catalogue.
- Explore trailer listings, search and sort trailers, and play available YouTube trailers.
- Browse hero and heroine profiles and Kollywood history.
- Responsive navigation and layouts for desktop and mobile.
- Movie poster assets with fallback handling for unavailable images.

## Technology

- React 19 and JavaScript
- Vite
- React Router
- CSS
- Movie metadata and poster assets stored in the repository

## Pages

| Route | Description |
|---|---|
| `/home` | Home and featured discovery |
| `/movies` | Movie catalogue |
| `/trailers` | Trailer collection |
| `/heroes` | Actor profiles |
| `/heroines` | Actress profiles |
| `/kollywood-history` | Kollywood history |

## Run locally

**Prerequisites:** Node.js and npm.

```bash
git clone https://github.com/Dhanabalaji-J/NAMMA-KOLLYWOOD.git
cd NAMMA-KOLLYWOOD
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Create a production build:

```bash
npm run build
npm run preview
```

## Project structure

```text
src/
  components/   Shared UI components
  data/         Movie data organised by year
  pages/        Main application pages
  services/     Movie data and service helpers
  *.css         Application styles
public/
  assets/       Movie posters and static assets
```

## Deployment

The project is configured for Vercel. The deployed site is available at [namma-kollywood.vercel.app](https://namma-kollywood.vercel.app/).

## Notes

- Movie information and poster files are maintained in the repository. Availability and correctness of individual third-party trailer links may vary.
- This project is an informational discovery experience; it does not host or stream copyrighted films.

## Author

Dhanabalaji J
