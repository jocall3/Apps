
import React, { useState, useCallback } from 'react';
import { getMovieRecommendations } from './services/geminiService';
import { MovieRecommendation } from './types';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import MovieCard from './components/MovieCard';
import Loader from './components/Loader';
import Welcome from './components/Welcome';
import ErrorDisplay from './components/ErrorDisplay';

const App: React.FC = () => {
  const [recommendations, setRecommendations] = useState<MovieRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchedMovie, setSearchedMovie] = useState<string>('');

  const handleSearch = useCallback(async (movieTitle: string) => {
    if (!movieTitle.trim()) return;

    setIsLoading(true);
    setError(null);
    setRecommendations([]);
    setSearchedMovie(movieTitle);

    try {
      const results = await getMovieRecommendations(movieTitle);
      if (results.length === 0) {
        setError('Could not find recommendations for that movie. Please try another.');
      }
      setRecommendations(results);
    } catch (err) {
      console.error(err);
      setError('An error occurred while fetching recommendations. Please check the console and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const hasSearched = searchedMovie !== '';

  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-3xl mx-auto">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        </div>
        
        <div className="mt-12">
          {isLoading && <Loader />}
          {error && <ErrorDisplay message={error} />}
          
          {!isLoading && !error && recommendations.length > 0 && (
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-cyan-400">
                Recommendations based on <span className="italic">"{searchedMovie}"</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {recommendations.map((movie) => (
                  <MovieCard key={movie.title} movie={movie} />
                ))}
              </div>
            </div>
          )}

          {!isLoading && !error && recommendations.length === 0 && !hasSearched && (
            <Welcome />
          )}
        </div>
      </main>
      <footer className="text-center py-6 text-slate-500 text-sm">
        <p>Powered by Gemini AI</p>
      </footer>
    </div>
  );
};

export default App;
