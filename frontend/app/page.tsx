"use client";

import { useState, useEffect } from "react";
import { useQuery, useLazyQuery } from "@apollo/client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { GET_ME, GET_RECOMMENDATIONS } from "@/lib/graphql/queries";
import { motion } from "framer-motion";
import ShowCardSkeleton from "@/components/ShowCardSkeleton";

interface TVShow {
  id: string;
  name: string;
  overview: string;
  posterPath: string;
  episodeRunTime: number;
}

const GENRES = [
  { value: "", label: "All Genres" },
  { value: "action", label: "Action" },
  { value: "adventure", label: "Adventure" },
  { value: "animation", label: "Animation" },
  { value: "comedy", label: "Comedy" },
  { value: "crime", label: "Crime" },
  { value: "documentary", label: "Documentary" },
  { value: "drama", label: "Drama" },
  { value: "fantasy", label: "Fantasy" },
  { value: "horror", label: "Horror" },
  { value: "mystery", label: "Mystery" },
  { value: "romance", label: "Romance" },
  { value: "science-fiction", label: "Sci-Fi" },
  { value: "thriller", label: "Thriller" },
];

export default function HomePage() {
  const router = useRouter();
  const [timeAvailable, setTimeAvailable] = useState<number>(30);
  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [shows, setShows] = useState<TVShow[]>([]);
  
  // Check token on mount - synchronously to avoid flicker
  const hasToken = typeof window !== 'undefined' && !!localStorage.getItem("token");
  
  // Fetch user data if token exists
  const { data: userData, error: userError } = useQuery(GET_ME, {
    skip: !hasToken,
  });

  const [getRecommendations, { loading: recsLoading }] = useLazyQuery(GET_RECOMMENDATIONS);

  // Handle authentication errors - remove invalid token
  useEffect(() => {
    if (userError && hasToken) {
      localStorage.removeItem("token");
      router.refresh();
    }
  }, [userError, hasToken, router]);

  useEffect(() => {
    if (timeAvailable > 0) {
      handleSearch();
    }
  }, []);

  const handleSearch = async () => {
    try {
      const { data } = await getRecommendations({
        variables: { 
          timeAvailable,
          genre: selectedGenre || null
        },
      });
      setShows(data?.recommendations || []);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-primary-light/20 to-coral-light/30">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl md:text-3xl font-bold text-navy">Time-Fit TV</h1>
            <div className="flex items-center gap-4">
              {hasToken && userData?.me ? (
                <>
                  <span className="text-sm text-gray-600 hidden sm:inline">
                    Welcome, {userData.me.username}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-coral hover:bg-coral-dark text-white rounded-lg transition-colors text-sm font-semibold"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => router.push("/login")}
                    className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors text-sm font-semibold"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => router.push("/register")}
                    className="px-4 py-2 bg-coral hover:bg-coral-dark text-white rounded-lg transition-colors text-sm font-semibold"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-navy mb-4">
            Find Shows That Fit Your Time
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Tell us how much time you have, and we'll recommend shows you can watch right now
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
            <div className="mb-6">
              <label htmlFor="time" className="block text-lg font-semibold text-navy mb-4">
                How much time do you have? (minutes)
              </label>
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <input
                    type="number"
                    id="time"
                    value={timeAvailable}
                    onChange={(e) => setTimeAvailable(Number(e.target.value))}
                    min="10"
                    max="180"
                    className="w-full px-4 py-3 text-lg rounded-lg border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors"
                    placeholder="30"
                  />
                  <input
                    type="range"
                    value={timeAvailable}
                    onChange={(e) => setTimeAvailable(Number(e.target.value))}
                    min="10"
                    max="180"
                    className="w-full mt-2"
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="genre" className="block text-lg font-semibold text-navy mb-4">
                Genre (optional)
              </label>
              <select
                id="genre"
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="w-full px-4 py-3 text-lg rounded-lg border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors bg-white"
              >
                {GENRES.map((genre) => (
                  <option key={genre.value} value={genre.value}>
                    {genre.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSearch}
              disabled={recsLoading}
              className="w-full px-6 py-3 bg-navy hover:bg-navy-light text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {recsLoading ? "Searching..." : "Find Shows"}
            </button>
          </div>
        </div>

        {recsLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <ShowCardSkeleton key={index} />
            ))}
          </div>
        )}

        {shows.length > 0 && !recsLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {shows.map((show, index) => (
              <motion.div
                key={show.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => router.push(`/show/${show.id}`)}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow cursor-pointer"
              >
                <div className="aspect-[2/3] bg-gradient-to-br from-primary to-coral relative overflow-hidden">
                  {show.posterPath ? (
                    <Image
                      src={show.posterPath}
                      alt={`${show.name} poster`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-white text-6xl">📺</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg text-navy mb-2 line-clamp-1">{show.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{show.overview}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                      {show.episodeRunTime} min
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {shows.length === 0 && !recsLoading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No shows found. Try adjusting your available time.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
