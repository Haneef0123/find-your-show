"use client";

import { useQuery } from "@apollo/client";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { GET_SHOW_DETAILS } from "@/lib/graphql/queries";
import { motion } from "framer-motion";

interface CastMember {
  name: string;
  character: string;
  episodeCount: number;
}

interface CrewMember {
  name: string;
  job: string;
  department: string;
  episodeCount: number;
}

interface Season {
  number: number;
  title: string | null;
  episodeCount: number;
  airedEpisodes: number;
  overview: string | null;
  rating: number;
}

interface ShowDetails {
  id: string;
  title: string;
  year: number | null;
  overview: string | null;
  runtime: number;
  network: string | null;
  status: string | null;
  rating: number;
  votes: number;
  genres: string[];
  country: string | null;
  language: string | null;
  airedEpisodes: number;
  posterPath: string | null;
  trailer: string | null;
  homepage: string | null;
  certification: string | null;
  cast: CastMember[];
  crew: CrewMember[];
  seasons: Season[];
}

export default function ShowDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const showId = params.id as string;

  const { data, loading, error } = useQuery(GET_SHOW_DETAILS, {
    variables: { showId },
    skip: !showId,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream via-lightblue/20 to-peach/10">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl mb-8" />
            <div className="h-10 bg-gray-200 rounded-2xl w-2/3 mb-6" />
            <div className="space-y-3 mb-8">
              <div className="h-6 bg-gray-200 rounded-xl w-full" />
              <div className="h-6 bg-gray-200 rounded-xl w-5/6" />
              <div className="h-6 bg-gray-200 rounded-xl w-4/6" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-64 bg-gray-200 rounded-2xl" />
              <div className="h-64 bg-gray-200 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.showDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream via-lightblue/20 to-peach/10 flex items-center justify-center px-4">
        <div className="text-center bg-white rounded-3xl shadow-large p-12 max-w-md">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-coral/20 to-primary/20 rounded-full flex items-center justify-center">
            <span className="text-5xl">😕</span>
          </div>
          <h1 className="text-3xl font-bold text-navy mb-4">Show Not Found</h1>
          <p className="text-gray-600 mb-8">
            We couldn't find the show you're looking for.
          </p>
          <button
            onClick={() => router.push("/")}
            className="px-8 py-4 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl hover:shadow-large transition-all font-bold inline-flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const show: ShowDetails = data.showDetails;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-lightblue/20 to-peach/10">
      <button
        onClick={() => router.push("/")}
        className="fixed top-6 left-6 z-50 px-6 py-3 bg-white/95 backdrop-blur-sm rounded-full shadow-medium hover:shadow-large transition-all text-navy font-bold inline-flex items-center gap-2 group"
      >
        <svg
          className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        Back
      </button>

      <div className="relative h-[500px] bg-gradient-to-br from-primary via-navy to-coral overflow-hidden">
        {show.posterPath ? (
          <>
            <Image
              src={show.posterPath}
              alt={show.title}
              fill
              className="object-cover opacity-20"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent" />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-white text-9xl opacity-30">📺</span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto"
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight">
              {show.title}
            </h1>
            {show.year && (
              <p className="text-2xl md:text-3xl text-coral font-bold mb-6">
                ({show.year})
              </p>
            )}
            <div className="flex flex-wrap gap-3 items-center">
              {show.rating > 0 && (
                <span className="bg-coral px-5 py-2.5 rounded-full text-base font-bold text-white shadow-medium">
                  ⭐ {show.rating.toFixed(1)}
                </span>
              )}
              <span className="bg-white/20 backdrop-blur-sm px-5 py-2.5 rounded-full text-base font-semibold text-white">
                {show.runtime} min
              </span>
              {show.status && (
                <span className="bg-white/20 backdrop-blur-sm px-5 py-2.5 rounded-full text-base font-semibold text-white capitalize">
                  {show.status}
                </span>
              )}
              {show.network && (
                <span className="bg-white/20 backdrop-blur-sm px-5 py-2.5 rounded-full text-base font-semibold text-white">
                  {show.network}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="space-y-8">
          {show.overview && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl p-8 shadow-soft hover:shadow-medium transition-shadow"
            >
              <h2 className="text-3xl font-bold text-navy mb-5">Overview</h2>
              <p className="text-gray-700 leading-relaxed text-lg">
                {show.overview}
              </p>
            </motion.section>
          )}

          {show.genres.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-3xl p-8 shadow-soft hover:shadow-medium transition-shadow"
            >
              <h2 className="text-3xl font-bold text-navy mb-5">Genres</h2>
              <div className="flex flex-wrap gap-3">
                {show.genres.map((genre) => (
                  <span
                    key={genre}
                    className="bg-primary/10 text-primary px-6 py-3 rounded-full text-base font-bold capitalize hover:bg-primary/20 transition-colors"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </motion.section>
          )}

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-3xl p-8 shadow-soft hover:shadow-medium transition-shadow"
          >
            <h2 className="text-3xl font-bold text-navy mb-6">
              Show Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {show.airedEpisodes > 0 && (
                <div className="border-l-4 border-primary pl-5">
                  <p className="text-sm text-gray-500 font-semibold uppercase tracking-wide mb-1">
                    Episodes
                  </p>
                  <p className="font-bold text-navy text-2xl">
                    {show.airedEpisodes}
                  </p>
                </div>
              )}
              {show.country && (
                <div className="border-l-4 border-coral pl-5">
                  <p className="text-sm text-gray-500 font-semibold uppercase tracking-wide mb-1">
                    Country
                  </p>
                  <p className="font-bold text-navy text-2xl">{show.country}</p>
                </div>
              )}
              {show.language && (
                <div className="border-l-4 border-lightblue pl-5">
                  <p className="text-sm text-gray-500 font-semibold uppercase tracking-wide mb-1">
                    Language
                  </p>
                  <p className="font-bold text-navy text-2xl capitalize">
                    {show.language}
                  </p>
                </div>
              )}
              {show.certification && (
                <div className="border-l-4 border-peach pl-5">
                  <p className="text-sm text-gray-500 font-semibold uppercase tracking-wide mb-1">
                    Rating
                  </p>
                  <p className="font-bold text-navy text-2xl">
                    {show.certification}
                  </p>
                </div>
              )}
            </div>

            {(show.trailer || show.homepage) && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                {show.trailer && (
                  <a
                    href={show.trailer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-4 bg-gradient-to-r from-coral to-coral-dark text-white text-center rounded-2xl hover:shadow-large transition-all font-bold text-lg inline-flex items-center justify-center gap-3 group"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                    Watch Trailer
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
                  </a>
                )}
                {show.homepage && (
                  <a
                    href={show.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-4 bg-gradient-to-r from-primary to-primary-dark text-white text-center rounded-2xl hover:shadow-large transition-all font-bold text-lg inline-flex items-center justify-center gap-3 group"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                      />
                    </svg>
                    Official Website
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
                  </a>
                )}
              </div>
            )}
          </motion.section>

          {show.seasons.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-3xl p-8 shadow-soft hover:shadow-medium transition-shadow"
            >
              <h2 className="text-3xl font-bold text-navy mb-6">
                Seasons ({show.seasons.length})
              </h2>
              <div className="space-y-4">
                {show.seasons.map((season) => (
                  <div
                    key={season.number}
                    className="border-2 border-gray-100 rounded-2xl p-6 hover:border-primary hover:shadow-soft transition-all"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-navy text-xl">
                        Season {season.number}
                        {season.title && (
                          <span className="text-gray-600 font-normal">
                            : {season.title}
                          </span>
                        )}
                      </h3>
                      {season.rating > 0 && (
                        <span className="text-coral text-base font-bold bg-coral/10 px-4 py-2 rounded-full">
                          ⭐ {season.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="text-base text-gray-600 font-medium mb-2">
                      {season.airedEpisodes} / {season.episodeCount} episodes
                      aired
                    </p>
                    {season.overview && (
                      <p className="text-sm text-gray-500 mt-3 leading-relaxed line-clamp-2">
                        {season.overview}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {show.cast.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-3xl p-8 shadow-soft hover:shadow-medium transition-shadow"
            >
              <h2 className="text-3xl font-bold text-navy mb-6">Cast</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {show.cast.slice(0, 10).map((member, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-primary to-coral rounded-full flex items-center justify-center text-white font-bold text-xl shadow-medium">
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-navy text-lg truncate">
                        {member.name}
                      </p>
                      <p className="text-base text-gray-600 truncate">
                        {member.character}
                      </p>
                      <p className="text-sm text-gray-400 font-medium">
                        {member.episodeCount} episodes
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {show.crew.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-3xl p-8 shadow-soft hover:shadow-medium transition-shadow"
            >
              <h2 className="text-3xl font-bold text-navy mb-6">Crew</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {show.crew.map((member, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-coral pl-5 py-2 hover:bg-gray-50 rounded-r-xl transition-colors"
                  >
                    <p className="font-bold text-navy text-lg">{member.name}</p>
                    <p className="text-base text-gray-600 font-medium">
                      {member.job}
                    </p>
                    <p className="text-sm text-gray-400">{member.department}</p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}
        </div>
      </div>
    </div>
  );
}
