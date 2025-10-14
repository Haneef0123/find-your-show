"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useLazyQuery } from "@apollo/client";
import { GET_RECOMMENDATIONS } from "@/lib/graphql/queries";
import { motion } from "framer-motion";
import ShowCardSkeleton from "@/components/ShowCardSkeleton";
import { ShowCard } from "@/components/ShowCard";
import { Navbar } from "@/components/ui/Navbar";
import { SearchFilters } from "@/components/SearchFilters";
import { useAuth, useNavigation } from "@/hooks";
import { DEFAULT_TIME_AVAILABLE } from "@/constants";
import type { TVShow, SearchFiltersValues } from "@/types";

export default function HomePage() {
  const [shows, setShows] = useState<TVShow[]>([]);

  const { isAuthenticated, user, logout } = useAuth();
  const { navigateToLogin, navigateToRegister, navigateToShow } =
    useNavigation();

  const [getRecommendations, { loading: recsLoading }] =
    useLazyQuery(GET_RECOMMENDATIONS);

  const handleSearch = useCallback(
    async (filters: SearchFiltersValues) => {
      try {
        const { data } = await getRecommendations({
          variables: {
            timeAvailable: filters.timeAvailable,
            genre: filters.genre || null,
          },
        });
        setShows(data?.recommendations || []);
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      }
    },
    [getRecommendations]
  );

  useEffect(() => {
    handleSearch({ timeAvailable: DEFAULT_TIME_AVAILABLE, genre: "" });
  }, [handleSearch]);

  const showLoadingState = useMemo(() => recsLoading, [recsLoading]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        isAuthenticated={isAuthenticated}
        username={user?.username}
        onLogout={logout}
        onLogin={navigateToLogin}
        onSignUp={navigateToRegister}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 pt-28 md:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-dark mb-6 tracking-tight">
            Shows that match your schedule
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Tell us how much time you have, and we'll recommend the perfect TV
            shows you can watch right now. Stop endless browsing, start
            watching.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto mb-16">
          <SearchFilters onSearch={handleSearch} isLoading={recsLoading} />
        </div>

        {showLoadingState && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <ShowCardSkeleton key={index} />
            ))}
          </div>
        )}

        {shows.length > 0 && !showLoadingState && (
          <section aria-label="TV show recommendations">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              role="list"
            >
              {shows.map((show, index) => (
                <ShowCard
                  key={show.id}
                  id={show.id}
                  name={show.name}
                  overview={show.overview}
                  posterPath={show.posterPath}
                  episodeRunTime={show.episodeRunTime}
                  index={index}
                  onClick={navigateToShow}
                />
              ))}
            </motion.div>
          </section>
        )}

        {shows.length === 0 && !showLoadingState && (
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
