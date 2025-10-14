"use client";

import { useState, useCallback, memo } from "react";
import { Select, Button } from "@/components/ui";
import { GENRES, DEFAULT_TIME_AVAILABLE, TIME_RANGE } from "@/constants";
import type { SearchFiltersValues } from "@/types";

interface SearchFiltersProps {
  onSearch: (filters: SearchFiltersValues) => void;
  isLoading?: boolean;
  initialTimeAvailable?: number;
  initialGenre?: string;
}

export const SearchFilters = memo(function SearchFilters({
  onSearch,
  isLoading = false,
  initialTimeAvailable = DEFAULT_TIME_AVAILABLE,
  initialGenre = "",
}: SearchFiltersProps) {
  const [timeAvailable, setTimeAvailable] =
    useState<number>(initialTimeAvailable);
  const [selectedGenre, setSelectedGenre] = useState<string>(initialGenre);

  const handleTimeChange = useCallback((value: number) => {
    setTimeAvailable(value);
  }, []);

  const handleGenreChange = useCallback((value: string) => {
    setSelectedGenre(value);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      onSearch({ timeAvailable, genre: selectedGenre });
    },
    [timeAvailable, selectedGenre, onSearch]
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
      <form onSubmit={handleSubmit} aria-label="TV show search form">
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
                onChange={(e) => handleTimeChange(Number(e.target.value))}
                min={TIME_RANGE.MIN}
                max={TIME_RANGE.MAX}
                className="w-full px-4 py-3 text-lg rounded-lg border border-gray-200 focus:border-dark focus:ring-1 focus:ring-dark focus:outline-none transition-all"
                placeholder="30"
              />
              <input
                type="range"
                value={timeAvailable}
                onChange={(e) => handleTimeChange(Number(e.target.value))}
                min={TIME_RANGE.MIN}
                max={TIME_RANGE.MAX}
                className="w-full mt-3 accent-dark"
              />
            </div>
          </div>
        </div>

        <div className="mb-8">
          <Select
            label="Genre (optional)"
            id="genre"
            value={selectedGenre}
            onChange={(e) => handleGenreChange(e.target.value)}
            options={GENRES}
          />
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          className="w-full"
          size="lg"
          aria-label="Search for TV shows"
        >
          Find Shows
        </Button>
      </form>
    </div>
  );
});
