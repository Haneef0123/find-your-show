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
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-100 rounded-xl mb-6" />
            <div className="h-8 bg-gray-200 rounded w-2/3 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-full mb-2" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.showDetails) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-dark mb-4">Show Not Found</h1>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-dark text-white rounded-lg hover:bg-dark-light transition-all"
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
    <div className="min-h-screen bg-white">
      <button
        onClick={() => router.push("/")}
        className="fixed flex items-center gap-2 top-4 left-4 z-50 px-5 py-2 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-all text-dark font-medium"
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

      <div className="relative h-96 bg-gradient-to-br from-slate-100 to-slate-200">
        {show.posterPath ? (
          <Image
            src={show.posterPath}
            alt={show.title}
            fill
            className="object-cover opacity-20"
            priority
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-slate-300 text-8xl opacity-50">📺</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark/90 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
              {show.title}{" "}
              {show.year && <span className="text-rose">({show.year})</span>}
            </h1>
            {show.year && (
              <p className="text-2xl md:text-3xl text-coral font-bold mb-6">
                ({show.year})
              </p>
            )}
            <div className="flex flex-wrap gap-3 items-center">
              {show.rating > 0 && (
                <span className="bg-rose px-3 py-1.5 rounded-full text-sm font-medium">
                  ⭐ {show.rating.toFixed(1)}
                </span>
              )}
              <span className="bg-white/20 px-3 py-1.5 rounded-full text-sm font-medium">
                {show.runtime} min
              </span>
              {show.status && (
                <span className="bg-white/20 px-3 py-1.5 rounded-full text-sm font-medium capitalize">
                  {show.status}
                </span>
              )}
              {show.network && (
                <span className="bg-white/20 px-3 py-1.5 rounded-full text-sm font-medium">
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
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-dark mb-4">Overview</h2>
              <p className="text-slate-600 leading-relaxed">{show.overview}</p>
            </motion.section>
          )}

          {show.genres.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-dark mb-4">Genres</h2>
              <div className="flex flex-wrap gap-2">
                {show.genres.map((genre) => (
                  <span
                    key={genre}
                    className="bg-lavender text-dark px-4 py-2 rounded-full text-sm font-medium capitalize"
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
            className="bg-white rounded-xl p-8 shadow-sm border border-gray-100"
          >
            <h2 className="text-2xl font-bold text-dark mb-6">Info</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {show.airedEpisodes > 0 && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Episodes</p>
                  <p className="font-semibold text-dark text-lg">
                    {show.airedEpisodes}
                  </p>
                </div>
              )}
              {show.country && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Country</p>
                  <p className="font-semibold text-dark text-lg">
                    {show.country}
                  </p>
                </div>
              )}
              {show.language && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Language</p>
                  <p className="font-semibold text-dark text-lg capitalize">
                    {show.language}
                  </p>
                </div>
              )}
              {show.certification && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Rating</p>
                  <p className="font-semibold text-dark text-lg">
                    {show.certification}
                  </p>
                </div>
              )}
            </div>

            {(show.trailer || show.homepage) && (
              <div
                className={`mt-8 grid gap-3 ${
                  show.trailer && show.homepage
                    ? "grid-cols-1 md:grid-cols-2"
                    : "grid-cols-1"
                }`}
              >
                {show.trailer && (
                  <a
                    href={show.trailer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full px-4 py-3 bg-dark text-white text-center rounded-lg hover:bg-dark-light transition-all font-medium"
                  >
                    Watch Trailer
                  </a>
                )}
                {show.homepage && (
                  <a
                    href={show.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block w-full px-4 py-3 text-center rounded-lg transition-all font-medium ${
                      show.trailer
                        ? "bg-white text-dark border border-gray-200 hover:bg-gray-50"
                        : "bg-dark text-white hover:bg-dark-light"
                    }`}
                  >
                    Official Website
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
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-dark mb-6">
                Seasons ({show.seasons.length})
              </h2>
              <div className="space-y-4">
                {show.seasons.map((season) => (
                  <div
                    key={season.number}
                    className="border border-gray-100 rounded-lg p-5 hover:border-dark/20 transition-all"
                  >
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h3 className="font-bold text-dark flex-1 min-w-0">
                        Season {season.number}
                      </h3>
                      {season.rating > 0 && (
                        <span className="bg-rose px-2 py-1 md:px-3 md:py-1.5 rounded-full text-xs font-medium text-dark flex-shrink-0 whitespace-nowrap">
                          ⭐ {season.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600">
                      {season.airedEpisodes} / {season.episodeCount} episodes
                      aired
                    </p>
                    {season.overview && (
                      <p className="text-sm text-slate-500 mt-2 line-clamp-2">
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
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-dark mb-6">Cast</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {show.cast.slice(0, 10).map((member, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-lavender to-mint rounded-full flex items-center justify-center text-dark font-bold">
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-dark truncate">
                        {member.name}
                      </p>
                      <p className="text-sm text-slate-600 truncate">
                        {member.character}
                      </p>
                      <p className="text-xs text-slate-400">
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
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100"
            >
              <h2 className="text-2xl font-bold text-dark mb-6">Crew</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {show.crew.map((member, index) => (
                  <div key={index} className="border-l-4 border-rose pl-4">
                    <p className="font-semibold text-dark">{member.name}</p>
                    <p className="text-sm text-slate-600">{member.job}</p>
                    <p className="text-xs text-slate-400">
                      {member.department}
                    </p>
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
