import { SelectOption } from "@/types";

/**
 * Genre options for TV show filtering
 */
export const GENRES: SelectOption[] = [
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

/**
 * Default time available for show recommendations (in minutes)
 */
export const DEFAULT_TIME_AVAILABLE = 30;

/**
 * Minimum and maximum time range for show search (in minutes)
 */
export const TIME_RANGE = {
  MIN: 10,
  MAX: 180,
} as const;
