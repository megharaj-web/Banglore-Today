import React, { useState, useEffect } from 'react';
import { fetchCityInfo } from './services/geminiService';
import type { Source } from './types';
import Loader from './components/Loader';
import SourceList from './components/SourceList';

const App: React.FC = () => {
  const [weather, setWeather] = useState<string>('');
  const [news, setNews] = useState<string>('');
  const [worldNews, setWorldNews] = useState<string>('');
  const [politicalNews, setPoliticalNews] = useState<string>('');
  const [sportsNews, setSportsNews] = useState<string>('');
  const [stockNews, setStockNews] = useState<string>('');
  const [events, setEvents] = useState<string>('');
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [cityQuery, setCityQuery] = useState<string>('New York');
  const [currentCity, setCurrentCity] = useState<string>('New York');

  useEffect(() => {
    if (!currentCity) {
      setLoading(false);
      return;
    }

    const getInfo = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchCityInfo(currentCity);
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const extractedSources: Source[] = groundingChunks
          .map((chunk: any) => ({
            uri: chunk.web?.uri,
            title: chunk.web?.title,
          }))
          .filter((source: Source) => source.uri && source.title);
        
        setSources(extractedSources);

        let responseText = response.text.trim();
        if (responseText.startsWith('```json')) {
          responseText = responseText.substring(7, responseText.length - 3).trim();
        } else if (responseText.startsWith('```')) {
            responseText = responseText.substring(3, responseText.length - 3).trim();
        }

        try {
            const data = JSON.parse(responseText);
            setWeather(data.weatherForecast || 'No weather data available.');
            setNews(data.recentNews || 'No news data available.');
            setPoliticalNews(data.politicalNews || 'No political news data available.');
            setWorldNews(data.worldNews || 'No world news data available.');
            setSportsNews(data.sportsNews || 'No sports news data available.');
            setStockNews(data.stockMarketNews || 'No stock market news data available.');
            setEvents(data.upcomingEvents || 'No upcoming events data available.');
        } catch (parseError) {
             console.error("Failed to parse JSON response:", responseText);
             setError(`Failed to process the information for ${currentCity}. The AI response was not in the expected format.`);
             setWeather("");
             setNews("");
             setPoliticalNews("");
             setWorldNews("");
             setSportsNews("");
             setStockNews("");
             setEvents("");
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch data. Please check your connection or API key.');
      } finally {
        setLoading(false);
      }
    };

    getInfo();
  }, [currentCity]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (cityQuery.trim() && cityQuery.trim().toLowerCase() !== currentCity.toLowerCase()) {
      setCurrentCity(cityQuery.trim());
    }
  };

  const capitalize = (s: string) => {
    if (typeof s !== 'string' || s.length === 0) return ''
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  }

  return (
    <div className="min-h-screen text-gray-900 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-indigo-600">
            {capitalize(currentCity)} Today
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            AI-Powered Weather, News & Events Updates for any city in the world
          </p>
        </header>

        <form onSubmit={handleSearch} className="mb-8 flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
            <input
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder="Enter any city (e.g., London, Tokyo)"
              className="w-full px-4 py-3 rounded-lg bg-white text-gray-900 placeholder-gray-500 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              aria-label="City search input"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-50 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed"
              disabled={loading || !cityQuery.trim()}
              aria-label="Search city"
            >
              Search
            </button>
        </form>

        <main>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader />
            </div>
          ) : error ? (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center">
              <p className="font-bold">An Error Occurred</p>
              <p>{error}</p>
            </div>
          ) : (
            (weather || news || worldNews || sportsNews || stockNews || events || politicalNews) && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h2 className="text-2xl font-bold mb-4 text-indigo-600 flex items-center">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  </svg>
                  Weather Forecast
                </h2>
                <p className="text-gray-700 leading-relaxed">{weather}</p>
              </div>

              <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/80">
                 <h2 className="text-2xl font-bold mb-4 text-purple-600 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 12h6m-1 8h.01" />
                    </svg>
                    Recent News
                </h2>
                <p className="text-gray-700 leading-relaxed">{news}</p>
              </div>

              <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h2 className="text-2xl font-bold mb-4 text-slate-600 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                  </svg>
                  Political News
                </h2>
                <p className="text-gray-700 leading-relaxed">{politicalNews}</p>
              </div>
              
              <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h2 className="text-2xl font-bold mb-4 text-cyan-600 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 18a9 9 0 009-9m-9 9a9 9 0 00-9-9" />
                  </svg>
                  World News
                </h2>
                <p className="text-gray-700 leading-relaxed">{worldNews}</p>
              </div>

              <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h2 className="text-2xl font-bold mb-4 text-orange-500 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Sports News
                </h2>
                <p className="text-gray-700 leading-relaxed">{sportsNews}</p>
              </div>

              <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h2 className="text-2xl font-bold mb-4 text-yellow-500 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  Stock Market News
                </h2>
                <p className="text-gray-700 leading-relaxed">{stockNews}</p>
              </div>
              
              <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h2 className="text-2xl font-bold mb-4 text-green-600 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Upcoming Events
                </h2>
                <p className="text-gray-700 leading-relaxed">{events}</p>
              </div>

              {sources.length > 0 && <SourceList sources={sources} />}
            </div>
            )
          )}
        </main>
      </div>
    </div>
  );
};

export default App;