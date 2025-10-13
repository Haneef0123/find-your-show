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
      <div className="min-h-screen bg-cream">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-200 rounded-xl mb-6" />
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
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-navy mb-4">Show Not Found</h1>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-opacity-90 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const show: ShowDetails = data.showDetails;

  return (
    <div className="min-h-screen bg-cream">
      <button
        onClick={() => router.push("/")}
        className="fixed top-4 left-4 z-50 px-4 py-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow text-navy font-semibold"
      >
        ← Back
      </button>

      <div className="relative h-96 bg-gradient-to-br from-primary to-coral">
        {show.posterPath ? (
          <Image
            src={show.posterPath}
            alt={show.title}
            fill
            className="object-cover opacity-30"
            priority
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-white text-8xl opacity-50">📺</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              {show.title} {show.year && <span className="text-coral">({show.year})</span>}
            </h1>
            <div className="flex flex-wrap gap-2 items-center text-white/90">
              {show.rating > 0 && (
                <span className="bg-coral px-3 py-1 rounded-full text-sm font-semibold">
                  ⭐ {show.rating.toFixed(1)}
                </span>
              )}
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                {show.runtime} min
              </span>
              {show.status && (
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm capitalize">
                  {show.status}
                </span>
              )}
              {show.network && (
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                  {show.network}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {show.overview && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl p-6 shadow-lg"
              >
                <h2 className="text-2xl font-bold text-navy mb-4">Overview</h2>
                <p className="text-gray-700 leading-relaxed">{show.overview}</p>
              </motion.section>
            )}

            {show.genres.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl p-6 shadow-lg"
              >
                <h2 className="text-2xl font-bold text-navy mb-4">Genres</h2>
                <div className="flex flex-wrap gap-2">
                  {show.genres.map((genre) => (
                    <span
                      key={genre}
                      className="bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold capitalize"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </motion.section>
            )}

            {show.cast.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl p-6 shadow-lg"
              >
                <h2 className="text-2xl font-bold text-navy mb-4">Cast</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {show.cast.slice(0, 10).map((member, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary to-coral rounded-full flex items-center justify-center text-white font-bold">
                        {member.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-navy truncate">{member.name}</p>
                        <p className="text-sm text-gray-600 truncate">{member.character}</p>
                        <p className="text-xs text-gray-400">{member.episodeCount} episodes</p>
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
                transition={{ delay: 0.4 }}
                className="bg-white rounded-xl p-6 shadow-lg"
              >
                <h2 className="text-2xl font-bold text-navy mb-4">Crew</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {show.crew.map((member, index) => (
                    <div key={index} className="border-l-4 border-coral pl-4">
                      <p className="font-semibold text-navy">{member.name}</p>
                      <p className="text-sm text-gray-600">{member.job}</p>
                      <p className="text-xs text-gray-400">{member.department}</p>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </div>

          <div className="space-y-6">
            {show.seasons.length > 0 && (
              <motion.section
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-xl p-6 shadow-lg"
              >
                <h2 className="text-2xl font-bold text-navy mb-4">
                  Seasons ({show.seasons.length})
                </h2>
                <div className="space-y-3">
                  {show.seasons.map((season) => (
                    <div
                      key={season.number}
                      className="border-2 border-gray-100 rounded-lg p-4 hover:border-primary transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-navy">
                          Season {season.number}
                          {season.title && `: ${season.title}`}
                        </h3>
                        {season.rating > 0 && (
                          <span className="text-coral text-sm font-semibold">
                            ⭐ {season.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {season.airedEpisodes} / {season.episodeCount} episodes aired
                      </p>
                      {season.overview && (
                        <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                          {season.overview}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            <motion.section
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-navy mb-4">Info</h2>
              <div className="space-y-3">
                {show.airedEpisodes > 0 && (
                  <div>
                    <p className="text-sm text-gray-500">Episodes</p>
                    <p className="font-semibold text-navy">{show.airedEpisodes}</p>
                  </div>
                )}
                {show.country && (
                  <div>
                    <p className="text-sm text-gray-500">Country</p>
                    <p className="font-semibold text-navy">{show.country}</p>
                  </div>
                )}
                {show.language && (
                  <div>
                    <p className="text-sm text-gray-500">Language</p>
                    <p className="font-semibold text-navy capitalize">{show.language}</p>
                  </div>
                )}
                {show.certification && (
                  <div>
                    <p className="text-sm text-gray-500">Rating</p>
                    <p className="font-semibold text-navy">{show.certification}</p>
                  </div>
                )}
              </div>
              
              {(show.trailer || show.homepage) && (
                <div className="mt-6 space-y-2">
                  {show.trailer && (
                    <a
                      href={show.trailer}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full px-4 py-2 bg-coral text-white text-center rounded-lg hover:bg-opacity-90 transition-colors font-semibold"
                    >
                      Watch Trailer
                    </a>
                  )}
                  {show.homepage && (
                    <a
                      href={show.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full px-4 py-2 bg-primary text-white text-center rounded-lg hover:bg-opacity-90 transition-colors font-semibold"
                    >
                      Official Website
                    </a>
                  )}
                </div>
              )}
            </motion.section>
          </div>
        </div>
      </div>
    </div>
  );
}
