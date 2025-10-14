"use client";

import { useQuery } from "@apollo/client";
import { useParams } from "next/navigation";
import { GET_SHOW_DETAILS } from "@/lib/graphql/queries";
import { BackButton } from "@/components/ui";
import { InfoCard } from "@/components/InfoCard";
import { ShowHeader } from "@/components/ShowHeader";
import { useNavigation } from "@/hooks";
import { useMemo, useCallback } from "react";
import type { CastMember, CrewMember, Season, ShowDetails } from "@/types";

const LoadingSkeleton = () => (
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

const ErrorState = ({ onGoHome }: { onGoHome: () => void }) => (
  <div className="min-h-screen bg-white flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-2xl font-bold text-dark mb-4">Show Not Found</h1>
      <BackButton onClick={onGoHome} />
    </div>
  </div>
);

const CastMemberCard = ({ member }: { member: CastMember }) => (
  <div className="flex items-start space-x-3">
    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-lavender to-mint rounded-full flex items-center justify-center text-dark font-bold">
      {member.name.charAt(0)}
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-dark truncate">{member.name}</p>
      <p className="text-sm text-slate-600 truncate">{member.character}</p>
      <p className="text-xs text-slate-400">{member.episodeCount} episodes</p>
    </div>
  </div>
);

const CrewMemberCard = ({ member }: { member: CrewMember }) => (
  <div className="border-l-4 border-rose pl-4">
    <p className="font-semibold text-dark">{member.name}</p>
    <p className="text-sm text-slate-600">{member.job}</p>
    <p className="text-xs text-slate-400">{member.department}</p>
  </div>
);

const SeasonCard = ({ season }: { season: Season }) => (
  <div className="border border-gray-100 rounded-lg p-5 hover:border-dark/20 transition-all">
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
      {season.airedEpisodes} / {season.episodeCount} episodes aired
    </p>
    {season.overview && (
      <p className="text-sm text-slate-500 mt-2 line-clamp-2">
        {season.overview}
      </p>
    )}
  </div>
);

export default function ShowDetailsPage() {
  const params = useParams();
  const showId = params.id as string;
  const { navigateToHome } = useNavigation();

  const { data, loading, error } = useQuery(GET_SHOW_DETAILS, {
    variables: { showId },
    skip: !showId,
  });

  const show: ShowDetails | null = useMemo(
    () => data?.showDetails || null,
    [data]
  );

  const handleGoHome = useCallback(() => {
    navigateToHome();
  }, [navigateToHome]);

  if (loading) return <LoadingSkeleton />;
  if (error || !show) return <ErrorState onGoHome={handleGoHome} />;

  return (
    <div className="min-h-screen bg-white">
      <BackButton onClick={handleGoHome} variant="fixed" />

      <ShowHeader
        title={show.title}
        year={show.year}
        posterPath={show.posterPath}
        rating={show.rating}
        runtime={show.runtime}
        status={show.status}
        network={show.network}
      />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="space-y-8">
          {show.overview && (
            <InfoCard title="Overview" delay={0.1}>
              <p className="text-slate-600 leading-relaxed">{show.overview}</p>
            </InfoCard>
          )}

          {show.genres.length > 0 && (
            <InfoCard title="Genres" delay={0.2}>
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
            </InfoCard>
          )}

          <InfoCard title="Info" delay={0.3}>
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
          </InfoCard>

          {show.seasons.length > 0 && (
            <InfoCard title={`Seasons (${show.seasons.length})`} delay={0.4}>
              <div className="space-y-4">
                {show.seasons.map((season) => (
                  <SeasonCard key={season.number} season={season} />
                ))}
              </div>
            </InfoCard>
          )}

          {show.cast.length > 0 && (
            <InfoCard title="Cast" delay={0.5}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {show.cast.slice(0, 10).map((member, index) => (
                  <CastMemberCard key={index} member={member} />
                ))}
              </div>
            </InfoCard>
          )}

          {show.crew.length > 0 && (
            <InfoCard title="Crew" delay={0.6}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {show.crew.map((member, index) => (
                  <CrewMemberCard key={index} member={member} />
                ))}
              </div>
            </InfoCard>
          )}
        </div>
      </div>
    </div>
  );
}
