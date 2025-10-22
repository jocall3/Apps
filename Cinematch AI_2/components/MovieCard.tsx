
import React from 'react';
import { MovieRecommendation } from '../types';

interface MovieCardProps {
  movie: MovieRecommendation;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  // Use a hash of the movie title to get a consistent "random" image from picsum
  const getHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash % 1000); // Keep it within a reasonable range for picsum's seed
  };

  const imageId = getHash(movie.title);
  const imageUrl = `https://picsum.photos/seed/${imageId}/400/600`;

  return (
    <div className="bg-slate-800 rounded-lg overflow-hidden shadow-lg shadow-black/30 transform hover:-translate-y-2 transition-transform duration-300 ease-in-out group">
      <div className="relative">
        <img
          src={imageUrl}
          alt={`Poster for ${movie.title}`}
          className="w-full h-96 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-4">
          <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors duration-300">
            {movie.title}
          </h3>
          <p className="text-slate-400 font-semibold">{movie.year}</p>
        </div>
      </div>
      <div className="p-5">
        <p className="text-slate-300 text-sm leading-relaxed">{movie.description}</p>
      </div>
    </div>
  );
};

export default MovieCard;
