import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

interface ShowCardProps {
  id: string;
  name: string;
  overview: string;
  posterPath: string;
  episodeRunTime: number;
  index: number;
  onClick: (id: string) => void;
}

export const ShowCard = React.memo<ShowCardProps>(
  ({ id, name, overview, posterPath, episodeRunTime, index, onClick }) => {
    const handleClick = React.useCallback(() => {
      onClick(id);
    }, [id, onClick]);

    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        onClick={handleClick}
        className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
        role="listitem"
        aria-label={`${name} - ${episodeRunTime} minute episodes`}
      >
        <div className="aspect-[2/3] bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
          {posterPath ? (
            <Image
              src={posterPath}
              alt={`${name} TV show poster`}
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
              <span className="text-slate-400 text-6xl" aria-hidden="true">
                📺
              </span>
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="font-bold text-lg text-dark mb-2 line-clamp-1">
            {name}
          </h3>
          <p className="text-sm text-slate-600 mb-3 line-clamp-2 leading-relaxed">
            {overview}
          </p>
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-medium text-dark bg-blush px-3 py-1.5 rounded-full"
              aria-label={`Episode runtime: ${episodeRunTime} minutes`}
            >
              {episodeRunTime} min
            </span>
          </div>
        </div>
      </motion.article>
    );
  }
);

ShowCard.displayName = "ShowCard";
