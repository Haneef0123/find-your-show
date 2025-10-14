/**
 * TV Show related types
 */

export interface TVShow {
  id: string;
  name: string;
  overview: string;
  posterPath: string;
  episodeRunTime: number;
}

export interface CastMember {
  name: string;
  character: string;
  episodeCount: number;
}

export interface CrewMember {
  name: string;
  job: string;
  department: string;
  episodeCount: number;
}

export interface Season {
  number: number;
  title: string | null;
  episodeCount: number;
  airedEpisodes: number;
  overview: string | null;
  rating: number;
}

export interface ShowDetails {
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
