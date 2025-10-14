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
    <div className="min-h-screen bg-white">
      <nav
        className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm"
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex justify-between items-center">
            <div className="text-2xl md:text-3xl font-bold text-dark tracking-tight">
              Find Your Show
            </div>
            <div className="flex items-center gap-3">
              {hasToken && userData?.me ? (
                <>
                  <span className="text-sm text-slate hidden sm:inline">
                    Welcome, {userData.me.username}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2 bg-white hover:bg-gray-50 text-dark border border-gray-200 rounded-lg transition-all text-sm font-medium"
                    aria-label="Logout from your account"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => router.push("/login")}
                    className="px-5 py-2 bg-white hover:bg-gray-50 text-dark border border-gray-200 rounded-lg transition-all text-sm font-medium"
                    aria-label="Log in to your account"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => router.push("/register")}
                    className="px-5 py-2 bg-dark hover:bg-dark-light text-white rounded-lg transition-all text-sm font-medium"
                    aria-label="Create a new account"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 pt-28 md:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-dark mb-6 tracking-tight">
            Find TV Shows That Match Your Schedule
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Tell us how much time you have, and we'll recommend the perfect TV
            shows you can watch right now. Stop endless browsing, start
            watching.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto mb-16">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              aria-label="TV show search form"
            >
              <div className="mb-8">
                <label
                  htmlFor="time"
                  className="block text-base font-semibold text-dark mb-3"
                >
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
                      className="w-full px-4 py-3 text-lg rounded-lg border border-gray-200 focus:border-dark focus:ring-1 focus:ring-dark focus:outline-none transition-all"
                      placeholder="30"
                    />
                    <input
                      type="range"
                      value={timeAvailable}
                      onChange={(e) => setTimeAvailable(Number(e.target.value))}
                      min="10"
                      max="180"
                      className="w-full mt-3 accent-dark"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <label
                  htmlFor="genre"
                  className="block text-base font-semibold text-dark mb-3"
                >
                  Genre (optional)
                </label>
                <select
                  id="genre"
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="w-full px-4 py-3 text-base rounded-lg border border-gray-200 focus:border-dark focus:ring-1 focus:ring-dark focus:outline-none transition-all bg-white"
                >
                  {GENRES.map((genre) => (
                    <option key={genre.value} value={genre.value}>
                      {genre.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={recsLoading}
                className="w-full px-6 py-3.5 bg-dark hover:bg-dark-light text-white font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Search for TV shows"
              >
                {recsLoading ? "Searching..." : "Find Shows"}
              </button>
            </form>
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
          <section aria-label="TV show recommendations">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              role="list"
            >
              {shows.map((show, index) => (
                <motion.article
                  key={show.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => router.push(`/show/${show.id}`)}
                  className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
                  role="listitem"
                  aria-label={`${show.name} - ${show.episodeRunTime} minute episodes`}
                >
                  <div className="aspect-[2/3] bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
                    {show.posterPath ? (
                      <Image
                        src={show.posterPath}
                        alt={`${show.name} TV show poster`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                        loading={index < 4 ? "eager" : "lazy"}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        aria-label="No poster available"
                      >
                        <span
                          className="text-slate-400 text-6xl"
                          aria-hidden="true"
                        >
                          📺
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-lg text-dark mb-2 line-clamp-1">
                      {show.name}
                    </h3>
                    <p className="text-sm text-slate-600 mb-3 line-clamp-2 leading-relaxed">
                      {show.overview}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-medium text-dark bg-blush px-3 py-1.5 rounded-full"
                        aria-label={`Episode runtime: ${show.episodeRunTime} minutes`}
                      >
                        {show.episodeRunTime} min
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </section>
        )}

        {shows.length === 0 && !recsLoading && (
          <div className="text-center py-16">
            <p className="text-slate-500 text-lg">
              No shows found. Try adjusting your available time or genre
              selection.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
