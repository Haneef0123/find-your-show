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
  const hasToken =
    typeof window !== "undefined" && !!localStorage.getItem("token");

  // Fetch user data if token exists
  const { data: userData, error: userError } = useQuery(GET_ME, {
    skip: !hasToken,
  });

  const [getRecommendations, { loading: recsLoading }] =
    useLazyQuery(GET_RECOMMENDATIONS);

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
          genre: selectedGenre || null,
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
    <div className="min-h-screen bg-gradient-to-br from-cream via-lightblue/30 to-peach/20">
      <nav className="bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl md:text-3xl font-bold text-navy tracking-tight">
              Time-Fit TV
            </h1>
            <div className="flex items-center gap-3">
              {hasToken && userData?.me ? (
                <>
                  <span className="text-sm text-gray-700 hidden sm:inline font-medium">
                    Welcome, {userData.me.username}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2.5 bg-coral hover:bg-coral-dark text-white rounded-full transition-all text-sm font-semibold shadow-sm hover:shadow-md"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => router.push("/login")}
                    className="px-5 py-2.5 text-navy hover:text-primary transition-colors text-sm font-semibold"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => router.push("/register")}
                    className="px-5 py-2.5 bg-navy hover:bg-navy-light text-white rounded-full transition-all text-sm font-semibold shadow-sm hover:shadow-md flex items-center gap-2"
                  >
                    Sign Up{" "}
                    <span className="w-2 h-2 bg-coral rounded-full"></span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16 relative"
        >
          <div className="absolute top-0 left-1/4 w-32 h-32 bg-primary/10 rounded-full blur-3xl -z-10"></div>
          <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-coral/10 rounded-full blur-3xl -z-10"></div>

          <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-navy mb-6 leading-tight">
            Transforming
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-coral">
              show search experience
            </span>
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Explore an extensive database of shows from top streaming platforms.
            <br />
            Tell us your available time, and we'll find the perfect match.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto mb-16">
          <div className="bg-white rounded-3xl shadow-large p-8 md:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-lightblue/20 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-peach/20 rounded-full translate-y-1/2 -translate-x-1/2"></div>

            <div className="relative z-10">
              <div className="mb-8">
                <label
                  htmlFor="time"
                  className="block text-xl font-bold text-navy mb-5"
                >
                  How much time do you have?
                </label>
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <div className="relative">
                      <input
                        type="number"
                        id="time"
                        value={timeAvailable}
                        onChange={(e) =>
                          setTimeAvailable(Number(e.target.value))
                        }
                        min="10"
                        max="180"
                        className="w-full px-6 py-4 text-2xl font-semibold rounded-2xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-all bg-gray-50 focus:bg-white"
                        placeholder="30"
                      />
                      <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 text-lg font-medium">
                        min
                      </span>
                    </div>
                    <input
                      type="range"
                      value={timeAvailable}
                      onChange={(e) => setTimeAvailable(Number(e.target.value))}
                      min="10"
                      max="180"
                      className="w-full mt-4 accent-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <label
                  htmlFor="genre"
                  className="block text-xl font-bold text-navy mb-5"
                >
                  Choose your genre
                </label>
                <select
                  id="genre"
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="select-custom w-full px-6 py-4 text-lg rounded-2xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-all bg-gray-50 focus:bg-white appearance-none cursor-pointer"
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
                className="w-full px-8 py-5 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-navy text-white font-bold text-lg rounded-2xl transition-all disabled:opacity-50 shadow-medium hover:shadow-large flex items-center justify-center gap-3 group"
              >
                {recsLoading ? (
                  "Searching..."
                ) : (
                  <>
                    Find Perfect Shows
                    <svg
                      className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </>
                )}
              </button>
            </div>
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
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
          >
            {shows.map((show, index) => (
              <motion.div
                key={show.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => router.push(`/show/${show.id}`)}
                className="bg-white rounded-2xl shadow-soft overflow-hidden hover:shadow-large transition-all cursor-pointer transform hover:-translate-y-2 duration-300 group"
              >
                <div className="aspect-[2/3] bg-gradient-to-br from-primary via-lightblue to-coral relative overflow-hidden">
                  {show.posterPath ? (
                    <Image
                      src={show.posterPath}
                      alt={`${show.name} poster`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-white text-6xl">📺</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-xl text-navy mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                    {show.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                    {show.overview}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-primary bg-primary/10 px-4 py-2 rounded-full">
                      {show.episodeRunTime} min
                    </span>
                    <svg
                      className="w-5 h-5 text-navy opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {shows.length === 0 && !recsLoading && (
          <div className="text-center py-20">
            <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-primary/20 to-coral/20 rounded-full flex items-center justify-center">
              <span className="text-6xl">🔍</span>
            </div>
            <p className="text-gray-500 text-xl font-medium mb-2">
              No shows found
            </p>
            <p className="text-gray-400 text-base">
              Try adjusting your available time or genre preference
            </p>
          </div>
        )}
      </main>
      //test Deploy
    </div>
  );
}
